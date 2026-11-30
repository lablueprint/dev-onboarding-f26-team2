# Movie API

Small Express server that serves the movie catalog. The Expo app reads it through `EXPO_PUBLIC_API_URL`. Without that variable, the app keeps using mock data.

## Install and run

From `server/`:

```bash
npm install
npm start
```

The server listens on `0.0.0.0:3000`. On the first start it copies `data/movies.seed.json` to `data/movies.json` and reads from that file afterward. `movies.json` is gitignored, so local edits are not committed.

## Check it from your laptop

```bash
curl http://127.0.0.1:3000/movies
curl "http://127.0.0.1:3000/movies?genre=Sci-Fi"
curl http://127.0.0.1:3000/movies/1
curl -i http://127.0.0.1:3000/movies/missing
```

An unknown id returns `404` and `{ "error": "Movie not found" }`.

## Routes

| Method | Path | Body | Response |
| --- | --- | --- | --- |
| `GET` | `/movies` | | `200` list of movies. `?genre=Sci-Fi` filters by genre. |
| `GET` | `/movies/:id` | | `200` movie, or `404` |
| `POST` | `/movies` | `NewMovie` | `201` movie (server sets `id` and `rating: 0`), or `400 { error }` |
| `PUT` | `/movies/:id` | `NewMovie` | `200` movie (keeps `id` and `rating`), or `400` / `404` |

`POST` and `PUT` write the change to `data/movies.json`, so it survives a server restart. To start over, delete `data/movies.json`; it is recreated from the seed on the next start.

A `NewMovie` has `title`, `genre`, `year`, `runtimeMinutes`, `director`, `cast`, `synopsis`, and `posterUrl`. These are the same rules as the add/edit form, and any `id` or `rating` in the body is ignored:

- `title`: 1–100 characters
- `genre`: one of Action, Animation, Comedy, Documentary, Drama, Horror, Romance, Sci-Fi
- `year`: whole number from 1888 to next year
- `runtimeMinutes`: whole number from 1 to 600
- `director`: required
- `cast`: array with at least one name
- `synopsis`: at least 20 characters
- `posterUrl`: must start with `http` (the form fills in a default when left empty, but the API requires one)

## Write requests

```bash
# Create (201)
curl -i -X POST http://127.0.0.1:3000/movies \
  -H 'Content-Type: application/json' \
  -d '{"title":"Test Movie","genre":"Drama","year":2024,"runtimeMinutes":100,"director":"Jane Doe","cast":["A","B"],"posterUrl":"https://picsum.photos/seed/1/400/600","synopsis":"A test movie with a long enough synopsis."}'

# Update (200, or 404 for an unknown id)
curl -i -X PUT http://127.0.0.1:3000/movies/1 \
  -H 'Content-Type: application/json' \
  -d '{"title":"Edited","genre":"Comedy","year":2020,"runtimeMinutes":90,"director":"New Dir","cast":["X"],"posterUrl":"https://picsum.photos/seed/2/400/600","synopsis":"An edited synopsis that is long enough."}'

# Invalid (400 with { "error": "Title must be 1–100 characters." })
curl -i -X POST http://127.0.0.1:3000/movies \
  -H 'Content-Type: application/json' \
  -d '{"title":""}'
```

## Point the app at this machine

1. Find your laptop's IP. On macOS Wi-Fi that is usually:

   ```bash
   ipconfig getifaddr en0
   ```

2. On your phone (same network), open `http://<your-ip>:3000/movies` in the browser. You should see the movie JSON.

3. In the project root, create `.env.local` (it is gitignored):

   ```
   EXPO_PUBLIC_API_URL=http://<your-ip>:3000
   ```

4. Restart Expo (`npx expo start`). With the variable set, the whole app (Discover, details, add, edit) reads and writes through the API. Remove it and restart Expo to go back to mock data. The API test screen (wrench icon on Discover) loads `/movies` from that URL. Genre buttons refetch with `?genre=`.

## Wi-Fi

Campus Wi-Fi often blocks phone-to-laptop traffic. `npx expo start --tunnel` only tunnels the Expo app, not this server. If the phone cannot open `http://<your-ip>:3000/movies`, share a hotspot from the phone, join it from the laptop, and put that new IP in `.env.local`.
