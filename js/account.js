// Your profile, skills and session. Saved in this browser only.
const Account = {
  profile() { return Object.assign({ name: 'Olufiade Michael', course: 'BSc. Information Systems', university: 'Your university', city: 'City', country: 'Country', about: 'I enjoy turning data into simple answers. I can help with analysis and spreadsheets, and I want to get better at designing products people like using.' }, Store.get('profile', {})); },
  save(changes) { Store.set('profile', Object.assign(this.profile(), changes)); },
  skills() { return Store.get('skills', { offer: ['Data Analysis', 'Python', 'Excel'], learn: ['UI/UX Design', 'React', 'Public Speaking'] }); },
  saveSkills(skills) { Store.set('skills', skills); },
  availability() { return Object.assign({ free: ['Weekends', 'Weekday evenings'], meet: ['Online', 'In person'], languages: 'English' }, Store.get('availability', {})); },
  place() { const p = this.profile(); return p.city + ', ' + p.country; },
  logout() {
    if (!confirm('Log out of SkillLink?')) return;
    Store.set('session', 'out');
    location.replace('signup.html?mode=in');
  }
};
(function () {
  const inApp = !!document.querySelector('.sidebar');
  const loggedOut = () => Store.get('session', '') === 'out';
  const leave = () => location.replace('signup.html?mode=in');
  if (inApp && loggedOut()) { leave(); return; }
  // also covers the browser's Back button after logging out
  window.addEventListener('pageshow', () => { if (inApp && loggedOut()) leave(); });
  document.querySelectorAll('[data-logout]').forEach((b) => b.addEventListener('click', () => Account.logout()));
  const p = Account.profile();
  document.querySelectorAll('main h2').forEach((el) => { if (el.textContent.includes('Olufiade Michael')) el.textContent = el.textContent.replace('Olufiade Michael', p.name); });
  document.querySelectorAll('main .chip-1').forEach((el) => { if (el.textContent === 'BSc. Information Systems') el.textContent = p.course; });
})();
