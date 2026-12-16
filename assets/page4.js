// page4.js — сцена страницы 4 и ввод номера на телефоне Ани.
// Анимация сцены — CSS-keyframes в 4.css, скрипт только запускает её после загрузки.
// Номер набирается кнопками телефона или цифрами на клавиатуре;
// после «Сохранить» открывается продолжение диалога (#part-2).
// Отладка из консоли: debugReveal()

window.addEventListener('load', function () {
  'use strict';

  var scene = document.getElementById('scene');
  if (scene) scene.classList.add('is-running');
});

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var LENGTH = 10; // цифр после +7
  var MASK = '+7 (___) ___-__-__';

  var phone = document.getElementById('phone');
  var display = document.getElementById('phone-display');
  var keys = document.getElementById('phone-keys');
  var save = document.getElementById('phone-save');
  var part2 = document.getElementById('part-2');
  if (!phone || !display || !keys || !save || !part2) return;

  var digits = '';
  var revealed = false;

  // Подставляем цифры в маску по порядку
  function render() {
    var i = 0;
    display.textContent = MASK.replace(/_/g, function (m) {
      return i < digits.length ? digits[i++] : m;
    });
    save.disabled = digits.length < LENGTH;
  }

  function shake() {
    display.classList.remove('is-shake');
    void display.offsetWidth;
    display.classList.add('is-shake');
  }

  function press(key) {
    if (revealed) return;
    if (key === 'back') {
      digits = digits.slice(0, -1);
    } else if (key === 'clear') {
      digits = '';
    } else if (/^\d$/.test(key)) {
      if (digits.length >= LENGTH) return shake();
      digits += key;
    }
    render();
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    phone.hidden = true;
    part2.hidden = false;
    part2.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Подсветка экранной кнопки при вводе с клавиатуры
  function flash(key) {
    var btn = keys.querySelector('[data-key="' + key + '"]');
    if (!btn) return;
    btn.classList.add('is-pressed');
    setTimeout(function () {
      btn.classList.remove('is-pressed');
    }, 120);
  }

  keys.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-key]');
    if (btn) press(btn.dataset.key);
  });

  save.addEventListener('click', function () {
    if (digits.length === LENGTH) reveal();
    else shake();
  });

  document.addEventListener('keydown', function (e) {
    if (revealed || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;

    var key = null;
    if (/^\d$/.test(e.key)) key = e.key;
    else if (e.key === 'Backspace') key = 'back';
    else if (e.key === 'Delete' || e.key === 'Escape') key = 'clear';
    else if (e.key === 'Enter' && digits.length === LENGTH) {
      e.preventDefault();
      return reveal();
    }
    if (!key) return;

    e.preventDefault();
    flash(key);
    press(key);
  });

  render();
  window.debugReveal = reveal;
});
