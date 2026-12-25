// Change password (front-end demo: a real app must check and save this on a server)
(function () {
  const $ = (id) => document.getElementById(id);
  const form = $('password');
  const tests = () => {
    const next = $('new').value;
    return { long: next.length >= 8, letter: /[A-Za-z]/.test(next), number: /[0-9]/.test(next), match: !!next && next === $('again').value };
  };
  document.querySelectorAll('[data-eye]').forEach((b) => b.addEventListener('click', () => {
    const input = $(b.dataset.eye);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    b.setAttribute('aria-pressed', String(show));
    b.setAttribute('aria-label', b.getAttribute('aria-label').replace(show ? 'Show' : 'Hide', show ? 'Hide' : 'Show'));
  }));
  // tick each requirement while typing
  form.addEventListener('input', (e) => {
    $(e.target.id + '-err').textContent = '';
    Object.entries(tests()).forEach(([k, ok]) => $('r-' + k).classList.toggle('met', ok));
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = tests();
    const errors = {
      current: $('current').value ? '' : 'Enter your current password.',
      new: t.long && t.letter && t.number ? '' : 'Use at least 8 characters, with a letter and a number.',
      again: t.match ? '' : 'The new passwords don’t match.'
    };
    let first = null;
    Object.keys(errors).forEach((k) => { $(k + '-err').textContent = errors[k]; if (errors[k] && !first) first = $(k); });
    if (first) { first.focus(); return; }
    form.reset();
    form.hidden = true;
    $('done').hidden = false;
  });
})();
