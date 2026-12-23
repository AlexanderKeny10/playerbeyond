// GET /api/news  ->  [{ title, link, source, date, image, summary }]
// Reads public RSS feeds, keeps only a headline, a short excerpt and a link back.

const Parser = require('rss-parser');

const FEEDS = [
  { source: 'Eurogamer', url: 'https://www.eurogamer.net/feed/news' },
  { source: 'Rock Paper Shotgun', url: 'https://www.rockpapershotgun.com/feed/news' },
  { source: 'PC Gamer', url: 'https://www.pcgamer.com/feeds/articletype/news/' }
];
const PER_FEED = 6;
const TOTAL = 12;

const parser = new Parser({
  timeout: 8000,
  customFields: { item: [['media:content', 'media'], ['media:thumbnail', 'thumb']] }
});

function imageOf(item) {
  if (item.enclosure && item.enclosure.url) { return item.enclosure.url; }
  var m = item.media || item.thumb;
  if (m && m.$ && m.$.url) { return m.$.url; }
  return '';
}

function excerpt(text) {
  var clean = (text || '').replace(/\s+/g, ' ').trim();
  return clean.length > 200 ? clean.slice(0, 197).trimEnd() + '...' : clean;
}

exports.handler = async function () {
  var results = await Promise.allSettled(FEEDS.map(async function (feed) {
    var parsed = await parser.parseURL(feed.url);
    return parsed.items.slice(0, PER_FEED).map(function (item) {
      return {
        title: item.title || 'Untitled',
        link: item.link || '',
        source: feed.source,
        date: item.isoDate || item.pubDate || '',
        image: imageOf(item),
        summary: excerpt(item.contentSnippet)
      };
    });
  }));

  var items = [];
  results.forEach(function (result, i) {
    if (result.status === 'fulfilled') { items = items.concat(result.value); }
    else { console.error('Feed failed: ' + FEEDS[i].source); }
  });

  if (!items.length) {
    return { statusCode: 502, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'No news feeds responded.' }) };
  }

  items.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=600' },
    body: JSON.stringify(items.slice(0, TOTAL))
  };
};