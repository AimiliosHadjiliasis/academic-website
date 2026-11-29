// ===== RESPONSIVE MENU =====
// Native anchor links remain usable even without JavaScript.
const menu = document.querySelector('.menu');
const nav = document.getElementById('navigation');
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}
menu.addEventListener('click', () => {
  if (menu.getAttribute('aria-expanded') === 'true') closeMenu();
  else { menu.setAttribute('aria-expanded', 'true'); nav.classList.add('open'); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); }
});

// ===== ACTIVE SECTION =====
// Each homepage section has its own link. Biography links navigate back home.
const sections = [...document.querySelectorAll('main > section[id]')];
const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
let selectedTarget = null;
function highlight(id) {
  sectionLinks.forEach(link => {
    if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function selectHash(hash) {
  const target = sections.find(section => '#' + section.id === hash);
  if (!target) return false;
  // Keep the clicked tab selected even if the section is too short to reach
  // the top of the viewport, or smooth scrolling passes other sections.
  selectedTarget = target.id;
  highlight(target.id);
  return true;
}
nav.addEventListener('click', e => {
  const link = e.target.closest('a');
  if (!link) return;
  closeMenu();
  if (sectionLinks.includes(link)) selectHash(link.getAttribute('href'));
});
function updateActive() {
  if (!sections.length || !sectionLinks.length || selectedTarget) return;
  const headerBottom = document.querySelector('.header').getBoundingClientRect().bottom;
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= headerBottom + 32) current = section;
  }
  // At the bottom of the document, the final section may never reach the header.
  const page = document.scrollingElement;
  if (page.scrollHeight > page.clientHeight && page.scrollTop + page.clientHeight >= page.scrollHeight - 3) {
    current = sections[sections.length - 1];
  }
  highlight(current.id);
}
// Manual scrolling returns control to the scroll-based section indicator.
function releaseSelection() { selectedTarget = null; }
window.addEventListener('wheel', releaseSelection, {passive:true});
window.addEventListener('touchmove', releaseSelection, {passive:true});
window.addEventListener('pointerdown', e => {
  if (e.clientX >= document.documentElement.clientWidth || e.button === 1) releaseSelection();
});
window.addEventListener('keydown', e => {
  if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key) && !e.target.closest('button,a,input,textarea,select')) releaseSelection();
});
window.addEventListener('scroll', updateActive, {passive:true});
window.addEventListener('resize', updateActive);
window.addEventListener('hashchange', () => { if (!selectHash(location.hash)) { releaseSelection(); updateActive(); } });
// Support direct links to sections, including when arriving from Biography.
if (!selectHash(location.hash)) updateActive();
