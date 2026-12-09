const figures = [
  {
    "src": "figures/ratings.png",
    "alt": "IMDb and Kinopoisk rating distributions",
    "caption": "IMDb and Kinopoisk rating distributions",
    "href": "cinema.html#analysis"
  },
  {
    "src": "figures/basic.png",
    "alt": "Basic logistic regression confusion matrix",
    "caption": "Confusion matrix on the test set",
    "href": "regression.html#analysis"
  },
  {
    "src": "figures/posterior.png",
    "alt": "Posterior purchase probabilities by visitor group",
    "caption": "Purchase probability by visitor group",
    "href": "shop.html#analysis"
  },
  {
    "src": "materials/schema.webp",
    "alt": "Talent Show entity\u2013relationship diagram",
    "caption": "Entity\u2013relationship diagram",
    "href": "show.html#analysis"
  }
];
const selector = document.getElementById('figure-choice');
function updateFigure() {
  const figure = figures[selector.selectedIndex];
  const image = document.getElementById('preview-image');
  image.src = figure.src;
  image.alt = figure.alt;
  document.getElementById('preview-caption').textContent = figure.caption;
  document.getElementById('preview-link').href = figure.href;
  document.getElementById('preview-analysis').href = figure.href;
}
selector.addEventListener('change', updateFigure);
updateFigure();
