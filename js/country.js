// Searchable country dropdown with flags (flag images come from flagcdn.com)
const Country = (function () {
  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  const list = 'AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(' ')
    .map((code) => ({ code, name: names.of(code) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const find = (text) => list.find((c) => plain(c.name) === plain(text.trim()));
  const flag = (code) => { const img = document.createElement('img'); img.src = 'https://flagcdn.com/w40/' + code.toLowerCase() + '.png'; img.alt = ''; img.className = 'flag'; img.onerror = () => { img.style.visibility = 'hidden'; }; return img; };

  function attach(input) {
    const wrap = document.createElement('div');
    wrap.className = 'combo';
    const box = document.createElement('ul');
    box.id = input.id + '-list';
    box.setAttribute('role', 'listbox');
    box.hidden = true;
    const picked = flag('NG');
    picked.classList.add('picked');
    input.before(wrap);
    wrap.append(picked, input, box);
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-controls', box.id);
    input.setAttribute('autocomplete', 'off');
    input.placeholder = 'Search countries';
    let matches = [];
    let at = 0;
    const mark = () => {
      const c = find(input.value);
      picked.hidden = !c;
      if (c) { picked.style.visibility = ''; picked.src = flag(c.code).src; }
      wrap.classList.toggle('has-flag', !!c);
    };
    const close = () => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); };
    const choose = (c) => { input.value = c.name; mark(); close(); input.dispatchEvent(new Event('change', { bubbles: true })); };
    function open() {
      const q = find(input.value) ? '' : plain(input.value.trim());
      matches = list.filter((c) => plain(c.name).includes(q));
      at = Math.min(at, Math.max(matches.length - 1, 0));
      box.replaceChildren(...matches.map((c, i) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(i === at));
        li.append(flag(c.code), document.createTextNode(c.name));
        li.addEventListener('mousedown', (e) => { e.preventDefault(); choose(c); });
        return li;
      }));
      if (!matches.length) box.textContent = 'No country found';
      box.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }
    input.addEventListener('focus', open);
    input.addEventListener('click', open);
    input.addEventListener('input', () => { at = 0; mark(); open(); });
    input.addEventListener('blur', () => { const c = find(input.value); if (c) input.value = c.name; mark(); close(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (box.hidden) return open();
        at = Math.max(0, Math.min(matches.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)));
        open();
        if (box.children[at]) box.children[at].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && !box.hidden && matches[at]) { e.preventDefault(); choose(matches[at]); }
      else if (e.key === 'Escape') close();
    });
    mark();
    return { refresh: mark };
  }
  return { attach, find };
})();
