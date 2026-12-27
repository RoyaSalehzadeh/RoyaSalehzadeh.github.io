/*
  Lab photo gallery.

  To add a photo: upload it to the images/gallery folder on GitHub
  (Add file > Upload files). It appears on the site automatically.

  The file name becomes the caption. Start it with the date to keep photos in order:
    2026-11-14 Roji presenting at the Ingram research showcase.jpg
  shows as "Roji presenting at the Ingram research showcase" with the date "Nov 2026".
*/
(function () {
  var REPO = 'RoyaSalehzadeh/royasalehzadeh.github.io';
  var FOLDER = 'images/gallery';
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function parse(name) {
    var base = name.replace(/\.[^.]+$/, '');
    var m = base.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?[\s_-]+(.*)$/);
    var date = '', sortKey = '0000-00-00', caption = base;
    if (m) {
      date = MONTHS[parseInt(m[2], 10) - 1] + ' ' + m[1];
      sortKey = m[1] + '-' + m[2] + '-' + (m[3] || '00');
      caption = m[4];
    }
    caption = caption.replace(/[_]+/g, ' ').trim();
    return { name: name, src: FOLDER + '/' + encodeURIComponent(name), date: date, caption: caption, sortKey: sortKey };
  }

  function load() {
    var cached = null;
    try { cached = JSON.parse(sessionStorage.getItem('hcrn-gallery') || 'null'); } catch (e) {}
    if (cached) return Promise.resolve(cached);
    return fetch('https://api.github.com/repos/' + REPO + '/contents/' + FOLDER)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (items) {
        var photos = items
          .filter(function (f) { return f.type === 'file' && /\.(jpe?g|png|webp|gif)$/i.test(f.name); })
          .map(function (f) { return parse(f.name); })
          .sort(function (a, b) { return a.sortKey < b.sortKey ? 1 : a.sortKey > b.sortKey ? -1 : a.caption.localeCompare(b.caption); });
        try { sessionStorage.setItem('hcrn-gallery', JSON.stringify(photos)); } catch (e) {}
        return photos;
      });
  }

  function render(el, photos) {
    var limit = parseInt(el.getAttribute('data-limit') || '0', 10);
    if (limit) photos = photos.slice(0, limit);
    el.innerHTML = '';
    photos.forEach(function (p) {
      var fig = document.createElement('figure');
      var a = document.createElement('a');
      a.href = p.src; a.target = '_blank'; a.rel = 'noopener';
      var img = document.createElement('img');
      img.src = p.src; img.alt = p.caption; img.loading = 'lazy';
      a.appendChild(img); fig.appendChild(a);
      var cap = document.createElement('figcaption');
      cap.textContent = p.caption;
      if (p.date) { var t = document.createElement('span'); t.textContent = p.date; cap.appendChild(t); }
      fig.appendChild(cap);
      el.appendChild(fig);
    });
  }

  var targets = document.querySelectorAll('[data-gallery]');
  if (!targets.length) return;
  load().then(function (photos) {
    targets.forEach(function (el) {
      if (photos.length) render(el, photos);
      else el.innerHTML = '<p class="muted">Photos coming soon.</p>';
    });
  }).catch(function () {
    targets.forEach(function (el) {
      el.innerHTML = '<p class="muted">Photos could not be loaded right now. Please try again in a few minutes.</p>';
    });
  });
})();
