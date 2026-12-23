<h1 align="center">Player Beyond</h1>

<p align="center">A gaming news and game search app for the new gamer.</p>

## About the project

PlayerBeyond is a gaming news app for the new gamer! The target audience is people who are looking to get into gaming and don't know where to start. It's a third-party app showcasing popular games, gaming news, and different types of information pertaining to the gaming world.

PlayerBeyond began as a team project in a web development course. This version is a rebuild as a single dynamic page, and the original multi-page site is kept on the [`original-site`](https://github.com/amanduke/playerbeyond/tree/original-site) branch.

## Features

- **Latest gaming news:** headlines from public gaming RSS feeds, each linking back to the original publisher.
- **Game search:** search for a game or series and see release date, genres, and platforms.
- **Recent searches:** your last five searches are saved in your browser, with a one-click clear.
- **Neon title and dark theme** carried over from the original design.

## Built with

- HTML, CSS, and vanilla JavaScript (no framework)
- [Netlify Functions](https://docs.netlify.com/functions/overview/) for two small server endpoints: `/api/news` and `/api/games`
- [RAWG](https://rawg.io/apidocs) for game data
- [rss-parser](https://www.npmjs.com/package/rss-parser) for reading news feeds

## Run it locally

You need a current LTS release of [Node.js](https://nodejs.org).

```bash
git clone https://github.com/AlexanderKeny10/playerbeyond.git
cd playerbeyond
npm install
```

Create a `.env` file in the project root (it is git-ignored) containing your own RAWG key:

```
RAWG_API_KEY=your_key_here
```

Then start the local server and open the address it prints (usually `http://localhost:8888`):

```bash
npx netlify dev
```

In `asset/js/app.js`, set `USE_SAMPLE_DATA` to `false` to use the live endpoints. With it set to `true`, the page shows built-in sample data and needs no server.

## Project structure

```
index.html                 the single page
asset/css/app.css          styles
asset/js/app.js            renders news and game cards, handles search and history
netlify/functions/news.js  merges RSS feeds into JSON
netlify/functions/games.js searches RAWG and returns JSON
netlify.toml               maps /api/* to the functions
```

Both endpoints return the same shape: `{ title, link, source, date, image, summary }`.

## Data and credits

- Game data is provided by [RAWG](https://rawg.io).
- News headlines come from public RSS feeds. Each story links to its original publisher.
- Originally built by [amanduke](https://github.com/amanduke), [AlexanderKeny10](https://github.com/AlexanderKeny10), and other teammates (see the commit history and contributors list).
- The single-page rebuild and server functions were added by [AlexanderKeny10](https://github.com/AlexanderKeny10).

Live demo: coming soon.
