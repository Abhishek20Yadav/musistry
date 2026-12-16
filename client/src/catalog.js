export const languages = ['All languages', 'Hindi', 'English', 'Bhojpuri', 'Punjabi', 'Tamil', 'Other'];

export const moods = [
  { id: 'soft', label: 'Soft & slow', emoji: '☁️', note: 'For a quieter kind of day' },
  { id: 'happy', label: 'Good mood', emoji: '☀️', note: 'A little extra sunshine' },
  { id: 'heartbroken', label: 'Heartbroken', emoji: '🌧️', note: 'Let the songs understand' },
  { id: 'energy', label: 'Need a boost', emoji: '⚡', note: 'Get back in your groove' },
  { id: 'focus', label: 'Focus mode', emoji: '🎧', note: 'Find your flow state' },
  { id: 'nostalgia', label: 'Take me back', emoji: '📼', note: 'A song, a year, a memory' }
];

export const tracks = [
  { id: 'pehla-nasha', title: 'Pehla Nasha', artist: 'Udit Narayan, Sadhana Sargam', language: 'Hindi', year: 1992, mood: ['soft', 'nostalgia', 'heartbroken'], spotifyId: '1VrheK4CdhX74nrOSNIFtH', note: 'The first-love classic', tone: 'lilac', featured: true },
  { id: 'chura-liya', title: 'Chura Liya Hai Tumne', artist: 'Asha Bhosle, Mohammed Rafi', language: 'Hindi', year: 1973, mood: ['soft', 'nostalgia'], spotifyId: '5iGc7pVEzXXmkj1BPllIkc', note: 'Old-school, all-heart', tone: 'peach', featured: true },
  { id: 'chaiyya-chaiyya', title: 'Chaiyya Chaiyya', artist: 'Sukhwinder Singh, Sapna Awasthi', language: 'Hindi', year: 1998, mood: ['happy', 'energy', 'nostalgia'], spotifyId: '2e0yNe5ZDdXwwy0Vfv63J5', note: 'For the unstoppable days', tone: 'orange', featured: true },
  { id: 'lollipop-lagelu', title: 'Lollipop Lagelu', artist: 'Pawan Singh', language: 'Bhojpuri', year: 2008, mood: ['happy', 'energy', 'nostalgia'], spotifyId: '07JB2QPqdFJOAh9d8U40Tr', note: 'Bhojpuri party nostalgia', tone: 'pink', featured: true },
  { id: 'take-on-me', title: 'Take on Me', artist: 'a-ha', language: 'English', year: 1985, mood: ['happy', 'energy', 'nostalgia'], spotifyId: '2WfaOiMkCvy7F5fcp2zZ8L', note: 'Instant 80s time machine', tone: 'blue', featured: true },
  { id: 'a-thousand-miles', title: 'A Thousand Miles', artist: 'Vanessa Carlton', language: 'English', year: 2002, mood: ['soft', 'heartbroken', 'nostalgia'], spotifyId: '4w1lzcaoZ1IC2K5TwjalRP', note: 'Piano keys, core memories', tone: 'lavender', featured: true },
  { id: 'yellow', title: 'Yellow', artist: 'Coldplay', language: 'English', year: 2000, mood: ['soft', 'hopeful', 'heartbroken'], spotifyId: '3AJwUDP919kvQ9QcozQPxg', note: 'For the people who feel like home', tone: 'gold', featured: false },
  { id: 'gur-nalo', title: 'Gur Nalon Ishq Mitha', artist: 'Malkit Singh', language: 'Punjabi', year: 1990, mood: ['happy', 'energy', 'nostalgia'], spotifyId: '3P5Q1nHJ2p0h2LZkwlNCfS', note: 'Bhangra before the playlist era', tone: 'orange', featured: true },
  { id: 'ilaya-nila', title: 'Ilaya Nila', artist: 'S. P. Balasubrahmanyam', language: 'Tamil', year: 1982, mood: ['soft', 'focus', 'nostalgia'], spotifyId: '42NWXVKyoMuu3lTJicyZCn', note: 'A gentle Tamil night-sky song', tone: 'blue', featured: true },
  { id: 'chinna-chinna-aasai', title: 'Chinna Chinna Aasai', artist: 'A. R. Rahman, Minmini', language: 'Tamil', year: 1992, mood: ['happy', 'soft', 'nostalgia'], spotifyId: '38QruZFq0CAtw3j4SuTKSc', note: 'A little joy from the 90s', tone: 'mint', featured: true },
  { id: 'pehla-nasha-unplugged', title: 'Pehla Nasha (Chill Mix)', artist: 'DJ Donna, Udit Narayan, Sadhana Sargam', language: 'Hindi', year: 2024, mood: ['focus', 'soft'], spotifyId: '5cwfBMk5QEMfSywtrxMkqb', note: 'A familiar feeling, slowed down', tone: 'lilac', featured: false },
  { id: 'lollipop-lagelu-2', title: 'Lollipop Lagelu 2', artist: 'Pawan Singh Divya', language: 'Bhojpuri', year: 2024, mood: ['happy', 'energy'], spotifyId: '406queYUxHCuZp1bN5ErWp', note: 'A newer spin on a Bhojpuri favourite', tone: 'pink', featured: false },
  { id: 'lag-ja-gale', title: 'Lag Ja Gale Se Phir', artist: 'Lata Mangeshkar', language: 'Hindi', year: 1964, mood: ['soft', 'nostalgia', 'heartbroken'], spotifyId: '3Cvffch2HPvomPpMYXWjvO', note: 'A timeless melody that still feels close', tone: 'lavender', featured: true },
  { id: 'tujh-mein-rab', title: 'Tujh Mein Rab Dikhta Hai', artist: 'Roop Kumar Rathod', language: 'Hindi', year: 2008, mood: ['soft', 'romantic', 'nostalgia'], spotifyId: '2LcXJP95e4HKydTZ2mYfrx', note: 'A love song with a movie-scene glow', tone: 'gold', featured: false },
  { id: 'tum-hi-ho', title: 'Tum Hi Ho', artist: 'Arijit Singh', language: 'Hindi', year: 2013, mood: ['soft', 'heartbroken'], spotifyId: '0nagtWRTscGisYiKCKvWqk', note: 'For the feelings that stay after the song', tone: 'blue', featured: false },
  { id: 'chhalakata-hamro', title: 'Chhalakata Hamro Jawaniya', artist: 'Pawan Singh, Priyanka Singh', language: 'Bhojpuri', year: 2016, mood: ['happy', 'energy', 'nostalgia'], spotifyId: '7o2b77FAuLjrUqU2bEqKuZ', note: 'A Bhojpuri dance-floor favourite', tone: 'pink', featured: true },
  { id: 'manike-mage-hithe', title: 'Manike Mage Hithe', artist: 'Yohani, Satheeshan', language: 'Other', year: 2021, mood: ['happy', 'soft'], spotifyId: '6DEcOJMlwbiNV5NryrjxCz', note: 'A melody that crossed every border', tone: 'orange', featured: false }
];
