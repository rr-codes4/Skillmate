// Fill the profile page with your saved details and skills
(function () {
  const p = Account.profile();
  const skills = Account.skills();
  const name = document.querySelector('main h1');
  name.textContent = p.name;
  name.nextElementSibling.textContent = p.course;
  name.nextElementSibling.nextElementSibling.textContent = p.university + ' · ' + Account.place();
  const section = (title) => Array.from(document.querySelectorAll('main section')).find((s) => s.querySelector('h2') && s.querySelector('h2').textContent === title);
  section('About me').lastElementChild.textContent = p.about;
  [['Skills I offer', skills.offer], ['I want to learn', skills.learn]].forEach(([title, list]) => {
    const box = section(title);
    const row = document.createElement('div');
    row.className = 'skill-row';
    list.forEach((x) => { const chip = document.createElement('span'); chip.className = 'skill'; chip.textContent = x; row.append(chip); });
    box.replaceChildren(box.querySelector('h2'), row);
  });
  const when = Account.availability();
  const rows = section('Availability and language').querySelectorAll('strong');
  const offset = -new Date().getTimezoneOffset() / 60;
  rows[0].textContent = 'GMT' + (offset >= 0 ? '+' : '') + offset;
  rows[1].textContent = when.free.join(', ');
  rows[2].textContent = when.meet.join(', ');
  rows[3].textContent = when.languages;
  if (new URLSearchParams(location.search).has('saved')) {
    const note = document.createElement('p');
    note.className = 'success';
    note.setAttribute('role', 'status');
    note.textContent = 'Your profile changes were saved.';
    document.querySelector('main').prepend(note);
  }
  const counts = document.querySelectorAll('.text-29');
  counts[1].textContent = skills.offer.length;
  counts[2].textContent = skills.learn.length;
})();
