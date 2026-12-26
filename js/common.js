// Light/dark theme and simple demo buttons, used on every page
(function () {
  const app = document.querySelector('.app');
  const toggles = document.querySelectorAll('[data-theme-toggle]');
  function setTheme(light) {
    app.classList.toggle('light', light);
    toggles.forEach((b) => { b.textContent = light ? 'Dark theme' : 'Light theme'; });
    try { localStorage.setItem('skilllink-theme', light ? 'light' : 'dark'); } catch (e) {}
  }
  let saved = false;
  try { saved = localStorage.getItem('skilllink-theme') === 'light'; } catch (e) {}
  setTheme(saved);
  toggles.forEach((b) => b.addEventListener('click', () => setTheme(!app.classList.contains('light'))));

  const done = { Accept: 'Accepted', Reject: 'Rejected', Connect: 'Request sent' };
  document.querySelectorAll('.app button').forEach((b) => {
    const next = done[b.textContent.trim()];
    const label = b.textContent.trim();
    // find which student this button belongs to
    let card = b.parentElement;
    let id;
    while (card && card !== app && !id) {
      id = Object.keys(STUDENTS).find((k) => card.textContent.includes(STUDENTS[k].name));
      card = card.parentElement;
    }
    if (label === 'View Profile' && id) b.addEventListener('click', () => { location.href = 'student.html?id=' + id; });
    if (next) b.addEventListener('click', () => { if (label === 'Accept' && id) Store.connect(id); b.textContent = next; b.disabled = true; });
  });
})();

// Count badge for connection requests still waiting
function updateBadges() {
  const answered = Store.connections().concat(Store.get('declined', []));
  const waiting = ['priya', 'mateo', 'sofia'].filter((id) => !answered.includes(id)).length;
  document.querySelectorAll('[data-badge="connections"]').forEach((el) => { el.textContent = waiting; el.hidden = waiting === 0; });
}
updateBadges();
document.addEventListener('click', () => setTimeout(updateBadges, 0));

// Your name in the sidebar, and closing the phone menu
document.querySelectorAll('[data-my-name]').forEach((el) => { el.textContent = Account.profile().name; });
(function () {
  const more = document.querySelector('.more');
  if (!more) return;
  document.addEventListener('click', (e) => { if (!more.contains(e.target)) more.open = false; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') more.open = false; });
})();
