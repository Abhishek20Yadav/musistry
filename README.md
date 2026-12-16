# Musistry

Musistry is a mood-first music discovery app made with React, Express, and MongoDB. It brings Hindi, English, Bhojpuri, Punjabi, and Tamil listening together with mood filters and a dedicated throwback collection.

## Run it

1. From this folder, run `npm install`.
2. Run `npm run dev`.
3. Open `http://localhost:5173`.

The app runs with a bundled demo catalog when MongoDB is not configured. To persist the song catalog and listening events, copy `.env.example` to `.env`, set `MONGODB_URI` to a MongoDB local or Atlas URI, and restart. The catalog seeds automatically the first time it connects. Spotify embeds provide the listening player; full playback availability is controlled by Spotify and may depend on account and region.

## Project structure

```text
client/
  index.html
  vite.config.js
  src/              React app, mood/song catalog, styles
server/
  config/           MongoDB connection and starter catalog seed
  data/             Curated demo track metadata
  models/           Track and listening event schemas
  routes/           Music discovery and play-event API
  server.js
  seed.js
```

## API

- `GET /api/tracks?mood=nostalgia&language=Hindi&q=...`
- `GET /api/moods`
- `POST /api/listening-events` — `{ trackId, mood, language }`
- `GET /api/health`

Run `npm run build` for the client production build; Express serves `client/dist` with `npm start`.
# Admin music store

Open **Admin** in the app and enter the `ADMIN_KEY` from this folder's `.env` file. Admins can add, edit, and remove catalog tracks. Use a Spotify track URL or its 22-character track ID. Track changes persist to MongoDB when `MONGODB_URI` is configured; without MongoDB, they stay in the running demo server's memory and reset when it restarts.

Keep `.env` private. Set your own `ADMIN_KEY` before deploying the app publicly.
