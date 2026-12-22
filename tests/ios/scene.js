// For the cloud's pictures and its frozen apps only (tests/ios/cloud.py): written into the page of a COPY of the finished app, on a simulated
// iPhone, before anything of ours runs. It takes that copy to one screen, by its own buttons, and answers for our server, so nothing in the
// cloud build ever asks the live one. The app itself is not changed. `scene` is written in front of it: 'ready', 'ask' or ''.
(function (scene) {
  var real = window.fetch;
  window.fetch = function (u, o) {
    var to = String((u && u.url) || u);
    if (!/^https?:/.test(to)) return real.apply(this, arguments);
    if (/\/functions\/v1\/ai$/.test(to)) return Promise.resolve(new Response('{"ok":true,"key":true,"ai":true}', { headers: { 'content-type': 'application/json' } }));
    return new Promise(function () {}); // everything else is still being waited for
  };
  Navigator.prototype.sendBeacon = function () { return true; };
  function when(find, then) {
    var t = setInterval(function () { var e = find(); if (e) { clearInterval(t); setTimeout(function () { then(e); }, 700); } }, 200);
  }
  var $ = function (s) { return document.querySelector(s); };
  if (scene === 'ready') {
    location.hash = '#/ready';
    when(function () { return $('.rd-row[data-model="todo"]'); }, function (b) { b.click(); });
  }
  if (scene === 'ask') {
    location.hash = '#/start';
    when(function () { return $('.h-start textarea.h-box, .h-start .h-box textarea'); }, function (t) {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, 'a water tracker for my plants');
      t.dispatchEvent(new Event('input', { bubbles: true }));
      when(function () { return $('.h-send:not(:disabled)'); }, function (b) { b.click(); });
    });
  }
})(scene);
