const cors = require('cors');
const express = require('express');
const fs = require('fs');
const path = require('path');

const seedPath = path.join(__dirname, 'data', 'movies.seed.json');
const dataPath = path.join(__dirname, 'data', 'movies.json');

// movies.json is gitignored. Create it from the seed on first start.
if (!fs.existsSync(dataPath)) {
  fs.copyFileSync(seedPath, dataPath);
}
let movies = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// Write to a temp file first, then rename, so a crash mid-write can't corrupt movies.json.
function saveMovies() {
  const tmpPath = `${dataPath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(movies, null, 2));
  fs.renameSync(tmpPath, dataPath);
}

const app = express();

app.use(cors());
app.use(express.json());

app.get('/movies', (req, res) => {
  const genre = req.query.genre;
  if (typeof genre === 'string' && genre.length > 0) {
    res.json(movies.filter((movie) => movie.genre === genre));
    return;
  }
  res.json(movies);
});

app.get('/movies/:id', (req, res) => {
  const movie = movies.find((item) => item.id === req.params.id);
  if (!movie) {
    res.status(404).json({ error: 'Movie not found' });
    return;
  }
  res.json(movie);
});

const GENRES = [
  'Action',
  'Animation',
  'Comedy',
  'Documentary',
  'Drama',
  'Horror',
  'Romance',
  'Sci-Fi',
];

const isString = (value) => typeof value === 'string';
const isWholeNumberInRange = (value, min, max) =>
  Number.isInteger(value) && value >= min && value <= max;

// Same rules as the add/edit form (MovieForm.tsx), but the body is untrusted JSON, so check types too.
// Returns { movie } with a clean NewMovie, or { error } with a message.
function parseNewMovie(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be a JSON object.' };
  }

  const maxYear = new Date().getFullYear() + 1;
  const title = isString(body.title) ? body.title.trim() : '';
  const director = isString(body.director) ? body.director.trim() : '';
  const synopsis = isString(body.synopsis) ? body.synopsis.trim() : '';
  const posterUrl = isString(body.posterUrl) ? body.posterUrl.trim() : '';
  const cast = Array.isArray(body.cast)
    ? body.cast.filter(isString).map((name) => name.trim()).filter((name) => name.length > 0)
    : [];

  if (title.length < 1 || title.length > 100) {
    return { error: 'Title must be 1–100 characters.' };
  }
  if (!GENRES.includes(body.genre)) {
    return { error: `Genre must be one of: ${GENRES.join(', ')}.` };
  }
  if (!isWholeNumberInRange(body.year, 1888, maxYear)) {
    return { error: `Year must be a whole number from 1888 to ${maxYear}.` };
  }
  if (!isWholeNumberInRange(body.runtimeMinutes, 1, 600)) {
    return { error: 'Runtime must be a whole number from 1 to 600.' };
  }
  if (!director) {
    return { error: 'Director is required.' };
  }
  if (cast.length === 0) {
    return { error: 'Add at least one cast member.' };
  }
  if (synopsis.length < 20) {
    return { error: 'Synopsis must be at least 20 characters.' };
  }
  if (!posterUrl.startsWith('http')) {
    return { error: 'Poster URL must start with http.' };
  }

  return {
    movie: {
      title,
      genre: body.genre,
      year: body.year,
      runtimeMinutes: body.runtimeMinutes,
      director,
      cast,
      synopsis,
      posterUrl,
    },
  };
}

app.post('/movies', (req, res) => {
  const { movie: input, error } = parseNewMovie(req.body);
  if (error) {
    res.status(400).json({ error });
    return;
  }

  const movie = { ...input, id: String(Date.now()), rating: 0 };
  movies = [movie, ...movies];
  saveMovies();
  res.status(201).json(movie);
});

app.put('/movies/:id', (req, res) => {
  const existing = movies.find((item) => item.id === req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Movie not found' });
    return;
  }

  const { movie: input, error } = parseNewMovie(req.body);
  if (error) {
    res.status(400).json({ error });
    return;
  }

  const updated = { ...input, id: existing.id, rating: existing.rating };
  movies = movies.map((item) => (item.id === existing.id ? updated : item));
  saveMovies();
  res.json(updated);
});

// Malformed JSON bodies and other errors get a JSON response instead of Express's HTML page.
app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({ error: status === 400 ? 'Request body is not valid JSON.' : 'Server error' });
});

const port = 3000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Movie API listening on http://0.0.0.0:${port}`);
});
