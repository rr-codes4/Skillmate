// Edit profile: only the details people may want to update
(function () {
  const keys = ['name', 'university', 'course', 'country', 'city', 'about'];
  const $ = (id) => document.getElementById(id);
  const p = Account.profile();
  const blank = { university: 'Your university', course: 'Your course', city: 'City', country: 'Country' };
  keys.forEach((k) => { $(k).value = p[k] === blank[k] ? '' : p[k]; });
  Country.attach($('country'));
  $('edit').addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    keys.filter((k) => k !== 'about').forEach((k) => {
      let message = $(k).value.trim() ? '' : 'Please fill in this field.';
      if (!message && k === 'country' && !Country.find($(k).value)) message = 'Choose a country from the list.';
      $(k + '-err').textContent = message;
      if (message && !first) first = $(k);
    });
    if (first) { first.focus(); return; }
    const changes = {};
    keys.forEach((k) => { changes[k] = $(k).value.trim(); });
    changes.country = Country.find(changes.country).name;
    Account.save(changes);
    const stored = Account.profile();
    if (keys.some((k) => stored[k] !== changes[k])) { $('save-status').textContent = 'This browser blocked saving. Check your privacy settings.'; return; }
    location.href = 'profile.html?saved=1';
  });
})();
