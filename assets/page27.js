// page27.js — сцена 27: импульсы бегут по схеме плана, SPEKTRA глитчит, Сайферий мигает.
// Отладка из консоли: debugRoute(0..4), debugGlitch().

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var SPEED = 32; // скорость импульса, % сцены в секунду
  var ROUTE_MIN = 1400; // пауза между запусками маршрутов, мс
  var ROUTE_MAX = 2800;
  var GLITCH_IDLE = 11000; // глитч SPEKTRA сам по себе, если давно не было

  // Связи на картинке: x1 y1 x2 y2 в % сцены
  var SEG = {
    ab: [11.1, 17.7, 40, 20.4],
    aq: [11.1, 17.7, 21.9, 26],
    bs: [40, 20.4, 56.5, 40.6],
    ed: [8.5, 66.6, 65.9, 52.7],
    ec: [8.5, 66.6, 20.8, 79.7],
    cd: [37, 80.2, 65.9, 52.7],
    dy: [65.9, 52.7, 74.4, 67.2],
    yt: [80.6, 67.2, 89, 32.3],
    st: [74.5, 40.6, 84.4, 30.2],
  };

  // Маршруты плана; первые два — главный (Даяна/ЦРУ → Сайферий → SPEKTRA), идут чаще
  var ROUTES = [['ed', 'dy', 'yt'], ['cd', 'dy', 'yt'], ['ab', 'bs', 'st'], ['ec'], ['aq']];
  var WEIGHTS = [3, 2, 2, 1, 1];

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }
  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  var net = document.getElementById('net');
  var tower = document.getElementById('tower');
  var cypher = document.getElementById('cypher');
  var slices = [document.getElementById('slice-a'), document.getElementById('slice-b')];
  var SVG_NS = 'http://www.w3.org/2000/svg';

  // ---------- Импульсы ----------

  var pulses = []; // { el, born, time, route, step }

  function launch(now, route, step) {
    var s = SEG[route[step]];
    var el = document.createElementNS(SVG_NS, 'path');
    el.setAttribute('class', 'pulse');
    el.setAttribute('pathLength', '100');
    el.setAttribute('d', 'M' + s[0] + ' ' + s[1] + ' L' + s[2] + ' ' + s[3]);
    net.appendChild(el);
    var len = Math.hypot(s[2] - s[0], s[3] - s[1]);
    pulses.push({ el: el, born: now, time: (len / SPEED) * 1000, route: route, step: step });
  }

  function arrive(now, p) {
    var id = p.route[p.step];
    if (id === 'dy') flicker(now);
    if (id === 'bs') glitch(now);
    if (id === 'yt' || id === 'st') towerFlash = 1;
    if (p.step + 1 < p.route.length) launch(now, p.route, p.step + 1);
  }

  function pickRoute() {
    var sum = WEIGHTS.reduce(function (a, b) {
      return a + b;
    }, 0);
    var r = Math.random() * sum;
    for (var i = 0; i < ROUTES.length; i++) {
      r -= WEIGHTS[i];
      if (r < 0) return ROUTES[i];
    }
    return ROUTES[0];
  }

  // ---------- Сайферий: мигает, как от скачка напряжения ----------

  var flickerEnd = 0;

  function flicker(now) {
    flickerEnd = now + rand(500, 800);
  }

  function drawCypher(now) {
    if (!cypher) return;
    cypher.style.opacity = now < flickerEnd ? (Math.random() < 0.55 ? '1' : '0.15') : '0';
  }

  // ---------- Глитч SPEKTRA ----------

  // Слово на картинке: 45.8..83.3% по x, 41.1..49.5% по y
  var WORD = { top: 41.1, bottom: 49.5, left: 45.8, right: 83.3 };
  var glitchSteps = [];
  var lastGlitch = 0;

  function glitch(now) {
    glitchSteps = [];
    var at = now;
    var n = Math.floor(rand(4, 7));
    for (var i = 0; i < n; i++) {
      glitchSteps.push(at);
      at += rand(50, 110);
    }
    glitchSteps.push(at); // последний шаг — конец
    lastGlitch = now;
  }

  function setSlice(el, on) {
    if (!el) return;
    if (!on) {
      el.style.visibility = 'hidden';
      return;
    }
    var h = rand(1.5, 4.5);
    var top = rand(WORD.top - 0.5, WORD.bottom - h);
    el.style.clipPath =
      'inset(' +
      top.toFixed(2) +
      '% ' +
      (100 - WORD.right).toFixed(2) +
      '% ' +
      (100 - top - h).toFixed(2) +
      '% ' +
      WORD.left.toFixed(2) +
      '%)';
    el.style.transform = 'translateX(' + rand(-1.4, 1.4).toFixed(2) + '%)';
    el.style.visibility = 'visible';
  }

  var glitchStep = -1;

  function drawGlitch(now) {
    var step = -1;
    for (var i = 0; i < glitchSteps.length; i++) if (now >= glitchSteps[i]) step = i;
    if (step === glitchStep) return;
    glitchStep = step;
    var on = step >= 0 && step < glitchSteps.length - 1;
    slices.forEach(function (el) {
      setSlice(el, on);
    });
    if (!on) glitchSteps = [];
  }

  // ---------- Кадр ----------

  var towerFlash = 0;

  function init() {
    if (!net) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var last = null;
    var nextRoute = 0;
    requestAnimationFrame(function loop(now) {
      if (last === null) {
        last = now;
        nextRoute = now + 600;
        lastGlitch = now - GLITCH_IDLE + 3500;
      }
      var dt = Math.min(now - last, 50); // вкладка была скрыта — не наверстываем
      last = now;

      if (now >= nextRoute) {
        launch(now, pickRoute(), 0);
        nextRoute = now + rand(ROUTE_MIN, ROUTE_MAX);
      }
      if (now - lastGlitch > GLITCH_IDLE) glitch(now);

      for (var i = pulses.length - 1; i >= 0; i--) {
        var p = pulses[i];
        var t = (now - p.born) / p.time;
        if (t >= 1) {
          net.removeChild(p.el);
          pulses.splice(i, 1);
          arrive(now, p);
          continue;
        }
        // dashoffset 6 — штрих перед началом линии, -100 — уже за концом
        p.el.style.strokeDashoffset = (6 - easeInOut(t) * 106).toFixed(2);
      }

      towerFlash *= Math.exp(-dt / 700);
      if (tower) tower.style.opacity = towerFlash.toFixed(3);
      drawCypher(now);
      drawGlitch(now);

      requestAnimationFrame(loop);
    });
  }

  window.debugRoute = function (i) {
    launch(performance.now(), ROUTES[i || 0], 0);
  };
  window.debugGlitch = function () {
    glitch(performance.now());
  };

  init();
});
