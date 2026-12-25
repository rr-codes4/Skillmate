// Home page: connection requests and "Your skills" editor
(function () {
  const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };
  const button = (text, cls, run) => { const b = make('button', cls, text); b.type = 'button'; b.addEventListener('click', run); return b; };
  const match = { priya: 92, mateo: 84, sofia: 78 };

  const box = document.getElementById('home-requests');
  function requests() {
    const answered = Store.connections().concat(Store.get('declined', []));
    const waiting = Object.keys(match).filter((id) => !answered.includes(id));
    const head = make('div', 'panel-head');
    const all = make('a', '', 'See all'); all.href = 'connections.html';
    head.append(make('h2', '', 'Requests (' + waiting.length + ')'), all);
    box.replaceChildren(head);
    if (!waiting.length) box.append(make('p', 'soft', 'You are all caught up.'));
    waiting.forEach((id) => {
      const s = STUDENTS[id];
      const card = make('article', 'request');
      const who = make('div', 'who');
      const img = make('img'); img.src = '../assets/images/' + s.img + '.svg'; img.alt = '';
      const text = make('div');
      const name = make('a', 'name', s.name); name.href = 'student.html?id=' + id;
      text.append(name, make('div', 'soft', s.city));
      who.append(img, text, make('span', 'match', match[id] + '%'));
      const swap = make('p', 'swap', 'Teaches ' + s.teaches[0] + ' · Wants ' + s.wants[0]);
      const actions = make('div', 'two');
      actions.append(
        button('Accept', 'yes', () => { Store.connect(id); requests(); }),
        button('Decline', 'no', () => { Store.set('declined', Store.get('declined', []).concat(id)); requests(); }));
      card.append(who, swap, actions);
      box.append(card);
    });
  }

  const skillsBox = document.getElementById('home-skills');
  const count = Array.from(document.querySelectorAll('.text-15')).find((el) => el.textContent === 'Skills Offered');
  function skills(editing, draft) {
    const data = draft || Account.skills();
    if (count) count.previousElementSibling.textContent = Account.skills().offer.length;
    const head = make('div', 'panel-head');
    head.append(make('h2', '', 'Your skills'));
    if (!editing) head.append(button('Edit', 'no small', () => skills(true, Account.skills())));
    skillsBox.replaceChildren(head);
    [['offer', 'I can teach'], ['learn', 'I want to learn']].forEach(([key, title]) => {
      const row = make('div', 'skill-row');
      data[key].forEach((name, i) => {
        if (!editing) return row.append(make('span', 'skill', name));
        const chip = button(name + ' ×', 'skill', () => { data[key].splice(i, 1); skills(true, data); });
        chip.setAttribute('aria-label', 'Remove ' + name);
        row.append(chip);
      });
      skillsBox.append(make('strong', '', title), row);
      if (!editing) return;
      const form = make('form', 'add');
      const input = make('input'); input.placeholder = 'Add a skill'; input.maxLength = 30; input.setAttribute('aria-label', 'Add to ' + title);
      form.append(input, make('button', 'no small', 'Add'));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const value = input.value.trim();
        if (value && !data[key].includes(value)) data[key].push(value);
        skills(true, data);
      });
      skillsBox.append(form);
    });
    if (editing) {
      const actions = make('div', 'two');
      actions.append(button('Save', 'yes', () => { Account.saveSkills(data); skills(false); }), button('Cancel', 'no', () => skills(false)));
      skillsBox.append(actions);
    }
  }
  requests();
  skills(false);
})();
