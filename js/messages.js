// Demo chat: messages are saved in this browser and are not delivered to anyone
(function () {
  const box = document.getElementById('chat');
  const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };
  const friends = Store.connections().filter((id) => Object.hasOwn(STUDENTS, id));
  const asked = new URLSearchParams(location.search).get('id');
  let current = friends.includes(asked) ? asked : friends[0];

  box.className = 'chat';
  const list = make('nav', 'box');
  const panel = make('section', 'box');
  const title = make('h2');
  const log = make('div', 'log');
  const form = make('form', 'row');
  const input = make('input', 'entry');
  input.setAttribute('aria-label', 'Message'); input.placeholder = 'Write a message'; input.maxLength = 500;
  const send = make('button', 'action', 'Send');
  form.append(input, send);
  panel.append(title, log, form, make('p', 'note', 'Demo: messages stay on this device.'));
  box.append(list, panel);

  const history = () => Store.get('chat-' + current, current === 'amira' ? [{ me: false, text: 'Hi! When would you like our first session?' }] : []);

  function render() {
    list.replaceChildren(make('h2', '', 'Messages'), ...friends.map((id) => {
      const b = make('button', id === current ? 'friend on' : 'friend', STUDENTS[id].name);
      b.type = 'button';
      b.addEventListener('click', () => { current = id; render(); });
      return b;
    }));
    title.textContent = STUDENTS[current].name;
    const link = make('a', 'note', 'View profile'); link.href = 'student.html?id=' + current; title.append(' ', link);
    log.replaceChildren(...history().map((m) => make('div', m.me ? 'bubble mine' : 'bubble', m.text)));
    log.scrollTop = log.scrollHeight;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    Store.set('chat-' + current, history().concat({ me: true, text }));
    input.value = '';
    render();
  });
  if (current) render();
  else box.replaceChildren(make('p', 'note', 'No connections yet. Accept a request to start chatting.'));
})();
