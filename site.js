const champions = {
  dawnseeker: ['Senn', 'Avian', 'Wear down a rival’s weapon. If it survives, seal it away for their next turn.'],
  rootbinder: ['Oren Rusk', 'Elf', 'Give an ally room to grow, or put that strength into your next strike.'],
  cindersmith: ['Brida Rusk', 'Dwarf', 'Spend a point of durability to overheat your weapon. Swing a second time this turn with two extra strength.'],
  abysscaller: ['Ossan', 'Merfolk', 'Pay two health to draw three cards from the deep. Keep at least one health for yourself.'],
  starseer: ['Lisbet Vale', 'Human', 'Study the top two cards of your deck. Keep one on top and send the other to the bottom.']
};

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

const trailer = document.querySelector('#trailer');
const video = document.querySelector('#screen video');
for (const link of document.querySelectorAll('[data-watch]')) {
  const dialog = document.getElementById(link.dataset.watch);
  if (!dialog?.showModal) continue;
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (dialog === trailer) {
      const player = document.createElement('iframe');
      player.title = 'Aftersouls — Coming in 2027';
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      const id = new URL(link.href).searchParams.get('v');
      player.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1';
      trailer.prepend(player);
      trailer.showModal();
      return;
    }
    dialog.showModal();
    video.src = link.href;
    video.play().catch(() => { /* The native controls remain available. */ });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}
trailer.addEventListener('close', () => trailer.querySelector('iframe')?.remove());
trailer.querySelector('a').addEventListener('click', () => trailer.close());
document.querySelector('#screen').addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
});
