// page5.js — сцена страницы 5: экран гаснет и печатает «НАБЛЮДЕНИЕ НАЧАТО».
// Вся анимация — CSS-keyframes в 5.css. Скрипт только запускает её,
// когда страница загрузилась и лоадер убран.

window.addEventListener('load', function () {
  'use strict';

  var scene = document.getElementById('scene');
  if (scene) scene.classList.add('is-running');
});
