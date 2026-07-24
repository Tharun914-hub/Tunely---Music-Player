# Music App

A full-stack music-library project with JWT authentication, playlists, favorites, listening history, and a responsive React audio player.

## Features

- Account registration, login, protected routes, and bearer-token API requests
- Song browsing and client-side search
- Playlists: create, rename, delete, add songs, remove songs, and server-side reordering
- Favorites and recent listening history
- One global audio player with play/pause, seek, volume, mute, next/previous, queue, shuffle, and repeat modes
- Responsive desktop sidebar, mobile navigation, and persistent bottom player
- Loading, error, empty, and form-validation states

## Screenshots

Login screen:

![Music App login screen](docs/screenshots/login.png)

Run the app and visit the pages below to see the responsive interface:

| Login | Music library | Player |
| --- | --- | --- |
| `/login` | `/` | Persistent at the bottom after selecting a song |

## Setup

### Backend

```bash
cd backend
npm install
```

Create `backend/.env` with:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret
```

Seed example songs, then start the API:

```bash
npm run seed
npm run dev
```

### Frontend

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env` if the API is not hosted at `http://localhost:5000/api`, then run:

```bash
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## API configuration

The client reads `VITE_API_URL`. Its default is `http://localhost:5000/api`.

## Verification

Build the frontend production bundle with:

```bash
cd frontend
npm run build
```
