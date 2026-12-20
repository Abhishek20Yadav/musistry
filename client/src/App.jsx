import { useEffect, useMemo, useRef, useState } from 'react';
import { moods, tracks as starterTracks } from './catalog.js';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const apiUrl = path => `${API_BASE_URL}${path}`;

const coverArt = {
  lilac: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=700&q=85',
  peach: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=85',
  orange: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=700&q=85',
  pink: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=700&q=85',
  blue: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=700&q=85',
  lavender: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=700&q=85',
  gold: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85',
  mint: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=700&q=85'
};

const musicCategories = [
  { id: 'bollywood', label: 'Bollywood Bangers', emoji: '🎬' },
  { id: 'haryanvi', label: 'Hye Haryanvi', emoji: '🤠' },
  { id: 'punjabi', label: 'Punjabi Pack', emoji: '🔥' },
  { id: 'bhojpuri', label: 'Bhojpuri Bawal', emoji: '💃' },
  { id: 'south', label: 'Suhane South', emoji: '🎞️' }
];
const playlistCards = [
  { id: 'bhakti', title: 'Bhakti Geets', caption: 'A little peace for the heart.', emoji: '🪔' },
  { id: 'bus-driver', title: 'Listen: Bus Driver Playlist', caption: 'Long roads, open windows, and a soundtrack.', emoji: '🚌' }
];
function categoryFor(song) {
  if (song.playlist === 'bhakti') return null;
  const language = String(song.language || '').toLowerCase();
  if (language.includes('haryanvi')) return 'haryanvi';
  if (language.includes('punjabi')) return 'punjabi';
  if (language.includes('bhojpuri')) return 'bhojpuri';
  if (['tamil', 'telugu', 'malayalam', 'kannada', 'south'].some(value => language.includes(value))) return 'south';
  return language.includes('hindi') ? 'bollywood' : null;
}

export default function App() {
  const [songs, setSongs] = useState(starterTracks);
  const songsRef = useRef(songs);
  const [mood, setMood] = useState('nostalgia');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(starterTracks.find(song => song.id === 'aayi-nai-pawan-singh') || starterTracks[0]);
  const youtubePlayer = useRef(null);
  const selectedRef = useRef(selected);
  const advanceTrackRef = useRef(() => {});
  const markUnavailableRef = useRef(() => {});
  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const [playerMessage, setPlayerMessage] = useState('Choose a song to start listening.');
  const [playerVolume, setPlayerVolume] = useState(75);
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('musistry-favorites') || '[]'); } catch { return []; }
  });
  const [showFavorites, setShowFavorites] = useState(false);
  const [toast, setToast] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activePage, setActivePage] = useState('discover');
  const [activeCategory, setActiveCategory] = useState('all');
  const [unavailableIds, setUnavailableIds] = useState(() => { try { return JSON.parse(localStorage.getItem('musistry-unavailable') || '[]'); } catch { return []; } });
  const unavailableRef = useRef(new Set(unavailableIds));
  const [room, setRoom] = useState(null);
  const roomQueueRef = useRef(null);
  useEffect(() => {
    fetch(apiUrl('/api/tracks')).then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { if (Array.isArray(data.tracks) && data.tracks.length) setSongs(data.tracks); })
      .catch(() => {});
  }, []);
  useEffect(() => { selectedRef.current = selected; }, [selected]);
  useEffect(() => { songsRef.current = songs; }, [songs]);
  useEffect(() => {
    let disposed = false;
    const createPlayer = () => {
      if (disposed || !window.YT?.Player || youtubePlayer.current) return;
      youtubePlayer.current = new window.YT.Player('youtube-player', {
        width: '100%', height: '360', videoId: '',
        playerVars: { autoplay: 0, controls: 0, rel: 0, playsinline: 1, enablejsapi: 1 },
        events: {
          onReady: event => {
            setPlayerReady(true);
            event.target.setVolume(playerVolume);
            const initial = selectedRef.current;
            if (initial?.youtubeId) { event.target.cueVideoById(initial.youtubeId); setPlayerMessage('Ready to play'); }
          },
          onStateChange: event => {
            setIsPlaying(event.data === window.YT.PlayerState.PLAYING);
            if (event.data === window.YT.PlayerState.PLAYING) setPlayerMessage('Playing from YouTube');
            if (event.data === window.YT.PlayerState.ENDED) { setIsPlaying(false); advanceTrackRef.current(1); }
          },
          onError: () => { setIsPlaying(false); markUnavailableRef.current(selectedRef.current); }
        }
      });
    };
    if (window.YT?.Player) createPlayer();
    else {
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { previousReady?.(); createPlayer(); };
      if (!document.querySelector('script[data-youtube-iframe-api]')) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.dataset.youtubeIframeApi = 'true';
        document.head.appendChild(script);
      }
    }
    return () => { disposed = true; youtubePlayer.current?.destroy?.(); youtubePlayer.current = null; };
  }, []);
  useEffect(() => {
    const timer = setInterval(() => {
      const player = youtubePlayer.current;
      if (player?.getCurrentTime && player.getPlayerState?.() === window.YT?.PlayerState?.PLAYING) {
        setPlaybackTime(player.getCurrentTime() || 0);
        setPlaybackDuration(player.getDuration() || 0);
      }
    }, 500);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const player = youtubePlayer.current;
    if (!playerReady || !player?.loadVideoById) return;
    setPlaybackTime(0); setPlaybackDuration(0);
    if (selected?.youtubeId) {
      player.loadVideoById(selected.youtubeId);
      player.setVolume(playerVolume);
      setPlayerMessage('Loading from YouTube…');
    } else {
      player.stopVideo(); setIsPlaying(false); setPlayerMessage('This song has no playable video.');
    }
  }, [selected?.id, selected?.youtubeId, playerReady]);
  useEffect(() => { const timer = setInterval(() => setCurrentTime(new Date()), 60000); return () => clearInterval(timer); }, []);

  const getRoomSongs = (item, type) => songs.filter(song => !unavailableIds.includes(song.id) && (type === 'category' ? categoryFor(song) === item.id : song.playlist === item.id));
  const roomSongs = room ? getRoomSongs(room, room.type) : [];
  if (activePage === 'room') roomQueueRef.current = roomSongs;
  function openRoom(item, type) {
    const queue = getRoomSongs(item, type);
    roomQueueRef.current = queue;
    if (queue[0]) {
      if (selectedRef.current?.id === queue[0].id) youtubePlayer.current?.playVideo?.();
      setSelected(queue[0]);
    } else youtubePlayer.current?.stopVideo?.();
    setRoom({ ...item, type });
    setActivePage('room');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const selectedMood = moods.find(item => item.id === mood) || moods[0];
  const filteredSongs = useMemo(() => songs.filter(song => {
    if (unavailableIds.includes(song.id)) return false;
    const matchesMood = mood === 'all' || song.mood?.includes(mood);
    const matchesSearch = `${song.title} ${song.artist} ${song.language}`.toLowerCase().includes(search.toLowerCase());
    const matchesFavorite = !showFavorites || favorites.includes(song.id);
    const matchesCategory = activeCategory === 'all' || categoryFor(song) === activeCategory;
    return matchesMood && matchesSearch && matchesFavorite && matchesCategory;
  }), [songs, mood, search, showFavorites, favorites, activeCategory, unavailableIds]);

  function markUnavailable(song) {
    if (!song) return;
    const next = new Set(unavailableRef.current); next.add(song.id); unavailableRef.current = next;
    const list = [...next]; setUnavailableIds(list); localStorage.setItem('musistry-unavailable', JSON.stringify(list));
    setPlayerMessage('Video unavailable here. Skipping to the next song…');
    advanceTrack(1, song.id);
  }
  function advanceTrack(step, fromId = selectedRef.current?.id) {
    const playable = (roomQueueRef.current || songsRef.current).filter(song => song.youtubeId && !unavailableRef.current.has(song.id));
    if (!playable.length) { setPlayerMessage('No playable songs are available right now.'); return; }
    const index = playable.findIndex(song => song.id === fromId);
    const next = playable[(index + step + playable.length) % playable.length];
    if (next) chooseSong(next, true);
  }
  advanceTrackRef.current = advanceTrack;
  markUnavailableRef.current = markUnavailable;

  function notify(message) {
    setToast(message);
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => setToast(''), 2500);
  }
  function chooseSong(song, fromQueue = false) {
    if (!fromQueue && activePage !== 'room') roomQueueRef.current = null;
    if (unavailableRef.current.has(song.id)) { notify('This video is unavailable. Choose another song.'); return; }
    if (selectedRef.current?.id === song.id) youtubePlayer.current?.playVideo?.();
    setSelected(song);
    fetch(apiUrl('/api/listening-events'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trackId: song.id, mood, language: song.language }) }).catch(() => {});
    if (fromQueue || activePage === 'room') return;
    if (activePage === 'collections' || activePage === 'playlists') {
      setActivePage('discover');
      setTimeout(() => document.querySelector('#now-playing')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
    } else document.querySelector('#now-playing')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function togglePlayback() {
    if (!selected?.youtubeId) { setPlayerMessage('This song has no playable video.'); return; }
    const player = youtubePlayer.current;
    if (!playerReady || !player) { setPlayerMessage('Loading the YouTube player…'); return; }
    if (isPlaying) player.pauseVideo(); else player.playVideo();
  }
  function skipTrack(step) {
    advanceTrack(step);
  }
  function seekPlayback(value) {
    const time = Number(value);
    setPlaybackTime(time);
    youtubePlayer.current?.seekTo?.(time, true);
  }
  function changeVolume(value) {
    const volume = Number(value);
    setPlayerVolume(volume);
    youtubePlayer.current?.setVolume?.(volume);
    youtubePlayer.current?.mute?.(volume === 0);
    if (volume > 0) youtubePlayer.current?.unMute?.();
  }
  function toggleFavorite(song) {
    const next = favorites.includes(song.id) ? favorites.filter(id => id !== song.id) : [...favorites, song.id];
    setFavorites(next);
    localStorage.setItem('musistry-favorites', JSON.stringify(next));
    notify(next.includes(song.id) ? 'Saved to your library ♡' : 'Removed from your library');
  }
  function switchMood(nextMood) {
    setMood(nextMood);
    setShowFavorites(false);
    document.querySelector('#your-mix')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return <>
    <header className="topbar"><div className="topbar-inner"><a className="brand" href="#top" onClick={() => setActivePage('discover')}><span className="brand-mark"><span>m</span></span><span>musistry<span className="brand-period">.</span></span></a><label className="searchbox"><button type="button" className="search-icon" aria-label="Show search results" onClick={() => { setActivePage('discover'); setTimeout(() => document.querySelector('#your-mix')?.scrollIntoView({behavior:'smooth'}), 50); }}>⌕</button><input value={search} onChange={event => setSearch(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { setActivePage('discover'); setTimeout(() => document.querySelector('#your-mix')?.scrollIntoView({behavior:'smooth'}), 50); } }} placeholder="Find a song, artist, language..." /><kbd>⌘ K</kbd></label><div className="header-right"><button className={`collections-trigger ${activePage === 'collections' ? 'active' : ''}`} onClick={() => setActivePage(activePage === 'collections' ? 'discover' : 'collections')}>♫ Categories</button><button className={`collections-trigger ${activePage === 'playlists' ? 'active' : ''}`} onClick={() => setActivePage(activePage === 'playlists' ? 'discover' : 'playlists')}>▤ Playlists</button><div className="hello-chip"><span>◷</span> {currentTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div><button className="profile-button" title="Your listening space">S</button></div></div></header>
    <div className={"app-layout" + (activePage === 'room' ? ' room-mode' : '')} id="top" hidden={activePage !== 'discover' && activePage !== 'room'}>
      <aside className="sidebar"><div className="side-label">YOUR SPACE</div><button className={`nav-item ${!showFavorites ? 'active' : ''}`} onClick={() => { setShowFavorites(false); setMood('nostalgia'); }}><span>⌂</span> Discover</button><button className={`nav-item ${showFavorites ? 'active' : ''}`} onClick={() => setShowFavorites(true)}><span>♡</span> Your library <small>{favorites.length}</small></button><div className="side-label moods-label">PICK A MOOD</div>{moods.map(item => <button className={`mood-nav ${mood === item.id ? 'picked' : ''}`} key={item.id} onClick={() => switchMood(item.id)}><span>{item.emoji}</span>{item.label}</button>)}<div className="sidebar-bottom"><div className="mini-note">“Some songs take you<br />right back.”</div><span>made with a little nostalgia ✦</span></div></aside>

      <main className="main-content">
        {activePage === 'room' && room && <RoomHeading room={room} count={roomSongs.length} onBack={() => setActivePage('discover')} onPlay={() => roomSongs[0] && chooseSong(roomSongs[0])} />}
        <section className="hero"><div className="hero-image" /><div className="hero-shine" /><div className="hero-content"><div className="hero-kicker"><span className="sparkle">✳</span> A SOUNDTRACK FOR YOU</div><h1>Feel it.<br /><em>Find it.</em></h1><p>Whatever today feels like, there’s a song for that.</p><button className="hero-cta" onClick={() => document.querySelector('#mood-picker')?.scrollIntoView({ behavior: 'smooth' })}>Find my mood <span>↗</span></button></div><div className="hero-sticker"><span>PRESS PLAY</span><b>on a feeling</b><i>✳</i></div><div className="hero-counter"><b>01</b><span>/</span> 06 <span className="counter-line" /></div></section>

        <section className="now-playing" id="now-playing" style={{ '--stage-cover': `url("${coverArt[selected.tone]}")` }}><div className="stage-backdrop" /><div className="stage-lights" /><div className="stage-record"><div className={`stage-art ${selected.tone}`} style={{ '--cover': `url("${coverArt[selected.tone]}")` }}><span className="stage-art-label">M<br /><small>side A</small></span></div><span className="stage-ring" /></div><div className="stage-copy"><span className="stage-kicker"><i /> NOW ON STAGE · {selected.language} · {selected.year || 'CLASSIC'}</span><h2>{selected.title}</h2><p>{selected.artist}</p><div className="stage-note">{selected.note || 'A little song for this moment.'}</div><div className="stage-controls"><button className="stage-play" onClick={togglePlayback}><span>{isPlaying ? 'Ⅱ' : '▶'}</span> {isPlaying ? 'Pause music' : 'Listen now'}</button><button className={`stage-save ${favorites.includes(selected.id) ? 'hearted' : ''}`} onClick={() => toggleFavorite(selected)}>{favorites.includes(selected.id) ? '♥ Saved' : '♡ Save song'}</button></div><div className="stage-embed"><div className="youtube-player-frame"><div id="youtube-player" /><span className="youtube-credit">Official YouTube player · Audio quality adapts to your connection</span></div><p className="youtube-status" aria-live="polite">{playerMessage}</p></div></div><span className="stage-curtain curtain-left"/><span className="stage-curtain curtain-right"/></section>

        <section className="mood-section" id="mood-picker"><div className="section-heading"><div><span className="section-eyebrow">FIRST, THE FEELING</span><h2>What’s your mood?</h2></div><span className="section-note">No wrong answers here.</span></div><div className="mood-grid">{moods.map((item, index) => <button key={item.id} className={`mood-card mood-card-${index} ${mood === item.id ? 'mood-selected' : ''}`} onClick={() => switchMood(item.id)}><span className="mood-emoji">{item.emoji}</span><b>{item.label}</b><small>{item.note}</small><span className="mood-arrow">↗</span></button>)}</div></section>

        <section className="category-section"><div className="section-heading"><div><span className="section-eyebrow">SOUNDS FROM EVERYWHERE</span><h2>Pick your language lane</h2></div></div><div className="category-grid">{musicCategories.map(item => <button key={item.id} className="category-card" onClick={() => openRoom(item, 'category')}><span>{item.emoji}</span><b>{item.label}</b><small>{getRoomSongs(item, 'category').length} songs</small></button>)}</div></section>

        <section className="quick-playlists"><div className="section-heading"><div><span className="section-eyebrow">CURATED ROOMS</span><h2>Pick a playlist</h2></div><button className="text-link" onClick={() => setActivePage('playlists')}>Explore all ↗</button></div><div className="quick-playlist-grid">{playlistCards.map(item => <button key={item.id} className="quick-playlist-card" onClick={() => openRoom(item, 'playlist')}><span>{item.emoji}</span><b>{item.title}</b><small>{item.caption}</small><i>Open room ↗</i></button>)}</div></section>


        <section className="mix-section" id="your-mix"><div className="mix-title"><div><span className="section-eyebrow">A LITTLE MIX FOR THIS MOMENT</span><h2>{search ? `Search results for “${search}”` : activeCategory !== 'all' ? musicCategories.find(item => item.id === activeCategory)?.label : showFavorites ? 'Your saved songs' : mood === 'nostalgia' ? 'Memory lane, all languages' : `${selectedMood.emoji} ${selectedMood.label}, in songs`}</h2></div><span className="mix-subtitle">{filteredSongs.length} matching songs</span></div><div className="filter-row"><button className="sort-button" onClick={() => { setMood('all'); setActiveCategory('all'); notify('Showing every mood'); }}>☷ <span>All vibes</span></button></div><div className="track-list">{filteredSongs.length ? filteredSongs.map((song, index) => <TrackRow key={song.id} song={song} index={index} selected={selected?.id === song.id} favorite={favorites.includes(song.id)} onPlay={() => chooseSong(song)} onFavorite={() => toggleFavorite(song)} />) : <div className="no-results"><span>☁️</span><b>{search ? `No song found for “${search}”.` : 'No songs in this mix just yet.'}</b><small>{search ? 'Try a song title, singer, or language.' : 'Try another mood or language.'}</small></div>}</div><button className="load-more" onClick={() => { setMood('all'); setActiveCategory('all'); setShowFavorites(false); }}>Show me everything <span>↓</span></button></section>

        {activePage === 'room' && room && <RoomTracks songs={roomSongs} selected={selected} favorites={favorites} onPlay={chooseSong} onFavorite={toggleFavorite} />}
        <footer className="footer"><span>musistry<span className="brand-period">.</span></span><span>For every mood, every language, every memory.</span><span>✳</span></footer>
      </main>

      <aside className="right-rail"><div className="right-card today-card"><div className="tiny-sun">✳</div><span className="section-eyebrow">A NOTE TO SELF</span><p>You don’t have to feel one way all day.</p><small>Let the music move with you.</small><div className="note-wave">〰</div></div><div className="right-card language-card"><span className="section-eyebrow">A WORLD OF FEELINGS</span><h3>Same heart.<br />Different words.</h3><p>From Bhojpuri beats to Tamil melodies, find your kind of familiar.</p><div className="language-pills"><span>हिन्दी</span><span>English</span><span>भोजपुरी</span><span>ਪੰਜਾਬੀ</span><span>தமிழ்</span></div></div><div className="right-card vinyl-card"><div className="vinyl"><div className="vinyl-label">M</div></div><span className="section-eyebrow">YOUR CURRENT FEELING</span><b>{selectedMood.emoji} {selectedMood.label}</b><small>Changing your mood changes the mix.</small><button onClick={() => document.querySelector('#mood-picker')?.scrollIntoView({ behavior: 'smooth' })}>Change mood <span>↗</span></button></div><div className="right-small">Music plays through the official YouTube player. Original audio quality adapts to your device and connection.</div></aside>
    </div>

    {activePage === 'collections' && <main className="collections-page"><div className="collections-intro"><span className="section-eyebrow">MUSISTRY</span><h1>Pick a language room.</h1><button className="stage-save" onClick={() => setActivePage('discover')}>← Back to Discover</button></div><div className="category-grid category-page-grid">{musicCategories.map(item => <button key={item.id} className="category-card" onClick={() => openRoom(item, 'category')}><span>{item.emoji}</span><b>{item.label}</b><small>{getRoomSongs(item, 'category').length} songs</small></button>)}</div></main>}
    {activePage === 'playlists' && <main className="collections-page"><div className="collections-intro"><span className="section-eyebrow">MUSISTRY</span><h1>Choose a listening room.</h1><button className="stage-save" onClick={() => setActivePage('discover')}>← Back to Discover</button></div><div className="quick-playlist-grid">{playlistCards.map(item => <button key={item.id} className="quick-playlist-card" onClick={() => openRoom(item, 'playlist')}><span>{item.emoji}</span><b>{item.title}</b><small>{item.caption}</small><i>Open room ↗</i></button>)}</div></main>}
    <section className="player-bar" id="listen-player"><div className="player-current"><div className={`player-art ${selected.tone}`} style={{ '--cover': `url("${coverArt[selected.tone]}")` }}><span>♪</span></div><div className="player-title"><b>{selected.title}</b><small>{selected.artist}</small></div><button className={`player-heart ${favorites.includes(selected.id) ? 'hearted' : ''}`} onClick={() => toggleFavorite(selected)} title="Save song">{favorites.includes(selected.id) ? '♥' : '♡'}</button></div><div className="mini-player-controls"><div className="mini-player-buttons"><button onClick={() => skipTrack(-1)} aria-label="Previous song">|◀</button><button className="mini-main-play" onClick={togglePlayback} aria-label={isPlaying ? 'Pause song' : 'Play song'}>{isPlaying ? 'Ⅱ' : '▶'}</button><button onClick={() => skipTrack(1)} aria-label="Next song">▶|</button></div><div className="mini-progress"><span>{formatTime(playbackTime)}</span><input aria-label="Seek in song" type="range" min="0" max={playbackDuration || 0} step="1" value={Math.min(playbackTime, playbackDuration || 0)} onChange={event => seekPlayback(event.target.value)} /><span>{formatTime(playbackDuration)}</span></div></div><div className="mini-volume"><span>◖))</span><input aria-label="Volume" type="range" min="0" max="100" value={playerVolume} onChange={event => changeVolume(event.target.value)} /></div><div className="player-message"><span>✳</span> {isPlaying ? 'now playing' : playerMessage}</div></section>
    <div className={`toast ${toast ? 'visible' : ''}`}>{toast}</div>
  </>;
}

function RoomHeading({ room, count, onBack, onPlay }) {
  return <section className="room-heading">
    <button className="room-back" onClick={onBack}>← Discover</button>
    <div className="room-heading-icon">{room.emoji}</div>
    <span className="section-eyebrow">MUSISTRY LISTENING ROOM</span>
    <h1>{room.label || room.title}</h1>
    <p>{room.caption || 'Explore the songs in this room.'}</p>
    <button className="stage-play" disabled={!count} onClick={onPlay}>▶ Play room · {count} songs</button>
  </section>;
}

function RoomTracks({ songs, selected, favorites, onPlay, onFavorite }) {
  return <section className="room-tracks">
    <div className="room-list-heading"><span className="section-eyebrow">UP NEXT</span><h2>Room playlist</h2></div>
    <div className="track-list">{songs.length ? songs.map((song, index) =>
      <TrackRow key={song.id} song={song} index={index} selected={selected?.id === song.id}
        favorite={favorites.includes(song.id)} onPlay={() => onPlay(song)} onFavorite={() => onFavorite(song)} />
    ) : <p>No playable songs in this room yet.</p>}</div>
  </section>;
}

function formatTime(seconds = 0) {
  const value = Math.floor(Number(seconds) || 0);
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}

function CollectionSection({ title, subtitle, emoji, songs, onPlay, coverArt, empty }) {
  return <section className="collection-section"><div className="collection-heading"><span className="collection-emoji">{emoji}</span><div><span className="section-eyebrow">MUSISTRY CURATED</span><h2>{title}</h2><p>{subtitle}</p></div><span className="collection-count">{songs.length} tracks</span></div>{songs.length ? <div className="collection-grid">{songs.map((song, index) => <button className="collection-track" key={song.id} onClick={() => onPlay(song)} style={{ '--cover': `url("${coverArt[song.tone] || coverArt.lilac}")` }}><span className="collection-cover"><span>{String(index + 1).padStart(2, '0')}</span><i>▶</i></span><span className="collection-track-title"><b>{song.title}</b><small>{song.artist}</small><em>{song.language} · {song.year || 'Classic'}</em></span></button>)}</div> : <div className="collection-empty"><span>♫</span><b>{empty}</b><small>Curated songs selected by Musistry.</small></div>}</section>;
}

function TrackRow({ song, index, selected, favorite, onPlay, onFavorite }) {
  return <article className={`track-row ${selected ? 'track-selected' : ''}`}><span className="track-number">{String(index + 1).padStart(2, '0')}</span><button className={`track-art ${song.tone}`} onClick={onPlay} style={{ '--cover': `url("${coverArt[song.tone]}")` }} aria-label={`Play ${song.title}`}><span>▶</span></button><button className="track-words" onClick={onPlay}><b>{song.title}</b><small>{song.artist}</small></button><span className="track-language">{song.language}</span><span className="track-year">{song.year}</span><button className={`heart-button ${favorite ? 'hearted' : ''}`} onClick={onFavorite} aria-label={favorite ? 'Remove from library' : 'Save to library'}>{favorite ? '♥' : '♡'}</button><button className="row-play" onClick={onPlay} aria-label={`Play ${song.title}`}>▶</button></article>;
}
