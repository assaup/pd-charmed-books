// page7.js — сцена 7: телефон тайком оживает (вспышка, волны сигнала, свет на крышке, блик в очках),
// от его помехи сбоит лампа, пыль гаснет вместе с ней.
// Отладка из консоли: debugFlicker(), debugPhone().

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var LAMP_BASE = 0.6; // свет лампы в покое
  var LAMP_PULSE = 0.12; // и его «дыхание»
  var FLICKER_MIN = 11000; // сбой лампы сам по себе, мс
  var FLICKER_MAX = 17000;
  var INTERFERENCE = 0.6; // шанс, что вспышка телефона собьёт лампу
  var PHONE_FIRST = 2500; // первая вспышка телефона, мс от старта
  var PHONE_MIN = 6000; // интервал между вспышками
  var PHONE_MAX = 9000;
  var RING_TIME = 1600; // волна расходится, мс
  var RING_GAP = 350; // вторая волна позже первой

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  var lampLight = document.getElementById('lamp-light');
  var lampDark = document.getElementById('lamp-dark');
  var dustBox = document.getElementById('dust');
  var phone = document.getElementById('phone-screen');
  var lid = document.getElementById('laptop-glow');
  var glint = document.getElementById('glint');
  var rings = Array.prototype.slice.call(document.querySelectorAll('#man .ring'));

  // ---------- Сбой лампы ----------

  var flicker = null; // { steps: [{ at, dark }], end }
  var nextFlicker = 0;

  function startFlicker(now) {
    var steps = [];
    var at = now;
    var n = Math.floor(rand(3, 6));
    for (var k = 0; k < n; k++) {
      steps.push({ at: at, dark: k % 2 === 0 || Math.random() < 0.4 });
      at += rand(60, 160);
    }
    flicker = { steps: steps, end: at };
    nextFlicker = now + rand(FLICKER_MIN, FLICKER_MAX);
  }

  function lampDarkness(now) {
    if (!flicker) return 0;
    if (now >= flicker.end) {
      flicker = null;
      return 0;
    }
    var dark = false;
    for (var k = 0; k < flicker.steps.length; k++) {
      if (now >= flicker.steps[k].at) dark = flicker.steps[k].dark;
    }
    return dark ? 1 : 0;
  }

  // ---------- Телефон: «всё в порядке», но экран на миг оживает ----------

  var phoneAt = -1e9;
  var nextPhone = 0;
  var pendingFlicker = 0; // когда помеха дойдёт до лампы

  function phoneEvent(now) {
    phoneAt = now;
    nextPhone = now + rand(PHONE_MIN, PHONE_MAX);
    if (Math.random() < INTERFERENCE) pendingFlicker = now + rand(350, 600);
  }

  // Огибающая вспышки: быстро вверх, пара дрожаний, медленно гаснет
  function phoneLevel(now) {
    var t = now - phoneAt;
    if (t < 0 || t > 2600) return 0;
    if (t < 250) return t / 250;
    if (t < 700) return Math.random() < 0.25 ? 0.3 : 1;
    return Math.exp(-(t - 700) / 600);
  }

  // Волна: растёт и тает; сплющена по вертикали — лежит на крышке
  function drawRing(el, t) {
    var k = t / RING_TIME;
    if (k < 0 || k > 1) {
      el.style.opacity = '0';
      return;
    }
    var s = 0.2 + k * 1.6;
    el.style.transform = 'scale(' + s.toFixed(3) + ', ' + (s * 0.5).toFixed(3) + ')';
    el.style.opacity = ((1 - k) * 0.9).toFixed(3);
  }

  // ---------- Кадр ----------

  function init() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var start = null;
    requestAnimationFrame(function loop(now) {
      if (start === null) {
        start = now;
        nextFlicker = now + rand(FLICKER_MIN / 2, FLICKER_MAX / 2);
        nextPhone = now + PHONE_FIRST;
      }

      if (now >= nextPhone) phoneEvent(now);
      if (pendingFlicker && now >= pendingFlicker) {
        pendingFlicker = 0;
        startFlicker(now);
      }
      if (!flicker && now >= nextFlicker) startFlicker(now);

      var dark = lampDarkness(now);
      var breath = (Math.sin(now / 900) + 1) / 2;
      var lamp = dark ? 0.1 : LAMP_BASE + breath * LAMP_PULSE;
      lampLight.style.opacity = lamp.toFixed(3);
      lampDark.style.opacity = String(dark);
      if (dustBox) dustBox.style.opacity = (lamp / (LAMP_BASE + LAMP_PULSE)).toFixed(3);

      var ph = phoneLevel(now);
      if (phone) phone.style.opacity = (ph * 0.85).toFixed(3);
      if (lid) lid.style.opacity = (ph * 0.45).toFixed(3);
      // блик в очках чуть запаздывает за телефоном
      if (glint) glint.style.opacity = (phoneLevel(now - 120) * 0.7).toFixed(3);
      for (var i = 0; i < rings.length; i++) drawRing(rings[i], now - phoneAt - 150 - i * RING_GAP);

      requestAnimationFrame(loop);
    });
  }

  window.debugFlicker = function () {
    startFlicker(performance.now());
  };
  window.debugPhone = function () {
    phoneEvent(performance.now());
  };

  init();
});
