/* 光标：浅蓝四芒星 + 星尘拖尾（只在有鼠标的设备上启用） */
(function () {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.documentElement.classList.add('fx-on');

  var STAR =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 0 C 13.1 7.2, 16.8 10.9, 24 12 C 16.8 13.1, 13.1 16.8, 12 24 C 10.9 16.8, 7.2 13.1, 0 12 C 7.2 10.9, 10.9 7.2, 12 0 Z"/>' +
    '</svg>';

  var star = document.createElement('div');
  star.className = 'cur-star';
  star.innerHTML = STAR;
  document.body.appendChild(star);

  // 拖尾用的星星池
  var POOL = 16;
  var pool = [], next = 0;
  for (var i = 0; i < POOL; i++) {
    var d = document.createElement('div');
    d.className = 'cur-trail';
    d.innerHTML = STAR;
    document.body.appendChild(d);
    pool.push(d);
  }

  var x = window.innerWidth / 2, y = window.innerHeight / 2;
  var lastX = x, lastY = y, lastT = 0;

  var dbg = /^#c=(\d+),(\d+)$/.exec(location.hash);
  if (dbg) { x = lastX = +dbg[1]; y = lastY = +dbg[2]; }

  function place(sx, sy) {
    star.style.transform = 'translate(' + sx + 'px,' + sy + 'px) translate(-50%,-50%)';
  }
  place(x, y);

  function spawn(px, py, size, rot, scale) {
    var el = pool[next];
    next = (next + 1) % POOL;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.opacity = '1';
    el.style.transform = 'translate(' + px + 'px,' + py + 'px) translate(-50%,-50%) rotate(' + rot + 'deg) scale(1)';
    // 微小的位置抖动，避免一排整齐的点
    requestAnimationFrame(function () {
      el.style.opacity = '0';
      el.style.transform = 'translate(' + px + 'px,' + py + 'px) translate(-50%,-50%) rotate(' + (rot + 40) + 'deg) scale(' + scale + ')';
    });
  }

  if (dbg) {
    // 截图模式：把拖尾画成静止状态，方便看效果
    for (var k = 5; k >= 1; k--) {
      var el = pool[next];
      next = (next + 1) % POOL;
      var s = 13 - k * 0.9;
      el.style.transition = 'none';
      el.style.width = s + 'px';
      el.style.height = s + 'px';
      el.style.opacity = (0.75 - k * 0.12).toFixed(2);
      el.style.transform = 'translate(' + (x - k * 26) + 'px,' + (y + k * 12) + 'px) translate(-50%,-50%) rotate(' + (k * 16) + 'deg)';
    }
  } else {
    window.addEventListener('mousemove', function (e) {
      x = e.clientX; y = e.clientY;
      place(x, y);

      var dx = x - lastX, dy = y - lastY;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var now = performance.now();
      if (dist > 12 && now - lastT > 34) {
        lastT = now;
        var size = 8 + Math.random() * 6;
        var rot = (Math.random() - 0.5) * 50;
        spawn(x, y, size, rot, 0.35);
      }
    }, { passive: true });
  }

  var hots = document.querySelectorAll('a, .card, .ph, button');
  for (var j = 0; j < hots.length; j++) {
    hots[j].addEventListener('mouseenter', function () { star.classList.add('is-hot'); });
    hots[j].addEventListener('mouseleave', function () { star.classList.remove('is-hot'); });
  }
})();
