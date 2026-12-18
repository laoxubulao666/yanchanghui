const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const menu = one('.menu');
const header = one('.site-header');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
}

menu.hidden = false;
menu.addEventListener('click', event => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  toggleMenu(open);
  if (open && event.detail === 0) one('#navigation a').focus();
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('focusin', (event) => {
  if (!header.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

const links = all('#navigation a');
const sections = links.map(link => one(link.hash));
function trackSection() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  let index = sections.length - 1;
  while (!atEnd && index >= 0 && sections[index].getBoundingClientRect().top > innerHeight * .35) {
    index--;
  }
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', trackSection, { passive: true });
window.addEventListener('resize', trackSection);
trackSection();

for (const group of all('[data-tabs]')) {
  const list = one('[data-switch]', group);
  const tabs = all('button', list);
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  function select(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(index === i));
      tab.tabIndex = index === i ? 0 : -1;
      panels[i].hidden = index !== i;
    });
  }
  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (event) => {
      const next = {
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        Home: 0, End: tabs.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
  select(0);
  list.hidden = false;
}

const arrows = one('.rail-controls');
const rail = () => one('.rail:not([hidden])');
function updateArrows() {
  const current = rail();
  const end = current.scrollWidth - current.clientWidth;
  one('.prev', arrows).disabled = current.scrollLeft < 1;
  one('.next', arrows).disabled = current.scrollLeft >= end - 1;
  arrows.hidden = end < 1;
}
function moveRail(direction) {
  const current = rail();
  const [first, second] = current.children;
  const step = second.offsetLeft - first.offsetLeft;
  current.scrollBy({
    left: direction * step * Math.max(1, Math.floor(current.clientWidth / step)),
    behavior: reducedMotion.matches ? 'instant' : 'smooth'
  });
}
one('.prev', arrows).addEventListener('click', () => moveRail(-1));
one('.next', arrows).addEventListener('click', () => moveRail(1));
const railObserver = new ResizeObserver(updateArrows);
for (const row of all('.rail')) {
  railObserver.observe(row);
  row.addEventListener('scroll', updateArrows, { passive: true });
}
updateArrows();

// The zoom viewer and the inline previews share the same ordered examples.
const sets = {};
for (const picker of all('[data-options]')) {
  const link = document.getElementById(picker.dataset.options);
  const image = one('img', link);
  const options = all('button', picker);
  const suffix = link.dataset.gallery === 'views' ? '模拟视角' : '纪念票';
  const slides = options.map(button => ({
    url: './assets/' + button.dataset.image + '.webp',
    title: button.textContent + suffix
  }));
  sets[link.dataset.gallery] = slides;
  options.forEach((button, i) => {
    button.addEventListener('click', () => {
      options.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      const {url, title} = slides[i];
      image.src = url;
      image.alt = title;
      link.href = url;
      link.setAttribute('aria-label', '放大查看' + title);
      if (!reducedMotion.matches) {
        image.animate([{opacity: .5}, {opacity: 1}], {duration: 230});
      }
    });
  });
  picker.hidden = false;
}

const dialog = one('#gallery');
const enlarged = one('.enlarged', dialog);
sets.app = [
  ['today', '现场 · 最近查看'], ['show-list', '现场 · 演出列表'],
  ['event-map', '二维座位图'], ['seat-finder', '按票面找座位'],
  ['seat-view', '看台 3D 模拟视角'], ['venue-transport', '往返交通'],
  ['ticket-1', '我的票根 · 分享预览']
].map(([name, title]) => ({url: './assets/' + name + '.webp', title}));
let slides;
let currentIndex;
function showSlide(index) {
  currentIndex = (index + slides.length) % slides.length;
  const {url, title, note} = slides[currentIndex];
  enlarged.src = url;
  enlarged.alt = title;
  one('h3', dialog).textContent = title;
  one('.note', dialog).textContent =
    (note ? note + ' · ' : '') + (currentIndex + 1) + ' / ' + slides.length;
}

if (typeof dialog.showModal === 'function') {
  for (const link of all('[data-gallery]')) {
    if (link.matches('.screen, .ticket-print')) {
      link.insertAdjacentHTML('beforeend', '<span class="round" aria-hidden="true"><svg><use href="#expand"/></svg></span>');
    }
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const name = link.dataset.gallery;
      slides = sets[name] || all('a', link.parentElement).map(card => ({
        url: card.getAttribute('href'), title: one('strong', card).textContent,
        note: card.dataset.info || one('span', card).textContent + ' · 场馆示意'
      }));
      showSlide(slides.findIndex(slide => slide.url === link.getAttribute('href')));
      dialog.showModal();
    });
  }
  one('.close', dialog).addEventListener('click', () => dialog.close());
  one('.prev', dialog).addEventListener('click', () => showSlide(currentIndex - 1));
  one('.next', dialog).addEventListener('click', () => showSlide(currentIndex + 1));
  dialog.addEventListener('click', event => {
    if (event.target.matches('.viewer')) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showSlide(currentIndex - 1);
    if (event.key === 'ArrowRight') showSlide(currentIndex + 1);
  });
  let start;
  enlarged.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  enlarged.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY))) {
      showSlide(currentIndex - Math.sign(dx));
    }
    start = null;
  }, {passive: true});
}
