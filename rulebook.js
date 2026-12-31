const tools = document.querySelector('.tools');
const query = document.querySelector('#query');
const toggle = tools.querySelector('button');
const aside = document.querySelector('aside');
const chapters = document.querySelector('#chapters');
const links = Array.from(chapters.querySelectorAll('a'));
const sections = links.map(link => document.querySelector(link.hash));
const results = document.querySelector('#results');
const count = document.querySelector('.count');
const printButton = document.querySelector('#print');
const compact = matchMedia('(max-width:920px)');
let expanded = false;
tools.hidden = printButton.hidden = false;
printButton.addEventListener('click', () => window.print());

function updateMenu() {
  const searching = !!query.value.trim();
  chapters.hidden = searching || (compact.matches && !expanded);
  results.hidden = !searching;
  toggle.setAttribute('aria-expanded', String(!chapters.hidden));
  toggle.textContent = expanded && !searching ? 'Close' : 'Contents';
  aside.scrollTop = 0;
}

function closeMenu() {
  query.value = count.textContent = '';
  results.replaceChildren();
  expanded = false;
  updateMenu();
}

toggle.addEventListener('click', () => {
  const open = chapters.hidden;
  closeMenu();
  expanded = open;
  updateMenu();
});
aside.addEventListener('click', event => {
  if (event.target.closest('a') && !event.ctrlKey && !event.metaKey) closeMenu();
});
aside.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeMenu();
    query.focus();
  }
  if (event.target === query && event.key === 'Enter') results.querySelector('a')?.click();
});
compact.addEventListener('change', closeMenu);
updateMenu();

// Search paragraphs and rows individually so a result can jump to the actual ruling.
const normalize = text => text.toLowerCase().replaceAll('’', "'").replaceAll('‑', '-');
const passages = sections.flatMap(section =>
  Array.from(section.querySelectorAll('h2,h3,p:not(.eyebrow),li,dt,tr'), (element, index) => {
    const text = element.matches('tr') ? Array.from(element.cells, cell => cell.textContent).join(' · ')
      : element.matches('dt') ? element.textContent + ' — ' + element.nextElementSibling.textContent
      : element.textContent;
    if (!element.id) element.id = section.id + '-' + index;
    return {element, text, title: section.querySelector('h2').textContent, key: normalize(text)};
  })
);

query.addEventListener('input', () => {
  expanded = false;
  updateMenu();
  const phrase = normalize(query.value.trim());
  results.replaceChildren();
  count.textContent = '';
  if (!phrase) return;
  const matches = passages.filter(({key}) => key.includes(phrase));
  count.textContent = matches.length ? matches.length + (matches.length === 1 ? ' result' : ' results')
    : 'No results. Try “armor”, “weather” or “Valor”.';
  for (const {element, text, title, key} of matches) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const excerpt = document.createElement('span');
    const start = Math.max(0, key.indexOf(phrase) - 36);
    link.href = '#' + element.id;
    link.textContent = title;
    excerpt.textContent = (start ? '…' : '') + text.slice(start, start + 115) + (text.length > start + 115 ? '…' : '');
    link.append(excerpt);
    item.append(link);
    results.append(item);
  }
});

function currentChapter() {
  let index = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= 120) index = i;
  });
  const active = links[index];
  if (active.hasAttribute('aria-current')) return;
  chapters.querySelector('[aria-current]')?.removeAttribute('aria-current');
  active.setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', currentChapter, {passive: true});
window.addEventListener('resize', currentChapter);
currentChapter();
