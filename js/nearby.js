// Nearby students: radius filter and visibility (sample distances)
(function () {
  const all = [['priya','Priya Sharma',1,'Python','58%','40%'],['mateo','Mateo García',3,'React','28%','55%'],['amira','Amira Hassan',4,'Public Speaking','62%','76%'],['lucas','Lucas Müller',8,'Excel','20%','20%'],['sofia','Sofia Rossi',9,'UI/UX Design','82%','30%'],['kenji','Kenji Tanaka',18,'Web Development','88%','82%']];
  const files = { priya: 'blessing', mateo: 'chinedu', kenji: 'tunde', amira: 'maryam', lucas: 'daniel', sofia: 'esther' };
  const sent = {};
  let radius = 5;
  let visible = Store.get('settings', {}).visible !== false;
  const copy = (id) => document.getElementById(id).content.cloneNode(true);

  function render() {
    const people = all.filter((p) => p[2] <= radius).map(([k, name, km, skill, x, y]) =>
      ({ k, name, km, skill, x, y, img: '../assets/images/' + files[k] + '.svg' }));

    function build(templateId, person) {
      const node = copy(templateId);
      node.querySelectorAll('[data-f]').forEach((el) => { el.textContent = person[el.dataset.f]; });
      node.querySelectorAll('[data-src]').forEach((el) => { el.src = person[el.dataset.src]; });
      node.querySelectorAll('[data-alt]').forEach((el) => { el.alt = person[el.dataset.alt]; });
      return node;
    }
    document.getElementById('people-map').replaceChildren(...people.map((p) => {
      const node = build('tpl-people-map', p);
      const dot = node.querySelector('[data-x]');
      dot.style.left = p.x;
      dot.style.top = p.y;
      return node;
    }));
    document.getElementById('people').replaceChildren(...people.map((p) => {
      const node = build('tpl-people', p);
      const link = document.createElement('a');
      link.href = 'student.html?id=' + p.k;
      link.textContent = p.name;
      node.querySelector('[data-f="name"]').replaceChildren(link);
      const b = node.querySelector('button');
      b.textContent = sent[p.k] ? 'Request sent' : 'Connect';
      b.addEventListener('click', () => { sent[p.k] = true; b.textContent = 'Request sent'; });
      return node;
    }));
    document.getElementById('radii').replaceChildren(...[2, 5, 10, 25].map((n) => {
      const b = copy('tpl-radii').querySelector('button');
      b.textContent = n + ' km';
      b.style.background = n === radius ? '#6d14e8' : 'transparent';
      b.style.color = n === radius ? '#ffffff' : 'var(--text)';
      b.addEventListener('click', () => { radius = n; render(); });
      return b;
    }));
    document.getElementById('count').textContent = people.length + (people.length === 1 ? ' student' : ' students') + ' within ' + radius + ' km';
  }
  document.querySelector('[data-visibility]').addEventListener('click', (e) => {
    visible = !visible;
    Store.set('settings', Object.assign(Store.get('settings', {}), { visible }));
    e.target.textContent = visible ? 'You are visible nearby' : 'You are hidden nearby';
  });
  if (!visible) document.querySelector('[data-visibility]').textContent = 'You are hidden nearby';
  render();
})();
