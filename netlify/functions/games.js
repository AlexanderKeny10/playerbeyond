// GET /api/games?q=zelda  ->  [{ title, link, source, date, image, summary }]
// The RAWG key lives in the RAWG_API_KEY environment variable, never in the browser.

const RAWG_URL = 'https://api.rawg.io/api/games';

function reply(statusCode, body, extraHeaders) {
  return {
    statusCode: statusCode,
    headers: Object.assign({ 'Content-Type': 'application/json' }, extraHeaders),
    body: JSON.stringify(body)
  };
}

function describe(game) {
  var parts = [];
  var genres = (game.genres || []).map(function (g) { return g.name; });
  var platforms = (game.platforms || []).map(function (p) { return p.platform && p.platform.name; }).filter(Boolean);
  if (genres.length) { parts.push('Genres: ' + genres.join(', ') + '.'); }
  if (platforms.length) { parts.push('Platforms: ' + platforms.slice(0, 5).join(', ') + '.'); }
  return parts.join(' ');
}

exports.handler = async function (event) {
  var query = ((event.queryStringParameters || {}).q || '').trim();
  if (!query) { return reply(400, { error: 'Enter a game to search for.' }); }
  if (query.length > 100) { return reply(400, { error: 'That search is too long.' }); }

  var key = process.env.RAWG_API_KEY;
  if (!key) { return reply(500, { error: 'The server has no RAWG_API_KEY set.' }); }

  try {
    var url = RAWG_URL + '?' + new URLSearchParams({ key: key, search: query, page_size: '12' });
    var response = await fetch(url);
    if (!response.ok) { return reply(502, { error: 'The game database returned status ' + response.status + '.' }); }

    var data = await response.json();
    var items = (data.results || []).map(function (game) {
      return {
        title: game.name,
        link: game.slug ? 'https://rawg.io/games/' + game.slug : '',
        source: 'RAWG',
        date: game.released || '',
        image: game.background_image || '',
        summary: describe(game)
      };
    });
    return reply(200, items, { 'Cache-Control': 'public, max-age=300' });
  } catch (error) {
    console.error('RAWG request failed');
    return reply(502, { error: 'Could not reach the game database.' });
  }
};