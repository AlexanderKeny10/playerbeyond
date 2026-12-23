(function () {
  'use strict';

  // Switch to false once /api/news and /api/games exist.
  var USE_SAMPLE_DATA = false;
  var NEWS_URL = '/api/news';
  var GAMES_URL = '/api/games?q=';
  var HISTORY_KEY = 'pb-history';
  var MAX_HISTORY = 5;

  // Every item, news or game, uses this shape:
  // { title, link, source, date, image, summary }
  var SAMPLE_NEWS = [
    { title: 'Sample news story one', link: '#', source: 'Sample Source', date: '2026-12-10', image: '', summary: 'Placeholder text that shows how a news card looks with a short summary.' },
    { title: 'Sample news story two', link: '#', source: 'Sample Source', date: '2026-12-09', image: '', summary: 'A second placeholder story, so the grid has more than one card.' },
    { title: 'Sample news story three', link: '#', source: 'Another Source', date: '2026-12-08', image: '', summary: 'Real headlines will arrive here from the news function.' },
    { title: 'Sample news story four', link: '#', source: 'Another Source', date: '2026-12-07', image: '', summary: 'Each card links back to the original article.' },
    { title: 'Sample news story five', link: '#', source: 'Sample Source', date: '2026-12-06', image: '', summary: 'Images fall back to a plain placeholder when none is supplied.' },
    { title: 'Sample news story six', link: '#', source: 'Another Source', date: '2026-12-05', image: '', summary: 'The last placeholder story in the sample set.' }
  ];

  var SAMPLE_GAMES = [
    { title: 'Starfall Drifters', link: '#', source: 'Sample DB', date: '2025-03-14', image: '', summary: 'A made-up space exploration game used as sample data.' },
    { title: 'Starfall Drifters II', link: '#', source: 'Sample DB', date: '2026-09-02', image: '', summary: 'A made-up sequel, so searching "starfall" returns two results.' },
    { title: 'Hollow Kingdom Tactics', link: '#', source: 'Sample DB', date: '2024-11-21', image: '', summary: 'A made-up turn-based strategy game.' },
    { title: 'Velocity Run', link: '#', source: 'Sample DB', date: '2023-06-30', image: '', summary: 'A made-up arcade racing game.' },
    { title: 'Lanternfall', link: '#', source: 'Sample DB', date: '2026-01-18', image: '', summary: 'A made-up puzzle adventure.' },
    { title: 'Iron Orchard', link: '#', source: 'Sample DB', date: '2022-10-05', image: '', summary: 'A made-up farming and survival game.' }
  ];

  var statusEl = document.getElementById('status');
  var newsList = document.getElementById('news-list');
  var resultsList = document.getElementById('results-list');
  var resultsSection = document.getElementById('results-section');
  var historySection = document.getElementById('history-section');
  var historyList = document.getElementById('history-list');
  var searchForm = document.getElementById('search-form');
  var searchInput = document.getElementById('search-input');

  function setStatus(text) {
    statusEl.textContent = text;
  }

  // Only allow http(s) links so a bad value like "javascript:..." can never run.
  function safeUrl(value) {
    try {
      var url = new URL(value, window.location.href);
      return (url.protocol === 'http:' || url.protocol === 'https:') ? url.href : '';
    } catch (e) {
      return '';
    }
  }

  function placeholderImage(label) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">' +
      '<rect width="480" height="270" fill="#2a2f3a"/>' +
      '<text x="240" y="140" font-family="sans-serif" font-size="22" fill="#9aa3b5" text-anchor="middle">' +
      label.replace(/[<>&"]/g, '') + '</text></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  function formatDate(value) {
    if (!value) { return ''; }
    var d = new Date(value);
    if (isNaN(d.getTime())) { return String(value); }
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function buildCard(item) {
    var card = document.createElement('article');
    card.className = 'card';

    var img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.src = safeUrl(item.image) || placeholderImage('No image');
    card.appendChild(img);

    var body = document.createElement('div');
    body.className = 'card-body';

    var heading = document.createElement('h3');
    var href = safeUrl(item.link);
    if (href && item.link !== '#') {
      var a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = item.title;
      heading.appendChild(a);
    } else {
      heading.textContent = item.title;
    }
    body.appendChild(heading);

    var meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = [item.source, formatDate(item.date)].filter(Boolean).join(', ');
    body.appendChild(meta);

    if (item.summary) {
      var summary = document.createElement('p');
      summary.textContent = item.summary;
      body.appendChild(summary);
    }

    card.appendChild(body);
    return card;
  }

  function renderCards(container, items) {
    container.replaceChildren();
    items.forEach(function (item) {
      container.appendChild(buildCard(item));
    });
  }

  async function getJson(url) {
    var response = await fetch(url);
    if (!response.ok) {
      throw new Error('Request failed with status ' + response.status);
    }
    return response.json();
  }

  async function loadNews() {
    setStatus('Loading news...');
    try {
      var items = USE_SAMPLE_DATA ? SAMPLE_NEWS : await getJson(NEWS_URL);
      renderCards(newsList, items);
      setStatus('');
    } catch (error) {
      console.error(error);
      setStatus('Could not load the news. Refresh the page to try again.');
    }
  }

  async function searchGames(query) {
    if (USE_SAMPLE_DATA) {
      var q = query.toLowerCase();
      return SAMPLE_GAMES.filter(function (g) {
        return g.title.toLowerCase().indexOf(q) !== -1;
      });
    }
    return getJson(GAMES_URL + encodeURIComponent(query));
  }

  async function runSearch(query) {
    setStatus('Searching for "' + query + '"...');
    try {
      var items = await searchGames(query);
      resultsSection.hidden = false;
      renderCards(resultsList, items);
      setStatus(items.length ? '' : 'No games found for "' + query + '". Try a different title.');
    } catch (error) {
      console.error(error);
      setStatus('Could not complete the search. Try again in a moment.');
    }
  }

  // Recent searches, saved in the browser. Every storage call is guarded,
  // because storage can be blocked or full.
  function readHistory() {
    try {
      var saved = JSON.parse(localStorage.getItem(HISTORY_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch (e) {
      return [];
    }
  }

  function writeHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    } catch (e) { /* ignore: history just won't persist */ }
  }

  function addToHistory(query) {
    var list = readHistory().filter(function (q) {
      return q.toLowerCase() !== query.toLowerCase();
    });
    list.unshift(query);
    writeHistory(list.slice(0, MAX_HISTORY));
  }

  function renderHistory() {
    var list = readHistory();
    historyList.replaceChildren();
    historySection.hidden = list.length === 0;
    list.forEach(function (query) {
      var li = document.createElement('li');
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = query;
      button.addEventListener('click', function () {
        searchInput.value = query;
        runSearch(query);
      });
      li.appendChild(button);
      historyList.appendChild(li);
    });
  }

  searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var query = searchInput.value.trim();
    if (!query) {
      setStatus('Enter a game or series to look up.');
      return;
    }
    addToHistory(query);
    renderHistory();
    runSearch(query);
  });

  document.getElementById('clear-history').addEventListener('click', function () {
    try { localStorage.removeItem(HISTORY_KEY); } catch (e) { /* ignore */ }
    renderHistory();
  });

  renderHistory();
  loadNews();
})();