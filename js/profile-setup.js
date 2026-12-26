// Profile setup: four steps. Only the photo is optional.
(function () {
  const sections = document.querySelectorAll('[data-step]');
  const marks = document.querySelectorAll('.stepper li');
  const titles = ['Photo', 'About you', 'Skills', 'Availability'];
  const $ = (id) => document.getElementById(id);
  let step = 0;
  let hasPhoto = false;

  function show() {
    sections.forEach((s, i) => { s.hidden = i !== step; });
    marks.forEach((m, i) => {
      m.className = i < step ? 'done' : i === step ? 'now' : '';
      m.querySelector('b').textContent = i < step ? '✓' : i + 1;
      if (i === step) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current');
    });
    $('progress').textContent = 'Step ' + (step + 1) + ' of 4: ' + titles[step];
    window.scrollTo(0, 0);
  }
  const go = (n) => { step = n; show(); };
  const list = (id) => $(id).value.split(',').map((x) => x.trim()).filter(Boolean);
  const ticked = (name) => Array.from(document.querySelectorAll('input[name="' + name + '"]:checked')).map((x) => x.value);

  // returns true when every essential field on this step is filled in
  function valid() {
    let first = null;
    const set = (id, message, field) => { $(id + '-err').textContent = message; if (message && !first) first = field; };
    sections[step].querySelectorAll('input[required]').forEach((input) => {
      let message = input.value.trim() ? '' : 'Please fill in this field.';
      if (!message && input.id === 'country' && !Country.find(input.value)) message = 'Choose a country from the list.';
      if (!message && (input.id === 'offer' || input.id === 'learn') && !list(input.id).length) message = 'Add at least one skill.';
      set(input.id, message, input);
    });
    if (step === 3) ['free', 'meet'].forEach((n) => set(n, ticked(n).length ? '' : 'Choose at least one.', document.querySelector('input[name="' + n + '"]')));
    if (first) first.focus();
    return !first;
  }

  $('setup').addEventListener('submit', (e) => {
    e.preventDefault();
    if (step === 0) return go(1);
    if (!valid()) return;
    if (step < 3) return go(step + 1);
    Account.save({ name: $('name').value.trim(), university: $('university').value.trim(), course: $('course').value.trim(), country: Country.find($('country').value).name, city: $('city').value.trim() });
    Account.saveSkills({ offer: list('offer'), learn: list('learn') });
    Store.set('availability', { free: ticked('free'), meet: ticked('meet'), languages: $('languages').value.trim() || 'Not specified' });
    location.href = 'profile.html';
  });
  document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => go(step - 1)));

  // Photo step: two buttons. After a photo is added they become Change photo and Continue.
  const skip = $('skip');
  const add = $('add');
  const opener = document.createElement('button'); // opens the camera / gallery menu
  const menu = Photo.menu(opener, (ok, message) => {
    $('photo-status').textContent = message;
    if (ok) { hasPhoto = true; add.textContent = 'Continue'; skip.textContent = 'Change photo'; }
  }, false);
  $('add-wrap').append(menu);
  const openMenu = (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; };
  add.addEventListener('click', (e) => { if (hasPhoto) go(1); else openMenu(e); });
  skip.addEventListener('click', (e) => { if (hasPhoto) openMenu(e); else go(1); });

  // clear a field's error as soon as it is edited
  const clear = (e) => { const el = $((e.target.type === 'checkbox' ? e.target.name : e.target.id) + '-err'); if (el) el.textContent = ''; };
  $('setup').addEventListener('input', clear);
  $('setup').addEventListener('change', clear);

  Country.attach($('country'));
  const name = Store.get('profile', {}).name;
  if (name) $('name').value = name;
  show();
})();
