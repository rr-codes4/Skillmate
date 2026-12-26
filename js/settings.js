// Settings: notification switches and privacy
(function () {
  const $ = (id) => document.getElementById(id);
  $('my-name').textContent = Account.profile().name;
  $('my-course').textContent = Account.profile().course;
  const prefs = Object.assign({ requests: true, messages: true, email: false, push: false, visible: true }, Store.get('settings', {}));
  Object.keys(prefs).forEach((key) => {
    const box = $(key);
    box.checked = prefs[key];
    box.addEventListener('change', async () => {
      if (key === 'push' && box.checked) {
        const answer = 'Notification' in window ? await Notification.requestPermission() : 'denied';
        box.checked = answer === 'granted';
        $('note-status').textContent = box.checked ? 'Browser notifications allowed.' : 'Your browser did not allow notifications.';
      }
      prefs[key] = box.checked;
      Store.set('settings', prefs);
    });
  });
})();
