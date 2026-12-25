// Another student's profile: student.html?id=priya
(function () {
  const params = new URLSearchParams(location.search);
  const id = Object.hasOwn(STUDENTS, params.get('id')) ? params.get('id') : 'priya';
  const s = STUDENTS[id];
  const box = document.getElementById('student');
  const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };
  const chips = (title, list) => { const card = make('section', 'box'); const row = make('div', 'row'); list.forEach((x) => row.append(make('span', 'tag', x))); card.append(make('h2', '', title), row); return card; };

  document.title = s.name;
  const head = make('section', 'box center');
  const img = make('img', 'photo'); img.src = '../assets/images/' + s.img + '.svg'; img.alt = s.name;
  const actions = make('div', 'row');
  if (Store.connections().includes(id)) {
    const a = make('a', 'action', 'Message'); a.href = 'messages.html?id=' + id; actions.append(a);
  } else {
    const sent = Store.get('requests', []);
    const b = make('button', 'action', sent.includes(id) ? 'Request sent' : 'Send request');
    b.type = 'button';
    b.disabled = sent.includes(id);
    b.addEventListener('click', () => { Store.set('requests', sent.concat(id)); b.textContent = 'Request sent'; b.disabled = true; });
    actions.append(b, make('p', 'note', 'You can message each other once you are connected.'));
  }
  head.append(img, make('h1', '', s.name), make('div', 'note', s.city), actions);
  const about = make('section', 'box'); about.append(make('h2', '', 'About'), make('p', '', s.about));
  box.className = 'column';
  const back = make('button', 'back', '← Back');
  back.type = 'button';
  back.addEventListener('click', () => { if (history.length > 1) history.back(); else location.href = 'discover.html'; });
  box.append(back, head, about, chips('Can teach', s.teaches), chips('Wants to learn', s.wants));
})();
