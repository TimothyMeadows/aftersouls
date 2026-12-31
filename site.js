const champions = {
  dawnseeker: ['Senn', 'Avian', 'Wear down a rival’s weapon. If it survives, seal it away for their next turn.'],
  rootbinder: ['Oren Rusk', 'Elf', 'Give an ally room to grow, or put that strength into your next strike.'],
  cindersmith: ['Brida Rusk', 'Dwarf', 'Spend a point of durability to overheat your weapon. Swing a second time this turn with two extra strength.'],
  abysscaller: ['Ossan', 'Merfolk', 'Pay two health to draw three cards from the deep. Keep at least one health for yourself.'],
  starseer: ['Lisbet Vale', 'Human', 'Study the top two cards of your deck. Keep one on top and send the other to the bottom.']
};

const cards = [
  ['Dawnseeker · Monster', '4 XP · 4 Attack · 4 Health', 'Invader only. Protected.', 'A bird carved with its wings folded is a judge. With its wings open it is a prison.'],
  ['Rootbinder · Spell', '3 XP', 'Draw two cards.', 'Each fallen elf leaves the matriarch a year. Lately she has begun to flower in winter.'],
  ['Cindersmith · Weapon', '5 XP · 4 Attack · 3 Durability', 'Godblitz. Attack immediately. Lose 1 durability after each attack.', 'At the second blast the town brings out its iron. At the third the poor may ask what became of it.'],
  ['Abysscaller · Spirit', '3 XP · 2 Attack · 3 Health', 'Owner only. Summon a Sounding Apprentice (1/1 NPC).', 'A merfolk cantor gives the opening note to the dead. Some nights the living never get their turn.'],
  ['Starseer · Spell', '8 XP · Legendary', 'Deal 8 damage to an enemy.', 'The battle ended when every loose stone on the hillside remembered the same place in the heavens.']
];

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motes = document.querySelector('.motes');
for (let i = 0; i < 48; i++) {
  const dot = document.createElement('i');
  dot.style.left = Math.random() * 100 + '%';
  dot.style.setProperty('--duration', 7 + Math.random() * 13 + 's');
  dot.style.setProperty('--size', 1 + Math.random() * 2.2 + 'px');
  dot.style.setProperty('--delay', Math.random() * -20 + 's');
  motes.append(dot);
}
const choices = [...document.querySelectorAll('[data-order]')];
const figure = document.querySelector('.figure img');
const land = document.querySelector('.land');
let selection = 0;
function choose(button) {
  const id = button.dataset.order;
  const [name, race, power] = champions[id];
  const order = button.title;
  for (const choice of choices) choice.setAttribute('aria-pressed', choice === button);
  document.querySelector('.lineage').textContent = order + ' · ' + race;
  document.querySelector('.identity h3').textContent = name;
  document.querySelector('.power').textContent = power;
  const request = ++selection;
  const portrait = new Image();
  portrait.onload = () => {
    if (request !== selection) return;
    figure.src = portrait.src;
    figure.alt = name + ', the ' + order;
    land.style.backgroundImage = 'url("assets/orders/' + id + '-land.webp")';
    if (!reduced.matches && figure.animate) figure.animate([{opacity:.25, transform:'translateY(10px)'},{opacity:1, transform:'none'}], {duration:350, easing:'ease-out'});
  };
  portrait.src = 'assets/orders/' + id + '.webp';
}
choices.forEach((button, index) => {
  button.addEventListener('click', () => choose(button));
  button.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const next = choices[(index + (event.key === 'ArrowLeft' ? -1 : 1) + choices.length) % choices.length];
    next.focus();
    next.click();
  });
});

const screenDialog = document.querySelector('#screen');
const video = screenDialog.querySelector('video');
const reader = document.querySelector('#reader');
const links = [...document.querySelectorAll('.card')];
let current = 0;
function readCard(index) {
  current = (index + cards.length) % cards.length;
  const [kind, stats, effect, story] = cards[current];
  reader.querySelector('img').src = links[current].href;
  reader.querySelector('.eyebrow').textContent = kind;
  reader.querySelector('h3').textContent = links[current].textContent;
  reader.querySelector('.numbers').textContent = stats;
  reader.querySelector('.effect').textContent = effect;
  reader.querySelector('blockquote').textContent = story;
  reader.querySelector('.paging span').textContent = (current + 1) + ' / ' + cards.length;
}
function launch(link, dialog, open) {
  if (!dialog.showModal) return;
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    open();
  });
}
links.forEach((link, index) => launch(link, reader, () => readCard(index)));
reader.querySelectorAll('.paging button').forEach((button, i) => {
  button.addEventListener('click', () => readCard(current + (i ? 1 : -1)));
});
reader.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') readCard(current + 1);
  if (event.key === 'ArrowLeft') readCard(current - 1);
});
for (const link of document.querySelectorAll('[data-watch]')) {
  launch(link, screenDialog, () => {
    video.src = link.href;
    video.play().catch(() => { /* The native controls remain available. */ });
  });
}
screenDialog.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
});
for (const dialog of [reader, screenDialog]) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}
