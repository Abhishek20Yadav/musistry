import { useEffect, useMemo, useRef, useState } from 'react';
import { languages, moods, tracks as starterTracks } from './catalog.js';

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

export default function App() {
  const [songs, setSongs] = useState(starterTracks);
  const [mood, setMood] = useState('nostalgia');
  const [language, setLanguage] = useState('All languages');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(starterTracks.find(song => song.id === 'aayi-nai-pawan-singh') || starterTracks[0]);
  const youtubePlayer = useRef(null);
  const selectedRef = useRef(selected);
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
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem('musistry-admin-key') || '');
  const [adminReady, setAdminReady] = useState(false);
  const [adminMessage, setAdminMessage] = useState('');
  const emptyTrack = { title: '', artist: '', language: 'Hindi', year: '', mood: 'soft, nostalgia', youtubeId: '', note: '', tone: 'lilac', featured: false, collection: '' };
  const [adminForm, setAdminForm] = useState(emptyTrack);
  const [editingSlug, setEditingSlug] = useState('');

  useEffect(() => {
    fetch(apiUrl('/api/tracks')).then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { if (Array.isArray(data.tracks) && data.tracks.length) setSongs(data.tracks); })
      .catch(() => {});
  }, []);
  useEffect(() => { selectedRef.current = selected; }, [selected]);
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
            if (event.data === window.YT.PlayerState.ENDED) setIsPlaying(false);
          },
          onError: () => { setIsPlaying(false); setPlayerMessage('This video cannot be played here. Try another song.'); }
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
      player.stopVideo(); setIsPlaying(false); setPlayerMessage('This song needs a YouTube video added by the admin.');
    }
  }, [selected?.id, selected?.youtubeId, playerReady]);
  useEffect(() => { const timer = setInterval(() => setCurrentTime(new Date()), 60000); return () => clearInterval(timer); }, []);

  const selectedMood = moods.find(item => item.id === mood) || moods[0];
  const filteredSongs = useMemo(() => songs.filter(song => {
    const matchesMood = mood === 'all' || song.mood?.includes(mood);
    const matchesLanguage = language === 'All languages' || song.language === language;
    const matchesSearch = `${song.title} ${song.artist} ${song.language}`.toLowerCase().includes(search.toLowerCase());
    const matchesFavorite = !showFavorites || favorites.includes(song.id);
    return matchesMood && matchesLanguage && matchesSearch && matchesFavorite;
  }), [songs, mood, language, search, showFavorites, favorites]);
  const nostalgiaSongs = songs.filter(song => song.featured && song.mood?.includes('nostalgia'));

  function notify(message) {
    setToast(message);
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => setToast(''), 2500);
  }
  function chooseSong(song) {
    setSelected(song);
    fetch(apiUrl('/api/listening-events'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trackId: song.id, mood, language: song.language }) }).catch(() => {});
    if (activePage === 'collections') {
      setActivePage('discover');
      setTimeout(() => document.querySelector('#now-playing')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
    } else document.querySelector('#now-playing')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function togglePlayback() {
    if (!selected?.youtubeId) { setPlayerMessage('This song needs a YouTube video added by the admin.'); return; }
    const player = youtubePlayer.current;
    if (!playerReady || !player) { setPlayerMessage('Loading the YouTube player…'); return; }
    if (isPlaying) player.pauseVideo(); else player.playVideo();
  }
  function skipTrack(step) {
    const index = songs.findIndex(song => song.id === selected.id);
    const next = songs[(index + step + songs.length) % songs.length];
    if (next) chooseSong(next);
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

  async function adminRequest(path, options = {}) {
    const response = await fetch(apiUrl(path), { ...options, headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey, ...(options.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Admin request failed.');
    return data;
  }
  async function connectAdmin(event) {
    event.preventDefault(); setAdminMessage('');
    try { const data = await adminRequest('/api/admin/session'); setAdminReady(true); sessionStorage.setItem('musistry-admin-key', adminKey); setAdminMessage(data.persisted ? 'Connected · changes save to MongoDB.' : 'Connected · demo mode changes last until the server restarts.'); }
    catch (error) { setAdminReady(false); setAdminMessage(error.message); }
  }
  function editTrack(song) {
    setEditingSlug(song.slug || song.id); setAdminForm({ title: song.title, artist: song.artist, language: song.language, year: song.year || '', mood: (song.mood || []).join(', '), youtubeId: song.youtubeId || '', note: song.note || '', tone: song.tone || 'lilac', featured: Boolean(song.featured), collection: song.playlist || (song.featured ? 'nostalgia' : '') });
  }
  async function saveAdminTrack(event) {
    event.preventDefault(); setAdminMessage('');
    const body = { ...adminForm, year: Number(adminForm.year) || null, mood: adminForm.mood.split(',').map(value => value.trim()).filter(Boolean) };
    try {
      const result = await adminRequest(editingSlug ? `/api/admin/tracks/${editingSlug}` : '/api/admin/tracks', { method: editingSlug ? 'PUT' : 'POST', body: JSON.stringify(body) });
      setSongs(current => editingSlug ? current.map(song => (song.slug || song.id) === editingSlug ? result.track : song) : [...current, result.track]);
      setAdminForm(emptyTrack); setEditingSlug(''); setAdminMessage(result.persisted ? 'Song saved to the music store.' : 'Song added to this demo session.');
    } catch (error) { setAdminMessage(error.message); }
  }
  async function deleteAdminTrack(song) {
    const slug = song.slug || song.id;
    try { await adminRequest(`/api/admin/tracks/${slug}`, { method: 'DELETE' }); setSongs(current => current.filter(item => (item.slug || item.id) !== slug)); if (selected.id === slug) setSelected(starterTracks[0]); setAdminMessage('Song removed from the music store.'); }
    catch (error) { setAdminMessage(error.message); }
  }

  return <>
    <header className="topbar"><div className="topbar-inner"><a className="brand" href="#top" onClick={() => setActivePage('discover')}><span className="brand-mark"><span>m</span></span><span>musistry<span className="brand-period">.</span></span></a><label className="searchbox"><span className="search-icon">⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Find a song, artist, language..." /><kbd>⌘ K</kbd></label><div className="header-right"><button className={`collections-trigger ${activePage === 'collections' ? 'active' : ''}`} onClick={() => setActivePage(activePage === 'collections' ? 'discover' : 'collections')}>▤ Collections</button><button className="admin-trigger" onClick={() => setAdminOpen(true)}>♩ Admin</button><div className="hello-chip"><span>◷</span> {currentTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div><button className="profile-button" title="Your listening space">S</button></div></div></header>
    <div className="app-layout" id="top" hidden={activePage === 'collections'}>
      <aside className="sidebar"><div className="side-label">YOUR SPACE</div><button className={`nav-item ${!showFavorites ? 'active' : ''}`} onClick={() => { setShowFavorites(false); setMood('nostalgia'); }}><span>⌂</span> Discover</button><button className={`nav-item ${showFavorites ? 'active' : ''}`} onClick={() => setShowFavorites(true)}><span>♡</span> Your library <small>{favorites.length}</small></button><a className="nav-item" href="#nostalgia"><span>▧</span> Nostalgia room</a><div className="side-label moods-label">PICK A MOOD</div>{moods.map(item => <button className={`mood-nav ${mood === item.id ? 'picked' : ''}`} key={item.id} onClick={() => switchMood(item.id)}><span>{item.emoji}</span>{item.label}</button>)}<div className="sidebar-bottom"><div className="mini-note">“Some songs take you<br />right back.”</div><span>made with a little nostalgia ✦</span></div></aside>

      <main className="main-content">
        <section className="hero"><div className="hero-image" /><div className="hero-shine" /><div className="hero-content"><div className="hero-kicker"><span className="sparkle">✳</span> A SOUNDTRACK FOR YOU</div><h1>Feel it.<br /><em>Find it.</em></h1><p>Whatever today feels like, there’s a song for that.</p><button className="hero-cta" onClick={() => document.querySelector('#mood-picker')?.scrollIntoView({ behavior: 'smooth' })}>Find my mood <span>↗</span></button></div><div className="hero-sticker"><span>PRESS PLAY</span><b>on a feeling</b><i>✳</i></div><div className="hero-counter"><b>01</b><span>/</span> 06 <span className="counter-line" /></div></section>

        <section className="now-playing" id="now-playing" style={{ '--stage-cover': `url("${coverArt[selected.tone]}")` }}><div className="stage-backdrop" /><div className="stage-lights" /><div className="stage-record"><div className={`stage-art ${selected.tone}`} style={{ '--cover': `url("${coverArt[selected.tone]}")` }}><span className="stage-art-label">M<br /><small>side A</small></span></div><span className="stage-ring" /></div><div className="stage-copy"><span className="stage-kicker"><i /> NOW ON STAGE · {selected.language} · {selected.year || 'CLASSIC'}</span><h2>{selected.title}</h2><p>{selected.artist}</p><div className="stage-note">{selected.note || 'A little song for this moment.'}</div><div className="stage-controls"><button className="stage-play" onClick={togglePlayback}><span>{isPlaying ? 'Ⅱ' : '▶'}</span> {isPlaying ? 'Pause music' : 'Listen now'}</button><button className={`stage-save ${favorites.includes(selected.id) ? 'hearted' : ''}`} onClick={() => toggleFavorite(selected)}>{favorites.includes(selected.id) ? '♥ Saved' : '♡ Save song'}</button></div><div className="stage-embed"><div className="youtube-player-frame"><div id="youtube-player" /><span className="youtube-credit">Official YouTube player · Audio quality adapts to your connection</span></div><p className="youtube-status" aria-live="polite">{playerMessage}</p></div></div><span className="stage-curtain curtain-left"/><span className="stage-curtain curtain-right"/></section>

        <section className="mood-section" id="mood-picker"><div className="section-heading"><div><span className="section-eyebrow">FIRST, THE FEELING</span><h2>What’s your mood?</h2></div><span className="section-note">No wrong answers here.</span></div><div className="mood-grid">{moods.map((item, index) => <button key={item.id} className={`mood-card mood-card-${index} ${mood === item.id ? 'mood-selected' : ''}`} onClick={() => switchMood(item.id)}><span className="mood-emoji">{item.emoji}</span><b>{item.label}</b><small>{item.note}</small><span className="mood-arrow">↗</span></button>)}</div></section>

        <section className="nostalgia-section" id="nostalgia"><div className="nostalgia-head"><div><span className="section-eyebrow">THE GOOD OLD DAYS</span><h2>Press rewind <span>↶</span></h2><p>One chorus and you’re back there.</p></div><button className="text-link" onClick={() => { setMood('nostalgia'); setLanguage('All languages'); setShowFavorites(false); document.querySelector('#your-mix')?.scrollIntoView({ behavior: 'smooth' }); }}>Explore throwbacks <span>→</span></button></div><div className="nostalgia-rail">{nostalgiaSongs.map((song, index) => <button className={`throwback-card throwback-${song.tone}`} key={song.id} onClick={() => chooseSong(song)} style={{ '--cover': `url("${coverArt[song.tone]}")` }}><span className="throwback-cover"><span className="cover-stamp">SIDE A<br />{String(index + 1).padStart(2, '0')}</span><span className="cover-disc" /></span><span className="throwback-info"><span className="song-year">THE {song.year} MEMORY</span><b>{song.title}</b><small>{song.artist}</small></span><span className="round-play">▶</span></button>)}</div></section>

        <section className="mix-section" id="your-mix"><div className="mix-title"><div><span className="section-eyebrow">A LITTLE MIX FOR THIS MOMENT</span><h2>{showFavorites ? 'Your saved songs' : mood === 'nostalgia' ? 'Memory lane, all languages' : `${selectedMood.emoji} ${selectedMood.label}, in songs`}</h2></div><span className="mix-subtitle">{filteredSongs.length} songs picked for your vibe</span></div><div className="filter-row"><div className="language-tabs">{languages.map(item => <button key={item} className={language === item ? 'selected' : ''} onClick={() => setLanguage(item)}>{item}</button>)}</div><button className="sort-button" onClick={() => { setMood('all'); notify('Showing every mood'); }}>☷ <span>All vibes</span></button></div><div className="track-list">{filteredSongs.length ? filteredSongs.map((song, index) => <TrackRow key={song.id} song={song} index={index} selected={selected?.id === song.id} favorite={favorites.includes(song.id)} onPlay={() => chooseSong(song)} onFavorite={() => toggleFavorite(song)} />) : <div className="no-results"><span>☁️</span><b>No songs in this mix just yet.</b><small>Try another mood or language.</small></div>}</div><button className="load-more" onClick={() => { setMood('all'); setLanguage('All languages'); setShowFavorites(false); }}>Show me everything <span>↓</span></button></section>

        <footer className="footer"><span>musistry<span className="brand-period">.</span></span><span>For every mood, every language, every memory.</span><span>✳</span></footer>
      </main>

      <aside className="right-rail"><div className="right-card today-card"><div className="tiny-sun">✳</div><span className="section-eyebrow">A NOTE TO SELF</span><p>You don’t have to feel one way all day.</p><small>Let the music move with you.</small><div className="note-wave">〰</div></div><div className="right-card language-card"><span className="section-eyebrow">A WORLD OF FEELINGS</span><h3>Same heart.<br />Different words.</h3><p>From Bhojpuri beats to Tamil melodies, find your kind of familiar.</p><div className="language-pills"><span>हिन्दी</span><span>English</span><span>भोजपुरी</span><span>ਪੰਜਾਬੀ</span><span>தமிழ்</span></div></div><div className="right-card vinyl-card"><div className="vinyl"><div className="vinyl-label">M</div></div><span className="section-eyebrow">YOUR CURRENT FEELING</span><b>{selectedMood.emoji} {selectedMood.label}</b><small>Changing your mood changes the mix.</small><button onClick={() => document.querySelector('#mood-picker')?.scrollIntoView({ behavior: 'smooth' })}>Change mood <span>↗</span></button></div><div className="right-small">Music plays through the official YouTube player. Original audio quality adapts to your device and connection.</div></aside>
    </div>

    {activePage === 'collections' && <main className="collections-page"><div className="collections-intro"><span className="section-eyebrow">TWO ROADS · ONE PLAY BUTTON</span><h1>Pick your ride.<br /><em>Find your feeling.</em></h1><p>Play the songs our admin picked for these two very different journeys.</p><button className="stage-save" onClick={() => setActivePage('discover')}>← Back to Discover</button></div><CollectionSection title="Listen: Bus Driver Playlist" subtitle="Long roads, open windows, and songs made for the journey." emoji="🚌" songs={songs.filter(song => song.playlist === 'bus-driver')} onPlay={chooseSong} coverArt={coverArt} empty="This playlist is being curated."/><CollectionSection title="Feel: Nostalgia" subtitle="Old favourites that take you straight back." emoji="📼" songs={songs.filter(song => song.playlist === 'nostalgia' || (!song.playlist && song.featured && song.mood?.includes('nostalgia')))} onPlay={chooseSong} coverArt={coverArt} empty="No throwbacks have been selected yet."/></main>}
    <section className="player-bar" id="listen-player"><div className="player-current"><div className={`player-art ${selected.tone}`} style={{ '--cover': `url("${coverArt[selected.tone]}")` }}><span>♪</span></div><div className="player-title"><b>{selected.title}</b><small>{selected.artist}</small></div><button className={`player-heart ${favorites.includes(selected.id) ? 'hearted' : ''}`} onClick={() => toggleFavorite(selected)} title="Save song">{favorites.includes(selected.id) ? '♥' : '♡'}</button></div><div className="mini-player-controls"><div className="mini-player-buttons"><button onClick={() => skipTrack(-1)} aria-label="Previous song">|◀</button><button className="mini-main-play" onClick={togglePlayback} aria-label={isPlaying ? 'Pause song' : 'Play song'}>{isPlaying ? 'Ⅱ' : '▶'}</button><button onClick={() => skipTrack(1)} aria-label="Next song">▶|</button></div><div className="mini-progress"><span>{formatTime(playbackTime)}</span><input aria-label="Seek in song" type="range" min="0" max={playbackDuration || 0} step="1" value={Math.min(playbackTime, playbackDuration || 0)} onChange={event => seekPlayback(event.target.value)} /><span>{formatTime(playbackDuration)}</span></div></div><div className="mini-volume"><span>◖))</span><input aria-label="Volume" type="range" min="0" max="100" value={playerVolume} onChange={event => changeVolume(event.target.value)} /></div><div className="player-message"><span>✳</span> {isPlaying ? 'now playing' : playerMessage}</div></section>
    {adminOpen && <div className="admin-scrim" onMouseDown={event => { if (event.target === event.currentTarget) setAdminOpen(false); }}><section className="admin-panel" role="dialog" aria-modal="true" aria-labelledby="admin-title"><div className="admin-head"><div><span className="section-eyebrow">MUSIC STORE CONTROL</span><h2 id="admin-title">Admin studio</h2></div><button className="admin-close" onClick={() => setAdminOpen(false)} aria-label="Close admin">×</button></div>{!adminReady ? <form className="admin-login" onSubmit={connectAdmin}><label>Admin key<input type="password" value={adminKey} onChange={event => setAdminKey(event.target.value)} placeholder="Enter ADMIN_KEY" required /></label><button className="stage-play" type="submit">Unlock studio ↗</button></form> : <><p className="admin-status">{adminMessage || 'Manage songs in the Musistry catalog.'}</p><form className="admin-form" onSubmit={saveAdminTrack}><div className="admin-fields"><label>Song title<input required value={adminForm.title} onChange={event => setAdminForm({ ...adminForm, title: event.target.value })} placeholder="e.g. Lag Ja Gale" /></label><label>Artist<input required value={adminForm.artist} onChange={event => setAdminForm({ ...adminForm, artist: event.target.value })} placeholder="Artist name" /></label><label>Language<input required value={adminForm.language} onChange={event => setAdminForm({ ...adminForm, language: event.target.value })} placeholder="Hindi, English..." /></label><label>Release year<input type="number" min="1900" max="2099" value={adminForm.year} onChange={event => setAdminForm({ ...adminForm, year: event.target.value })} placeholder="1992" /></label><label>Playlist section<select value={adminForm.collection} onChange={event => setAdminForm({ ...adminForm, collection: event.target.value })}><option value="">Not in a collection</option><option value="bus-driver">Bus Driver Playlist</option><option value="nostalgia">Feel: Nostalgia</option></select></label><label className="admin-wide">YouTube video link or ID<input required value={adminForm.youtubeId} onChange={event => setAdminForm({ ...adminForm, youtubeId: event.target.value })} placeholder="https://www.youtube.com/watch?v=..." /></label><label className="admin-wide">Moods <small>comma separated</small><input value={adminForm.mood} onChange={event => setAdminForm({ ...adminForm, mood: event.target.value })} placeholder="soft, nostalgia" /></label><label className="admin-wide">Memory note<input value={adminForm.note} onChange={event => setAdminForm({ ...adminForm, note: event.target.value })} placeholder="A little story behind this song" /></label><label>Cover palette<select value={adminForm.tone} onChange={event => setAdminForm({ ...adminForm, tone: event.target.value })}>{['lilac','peach','orange','pink','blue','lavender','gold','mint'].map(tone => <option key={tone}>{tone}</option>)}</select></label><label className="admin-check"><input type="checkbox" checked={adminForm.featured} onChange={event => setAdminForm({ ...adminForm, featured: event.target.checked })} /> Feature in nostalgia room</label></div><div className="admin-actions"><button className="stage-play" type="submit">{editingSlug ? 'Save song changes' : 'Add song to store'} ↗</button>{editingSlug && <button className="stage-save" type="button" onClick={() => { setEditingSlug(''); setAdminForm(emptyTrack); }}>Cancel edit</button>}</div></form><div className="admin-catalog"><div className="admin-catalog-title"><b>Music store</b><span>{songs.length} songs</span></div>{songs.map(song => <div className="admin-song" key={song.id}><span><b>{song.title}</b><small>{song.language} · {song.artist}</small></span><button onClick={() => editTrack(song)}>Edit</button><button className="admin-delete" onClick={() => deleteAdminTrack(song)}>Delete</button></div>)}</div></>}{adminMessage && !adminReady && <p className="admin-error">{adminMessage}</p>}</section></div>}
    <div className={`toast ${toast ? 'visible' : ''}`}>{toast}</div>
  </>;
}

function formatTime(seconds = 0) {
  const value = Math.floor(Number(seconds) || 0);
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}

function CollectionSection({ title, subtitle, emoji, songs, onPlay, coverArt, empty }) {
  return <section className="collection-section"><div className="collection-heading"><span className="collection-emoji">{emoji}</span><div><span className="section-eyebrow">MUSISTRY CURATED</span><h2>{title}</h2><p>{subtitle}</p></div><span className="collection-count">{songs.length} tracks</span></div>{songs.length ? <div className="collection-grid">{songs.map((song, index) => <button className="collection-track" key={song.id} onClick={() => onPlay(song)} style={{ '--cover': `url("${coverArt[song.tone] || coverArt.lilac}")` }}><span className="collection-cover"><span>{String(index + 1).padStart(2, '0')}</span><i>▶</i></span><span className="collection-track-title"><b>{song.title}</b><small>{song.artist}</small><em>{song.language} · {song.year || 'Classic'}</em></span></button>)}</div> : <div className="collection-empty"><span>♫</span><b>{empty}</b><small>Admin can add songs to this playlist from the Admin studio.</small></div>}</section>;
}

function TrackRow({ song, index, selected, favorite, onPlay, onFavorite }) {
  return <article className={`track-row ${selected ? 'track-selected' : ''}`}><span className="track-number">{String(index + 1).padStart(2, '0')}</span><button className={`track-art ${song.tone}`} onClick={onPlay} style={{ '--cover': `url("${coverArt[song.tone]}")` }} aria-label={`Play ${song.title}`}><span>▶</span></button><button className="track-words" onClick={onPlay}><b>{song.title}</b><small>{song.artist}</small></button><span className="track-language">{song.language}</span><span className="track-year">{song.year}</span><button className={`heart-button ${favorite ? 'hearted' : ''}`} onClick={onFavorite} aria-label={favorite ? 'Remove from library' : 'Save to library'}>{favorite ? '♥' : '♡'}</button><button className="row-play" onClick={onPlay} aria-label={`Play ${song.title}`}>▶</button></article>;
}
