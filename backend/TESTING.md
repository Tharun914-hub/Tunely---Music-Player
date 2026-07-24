# API test matrix

Start the server with `npm run dev`, and add seed songs once with `npm run seed`.
Register two users through `POST /api/auth/register`. Save their tokens as `OWNER_TOKEN` and `OTHER_TOKEN`. Use a real seeded song ID as `SONG_ID`, and create an owner playlist to obtain `PLAYLIST_ID`.

Protected routes must be checked in all four cases below. A request with no `Authorization` header must return **401**. A request with `Authorization: Bearer OTHER_TOKEN` must return **403** (use a real playlist owned by the first user). A malformed or nonexistent playlist ID must return **404**. A request with the owner token and valid body must return **200** (or the documented success status).

| Endpoint | Valid request body / expectation |
| --- | --- |
| `POST /api/playlists` | `{ "title": "Road trip", "songs": [] }`; returns the playlist. Repeated song IDs return 400. |
| `GET /api/playlists` | No body; returns only the current user's playlists. |
| `PUT /api/playlists/:id` | `{ "title": "New name" }`; returns updated playlist. |
| `DELETE /api/playlists/:id` | No body; removes owner playlist. Use a throwaway playlist. |
| `PUT /api/playlists/:id/songs` | `{ "songId": "SONG_ID" }`; returns playlist with populated songs. Repeat it: expect 409. Invalid/missing song ID: 404/400. |
| `DELETE /api/playlists/:id/songs/:songId` | No body; removes that song and returns the populated playlist. Missing song: 404. |
| `PUT /api/playlists/:id/reorder` | `{ "songIds": ["SECOND_SONG_ID", "SONG_ID"] }`; must contain every existing playlist song exactly once. |

`GET /api/songs`, `GET /api/songs?search=drive`, `GET /api/songs?artist=The%20Signals`, and `GET /api/songs?genre=Synthwave` are public discovery endpoints, so no token is expected. They should return 200 and only matching songs for the filtered calls.

Example authenticated request:

```http
PUT http://localhost:5000/api/playlists/PLAYLIST_ID/reorder
Authorization: Bearer OWNER_TOKEN
Content-Type: application/json

{
  "songIds": ["SECOND_SONG_ID", "SONG_ID"]
}
```
