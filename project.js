const byId = id => document.getElementById(id);

function options(select, first, values) {
  select.add(new Option(first, ''));
  for (const [value, label] of values) select.add(new Option(label, value));
}

function initCinema() {
  const genreLabels = {
    'арт-хаус': 'Arthouse', 'биография': 'Biography', 'боевик': 'Action',
    'вестерн': 'Western', 'военный': 'War', 'детектив': 'Mystery',
    'детский': 'Children', 'для взрослых': 'Adult', 'документальный': 'Documentary',
    'драма': 'Drama', 'история': 'History', 'комедия': 'Comedy', 'криминал': 'Crime',
    'мелодрама': 'Romance', 'мистика': 'Supernatural', 'музыка': 'Music',
    'мюзикл': 'Musical', 'приключения': 'Adventure', 'семейный': 'Family',
    'спорт': 'Sport', 'триллер': 'Thriller', 'ужасы': 'Horror', 'фантастика': 'Science fiction',
    'фильм-нуар': 'Film noir', 'фэнтези': 'Fantasy', 'эротика': 'Erotic'
  };
  const genres = [...new Set(movies.flatMap(movie => movie[2]))];
  options(byId('genre'), 'All genres', genres
    .map(key => [key, genreLabels[key] || key])
    .sort((a, b) => a[1].localeCompare(b[1])));
  const years = [...new Set(movies.map(movie => movie[1]))].sort((a, b) => b - a);
  options(byId('year'), 'All years', years.map(year => [year, year]));

  let filtered = [];
  let shown = 0;

  function showMore() {
    for (const [title, year, genres, rating] of filtered.slice(shown, shown + 20)) {
      const item = document.createElement('li');
      item.textContent = title + ' · ' + year + ' · ' + genres.map(key => genreLabels[key] || key).join(', ') + ' · IMDb ' + rating;
      byId('list').append(item);
    }
    shown += 20;
    byId('more').hidden = shown >= filtered.length;
  }

  function refresh() {
    const genre = byId('genre').value;
    const year = byId('year').value;
    const minimum = Number(byId('rate').value);
    byId('rateLabel').value = minimum.toFixed(1);
    filtered = movies.filter(([, release, genres, rating]) =>
      (!genre || genres.includes(genre)) && (!year || release === Number(year)) && rating >= minimum
    );
    byId('total').textContent = filtered.length.toLocaleString('en-US') + ' matching films';
    const counts = [0, 0, 0, 0, 0];
    let total = 0;
    for (const [, , , rating] of filtered) {
      total += rating;
      counts[Math.min(4, Math.floor(rating / 2))]++;
    }
    const labels = ['0–<2', '2–<4', '4–<6', '6–<8', '8–10'];
    const max = Math.max(1, ...counts);
    byId('hist').innerHTML = counts.map((count, i) =>
      '<div class="bin"><span>' + labels[i] + '</span><div class="bar" style="width:' +
      (100 * count / max) + '%"></div><b>' + count.toLocaleString('en-US') + '</b></div>'
    ).join('');
    byId('shortlist-note').textContent = filtered.length
      ? 'Mean IMDb rating for this shortlist: ' + (total / filtered.length).toFixed(2) + ' / 10'
      : 'No records meet the current filter criteria.';
    byId('list').replaceChildren();
    shown = 0;
    showMore();
  }

  for (const id of ['rate', 'genre', 'year']) byId(id).addEventListener('input', refresh);
  byId('more').addEventListener('click', showMore);
  refresh();
}

function initShow() {
  const votes = new Map();
  for (const [id, name] of acts) byId('act').add(new Option(name + ' · performance ' + id, id));
  const selectedAct = () => acts[byId('act').selectedIndex];
  function refresh() {
    const [id, name, scores] = selectedAct();
    const sum = scores.reduce((total, [, score]) => total + score, 0);
    const original = sum / scores.length;
    const guest = votes.get(id);
    byId('performer').textContent = name;
    byId('scores').textContent = scores.map(([judge, score]) => judge + ' ' + score).join(' · ');
    byId('avg').textContent = original.toFixed(2) + ' / 10';
    byId('scoreLabel').value = byId('score').value;
    byId('query').textContent = scoreQuery.replace('?', String(id));
    if (guest === undefined) {
      byId('newAvg').textContent = 'Add a guest score to calculate the adjusted mean.';
      return;
    }
    const average = (sum + guest) / (scores.length + 1);
    const change = average - original;
    byId('newAvg').textContent = average.toFixed(2) + ' / 10 (' +
      (change > 0 ? '+' : '') + change.toFixed(2) + ' points)';
  }
  byId('score').addEventListener('input', () => {
    byId('scoreLabel').value = byId('score').value;
  });
  byId('act').addEventListener('change', refresh);
  byId('vote').addEventListener('click', () => {
    votes.set(selectedAct()[0], Number(byId('score').value));
    refresh();
  });
  refresh();
}

function initShopping() {
  const buttons = [...document.querySelectorAll('#choices button')];
  const replies = [
    'New visitors had the higher purchase rate.',
    'Returning visitors generated more purchases in total across a larger number of sessions.',
    'The session counts provide the denominators for comparing purchase rates.'
  ];
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    for (const choice of buttons) choice.setAttribute('aria-pressed', choice === button);
    byId('answer').innerHTML = '<p>' + replies[index] + '</p>' +
      '<p>New · 144 purchases / 556 visits <strong>25.9%</strong></p>' +
      '<div class="bar purchase-bar" style="width:25.9%"></div>' +
      '<p>Returning · 491 purchases / 3,424 visits <strong>14.3%</strong></p>' +
      '<div class="bar purchase-bar" style="width:14.3%"></div>';
    byId('model').hidden = false;
  }));
}

function initRegression() {
  const select = byId('classifier');
  function refresh() {
    const expanded = select.selectedIndex === 1;
    const correct = expanded ? [376, 556] : [341, 591];
    const totals = [705, 795];
    const labels = ['F', 'M'];
    byId('bars').innerHTML = correct.map((count, i) =>
      '<p><b>' + labels[i] + '</b> · ' + count + ' of ' + totals[i] +
      ' correct (' + (100 * count / totals[i]).toFixed(1) + '%)</p><div class="bar" style="width:' +
      (100 * count / totals[i]) + '%"></div>'
    ).join('');
    byId('comparison').textContent = expanded
      ? 'Compared with the basic model: 35 more correct F predictions and 35 fewer correct M predictions.'
      : '932 of 1,500 predictions were correct. Switch models to see how those correct predictions are distributed.';
    const path = expanded ? 'figures/expanded.png' : 'figures/basic.png';
    byId('sourceFigure').src = path;
    byId('sourceFigure').alt = (expanded ? 'Expanded' : 'Basic') + ' model confusion matrix';
    byId('figureLink').href = path;
  }
  select.addEventListener('change', refresh);
  refresh();
}

if (byId('cinema')) initCinema();
if (byId('show')) initShow();
if (byId('shop')) initShopping();
if (byId('classifier')) initRegression();
