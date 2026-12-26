// Sign up / log in form checks (front end only: no account is created)
(function () {
  const form = document.getElementById('auth');
  const $ = (id) => document.getElementById(id);
  const all = (s) => document.querySelectorAll(s);
  let mode = new URLSearchParams(location.search).get('mode') === 'in' ? 'in' : 'up';
  let tried = false;

  function errors() {
    const up = mode === 'up';
    return {
      eName: up && !$('name').value.trim() ? 'Enter your name.' : '',
      eEmail: /^[^@ ]+@[^@ ]+[.][^@ ]+$/.test($('email').value) ? '' : 'Enter a valid email address.',
      ePass: $('pass').value.length >= 8 ? '' : 'Use at least 8 characters.',
      eConfirm: up && $('confirm').value !== $('pass').value ? 'Passwords do not match.' : '',
      eAgree: up && !$('agree').checked ? 'Please accept the terms to continue.' : ''
    };
  }

  function render() {
    const up = mode === 'up';
    all('[data-only="up"]').forEach((el) => { el.hidden = !up; });
    all('[data-mode]').forEach((b) => {
      const on = b.dataset.mode === mode;
      b.style.background = on ? '#6d14e8' : 'transparent';
      b.style.color = on ? '#ffffff' : 'var(--text)';
    });
    $('heading').textContent = up ? 'Create your account' : 'Welcome back';
    $('sub').textContent = up ? 'It takes about a minute.' : 'Log in to continue learning.';
    form.querySelector('[data-submit]').textContent = up ? 'Create account' : 'Log in';
    const found = errors();
    all('[data-error]').forEach((el) => {
      const message = tried ? found[el.dataset.error] : '';
      el.hidden = !message;
      el.firstElementChild.textContent = message;
    });
    const p = $('pass').value;
    const score = [p.length >= 8, /[A-Z]/.test(p), /[0-9]/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
    document.querySelector('[data-meter]').style.width = score * 25 + '%';
    $('strength').textContent = ['Password strength', 'Weak', 'Fair', 'Good', 'Strong'][score];
  }

  all('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; tried = false; render(); }));
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    tried = true;
    render();
    if (Object.values(errors()).some(Boolean)) return;
    Store.set('session', 'in');
    if (mode === 'up') {
      ['skills', 'availability', 'photo'].forEach((k) => { try { localStorage.removeItem('skilllink-' + k); } catch (err) {} });
      Store.set('profile', { name: $('name').value.trim(), university: 'Your university', course: 'Your course', city: 'City', country: 'Country', about: '' });
    }
    location.href = mode === 'up' ? 'profile-setup.html' : 'home.html';
  });
  document.querySelector('[data-peek]').addEventListener('click', (e) => {
    const show = $('pass').type === 'password';
    ['pass', 'confirm'].forEach((id) => { $(id).type = show ? 'text' : 'password'; });
    e.target.textContent = show ? 'Hide password' : 'Show password';
  });
  document.querySelector('[data-google]').addEventListener('click', (e) => { e.target.textContent = 'Google sign-in is a demo'; });
  render();
})();
