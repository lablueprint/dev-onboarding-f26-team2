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

app.post('/movies', (req, res) => {
  const body = req.body ?? {};
  const movie = {
    id: String(Date.now()),
    title: body.title,
    genre: body.genre,
    year: body.year,
    runtimeMinutes: body.runtimeMinutes,
    director: body.director,
    cast: body.cast,
    rating: 0,
    posterUrl: body.posterUrl,
    synopsis: body.synopsis,
  };
  movies = [movie, ...movies];
  saveMovies();
  res.status(201).json(movie);
});

const port = 3000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Movie API listening on http://0.0.0.0:${port}`);
});
