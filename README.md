# Musistry

Musistry is a mood-first music discovery app made with React, Express, and MongoDB. It brings Hindi, English, Bhojpuri, Punjabi, and Tamil listening together with mood filters and a dedicated throwback collection.

## Run it

1. From this folder, copy `.env.example` to `.env` and set `MONGODB_URI` and a private `ADMIN_KEY`. Use a local MongoDB URI for local development or your Atlas URI for a hosted database.
2. Run `npm install` and then `npm run dev`.
3. Open `http://localhost:5173`.

The app runs with a bundled demo catalog when MongoDB is not configured. To persist the song catalog and listening events, copy `.env.example` to `.env`, set `MONGODB_URI` to a MongoDB local or Atlas URI, and restart. The catalog seeds automatically the first time it connects. Songs play in the app through YouTube's official embedded player; Musistry does not download or re-encode the audio. YouTube selects playback quality based on the video, device, and connection.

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

Run `npm run build` for the client production build; Vite writes to the root `dist` folder. Express runs only the API; Vercel serves the website.
# Admin music store

Open **Admin** in the app and enter the `ADMIN_KEY` from this folder's `.env` file. Admins can add, edit, and remove catalog tracks. Use a YouTube video URL or 11-character video ID. Track changes persist to MongoDB when `MONGODB_URI` is configured; without MongoDB, they stay in the running demo server's memory and reset when it restarts.

Keep `.env` private. Set your own `ADMIN_KEY` before deploying the app publicly.

## Deploy (Render API + Vercel client)

1. In Render, deploy the API service from this repository. Set `MONGODB_URI` to the Atlas connection string and `ADMIN_KEY` to a private admin key. Set `CLIENT_ORIGIN` to `*` (the API uses admin-key headers and no cookies). Render provides `PORT`; `NODE_VERSION` is set in `render.yaml`.
2. In Vercel, import this repository with the project root set to the repository root and Vite defaults. Set the output directory to `dist` if asked; the build already writes there.
3. Vercel needs no environment variables: `vercel.json` sends `/api/*` requests to the Render API and serves the client from Vercel.
4. For local development, copy `.env.example` to `.env`, use `MONGODB_URI` and `ADMIN_KEY` locally, and keep `VITE_API_TARGET=http://localhost:3000`. `.env` is gitignored.

`CLIENT_ORIGIN=*` is used because the browser talks to the API directly from the Vercel domain. The API has no cookie-based authentication; admin mutations require the generated `ADMIN_KEY`.
