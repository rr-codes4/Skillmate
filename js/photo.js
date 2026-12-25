// Profile picture: take one or choose one. Saved in this browser only.
const Photo = (function () {
  const KEY = 'skilllink-photo';
  const mine = Array.from(document.querySelectorAll('img[src$="images/me.svg"]'));
  const original = mine.length ? mine[0].getAttribute('src') : '';
  const show = (src) => mine.forEach((img) => { img.src = src; img.style.objectFit = 'cover'; });
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved) show(saved);

  const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };

  // Crop to a square and shrink, so it fits in browser storage
  function use(file, done) {
    const url = URL.createObjectURL(file);
    const picture = new Image();
    picture.onload = () => {
      const side = Math.min(picture.width, picture.height);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 320;
      canvas.getContext('2d').drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, 320, 320);
      const data = canvas.toDataURL('image/jpeg', 0.85);
      URL.revokeObjectURL(url);
      show(data);
      try { localStorage.setItem(KEY, data); done(true, 'Photo saved.'); }
      catch (e) { done(true, 'Photo added, but this browser could not save it.'); }
    };
    picture.onerror = () => { URL.revokeObjectURL(url); done(false, 'That file could not be opened. Choose a JPG or PNG photo.'); };
    picture.src = url;
  }

  // A small menu: take a photo, choose from gallery, and optionally remove
  function menu(trigger, done, canRemove) {
    const box = make('div', 'photo-menu');
    box.hidden = true;
    const toggle = (open) => { box.hidden = !open; trigger.setAttribute('aria-expanded', String(open)); };
    const item = (label, run) => { const b = make('button', '', label); b.type = 'button'; b.addEventListener('click', () => { toggle(false); run(); }); box.append(b); };
    [['Take photo', true], ['Choose from gallery', false]].forEach(([label, camera]) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      if (camera) input.setAttribute('capture', 'user'); // opens the camera on phones
      input.hidden = true;
      input.addEventListener('change', () => { if (input.files[0]) use(input.files[0], done); input.value = ''; });
      box.append(input);
      item(label, () => input.click());
    });
    if (canRemove) item('Remove photo', () => { try { localStorage.removeItem(KEY); } catch (e) {} show(original); done(false, 'Photo removed.'); });
    trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', () => toggle(box.hidden));
    document.addEventListener('click', (e) => { if (!box.contains(e.target) && !trigger.contains(e.target)) toggle(false); });
    return box;
  }

  // Camera icon on an existing picture
  const avatar = document.querySelector('img[data-avatar]');
  if (avatar) {
    const wrap = make('div', 'photo-wrap');
    const camera = make('button', 'camera');
    camera.type = 'button';
    camera.setAttribute('aria-label', 'Change profile picture');
    camera.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="3.5"/></svg>';
    const status = make('p', 'photo-status');
    status.setAttribute('role', 'status');
    avatar.before(wrap);
    wrap.append(avatar, camera, menu(camera, (ok, text) => { status.textContent = text; }, true));
    wrap.after(status);
  }
  return { menu };
})();
