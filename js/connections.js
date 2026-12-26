// Connection requests: tabs, accept, decline, cancel (sample data)
(function () {
  const data = [
['priya','Priya Sharma','Mumbai, India','2 hours ago',92,'Python','Data Analysis','Hi! I can help with Python if you can walk me through dashboards.','received'],
['mateo','Mateo García','Mexico City, Mexico','Yesterday',84,'React','Excel','I am building a budget tracker and need help with spreadsheet logic.','received'],
['sofia','Sofia Rossi','Milan, Italy','2 days ago',78,'UI/UX Design','Python','Want to swap one design lesson for one Python lesson a week?','received'],
['kenji','Kenji Tanaka','Osaka, Japan','3 days ago',74,'Web Development','Data Analysis','You sent: Could we practise together on weekends?','sent'],
['amira','Amira Hassan','Cairo, Egypt','Connected last week',88,'Public Speaking','Excel','Next step: agree on a time for your first session.','connected']];
  const items = data.map(([k, name, city, when, match, teaches, wants, note, kind]) =>
    ({ k, name, city, when, match, teaches, wants, note, kind, img: '../assets/images/' + ({ priya: 'blessing', mateo: 'chinedu', kenji: 'tunde', amira: 'maryam', lucas: 'daniel', sofia: 'esther' })[k] + '.svg' }));
  items.forEach((i) => { if (Store.connections().includes(i.k)) i.kind = 'connected'; });
  items.forEach((i) => { if (Store.get('declined', []).includes(i.k)) i.kind = 'gone'; });
  let tab = 'received';
  const copy = (id) => document.getElementById(id).content.cloneNode(true);

  function fill(node, item) {
    node.querySelectorAll('[data-f]').forEach((el) => { el.textContent = item[el.dataset.f]; });
    node.querySelectorAll('[data-src]').forEach((el) => { el.src = item[el.dataset.src]; });
    node.querySelectorAll('[data-alt]').forEach((el) => { el.alt = item[el.dataset.alt]; });
  }
  function button(label, main, run) {
    const node = copy('tpl-action');
    const b = node.querySelector('button');
    b.textContent = label;
    b.style.background = main ? '#6d14e8' : 'transparent';
    b.style.color = main ? '#ffffff' : 'var(--text)';
    b.addEventListener('click', () => run(b));
    return node;
  }
  const move = (item, kind) => () => { item.kind = kind; if (kind === 'connected') Store.connect(item.k); else Store.set('declined', Store.get('declined', []).concat(item.k)); render(); };

  function render() {
    const names = { received: 'Received', sent: 'Sent', connected: 'Connected' };
    const tabs = document.getElementById('tabs');
    tabs.replaceChildren(...Object.keys(names).map((id) => {
      const node = copy('tpl-tabs');
      const b = node.querySelector('button');
      b.textContent = names[id] + ' (' + items.filter((i) => i.kind === id).length + ')';
      b.style.background = id === tab ? '#6d14e8' : 'transparent';
      b.style.color = id === tab ? '#ffffff' : 'var(--text)';
      b.addEventListener('click', () => { tab = id; render(); });
      return b;
    }));
    const shown = items.filter((i) => i.kind === tab);
    document.getElementById('empty').hidden = shown.length > 0;
    const rows = document.getElementById('rows');
    rows.replaceChildren();
    shown.forEach((item) => {
      const node = copy('tpl-rows');
      fill(node, item);
      const link = document.createElement('a');
      link.href = 'student.html?id=' + item.k;
      link.textContent = item.name;
      node.querySelector('[data-f="name"]').replaceChildren(link);
      const actions = node.querySelector('[data-actions]');
      if (item.kind === 'received') actions.append(button('Accept', true, move(item, 'connected')), button('Decline', false, move(item, 'gone')));
      else if (item.kind === 'sent') actions.append(button('Cancel request', false, move(item, 'gone')));
      else actions.append(button('Message', true, () => { location.href = 'messages.html?id=' + item.k; }));
      rows.append(node);
    });
  }
  render();
})();
