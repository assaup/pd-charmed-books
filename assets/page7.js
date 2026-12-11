// page7.js — сцена 7: лампа с пылью, редкий сбой лампы, телефон тайком вспыхивает.
// Отладка из консоли: debugFlicker(), debugPhone().

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var DUST_COUNT = 22;
  var LAMP_BASE = 0.6; // свет лампы в покое
  var LAMP_PULSE = 0.12; // и его «дыхание»
  var FLICKER_MIN = 9000; // интервал между сбоями лампы, мс
  var FLICKER_MAX = 15000;
  var PHONE_FIRST = 3500; // первая вспышка телефона, мс от старта
  var PHONE_MIN = 7000; // интервал между вспышками
  var PHONE_MAX = 11000;

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  var lampLight = document.getElementById('lamp-light');
  var lampDark = document.getElementById('lamp-dark');
  var dustBox = document.getElementById('dust');
  var phone = document.getElementById('phone-screen');
  var glint = document.getElementById('glint');

  // ---------- Пыль: плавает в конусе света под лампой ----------

  var dust = [];
  for (var i = 0; i < DUST_COUNT; i++) {
    var el = document.createElement('span');
    dustBox.appendChild(el);
    dust.push({
      el: el,
      seed: Math.random() * 1000,
      speed: rand(0.15, 0.45),
      size: rand(0.6, 1.3),
    });
  }

  // Конус расширяется вниз: на высоте y (17..55%) ширина 4..30%
  function dustPos(d, now) {
    var t = (now / 1000) * d.speed * 0.02 + d.seed;
    var v = t % 1; // 0..1 — медленно опускается
    var y = 17 + v * 38;
    var spread = 4 + v * 26;
    var x = 1 + ((Math.sin(d.seed * 7.1) + 1) / 2) * spread + Math.sin(t * 9 + d.seed) * 0.8;
    var fade = Math.sin(v * Math.PI); // появляется и тает
    return { x: x, y: y, a: fade };
  }

  // ---------- Сбой лампы ----------

  var flicker = null; // { steps: [{ at, dark }], end }
  var nextFlicker = 0;

  function startFlicker(now) {
    var steps = [];
    var at = now;
    var n = Math.floor(rand(3, 6));
    for (var k = 0; k < n; k++) {
      steps.push({ at: at, dark: Math.random() < 0.6 });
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

  // Огибающая вспышки: быстро вверх, пара дрожаний, медленно гаснет
  function phoneLevel(now) {
    var t = now - phoneAt;
    if (t < 0 || t > 2600) return 0;
    if (t < 250) return t / 250;
    if (t < 700) return Math.random() < 0.25 ? 0.3 : 1;
    return Math.exp(-(t - 700) / 600);
  }

  // ---------- Кадр ----------

  function init() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dustBox.style.display = 'none';
      return;
    }

    var start = null;
    requestAnimationFrame(function loop(now) {
      if (start === null) {
        start = now;
        nextFlicker = now + rand(FLICKER_MIN / 2, FLICKER_MAX / 2);
        nextPhone = now + PHONE_FIRST;
      }

      if (!flicker && now >= nextFlicker) startFlicker(now);
      if (now >= nextPhone) {
        phoneAt = now;
        nextPhone = now + rand(PHONE_MIN, PHONE_MAX);
      }

      var dark = lampDarkness(now);
      var breath = (Math.sin(now / 900) + 1) / 2;
      var lamp = dark ? 0.1 : LAMP_BASE + breath * LAMP_PULSE;
      lampLight.style.opacity = lamp.toFixed(3);
      lampDark.style.opacity = String(dark);

      for (var k = 0; k < dust.length; k++) {
        var d = dust[k];
        var p = dustPos(d, now);
        d.el.style.left = p.x.toFixed(2) + '%';
        d.el.style.top = p.y.toFixed(2) + '%';
        d.el.style.transform = 'scale(' + d.size.toFixed(2) + ')';
        d.el.style.opacity = (p.a * lamp).toFixed(3);
      }

      var ph = phoneLevel(now);
      if (phone) phone.style.opacity = (ph * 0.85).toFixed(3);
      // блик в очках чуть запаздывает за телефоном
      if (glint) glint.style.opacity = (phoneLevel(now - 120) * 0.7).toFixed(3);

      requestAnimationFrame(loop);
    });
  }

  window.debugFlicker = function () {
    startFlicker(performance.now());
  };
  window.debugPhone = function () {
    phoneAt = performance.now();
  };

  init();
});
