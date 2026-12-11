// page4.js — сцена страницы 4: толпа и мужчина идут, фонарь мерцает.
// Вся анимация — CSS-keyframes в 4.css. Скрипт только запускает её,
// когда страница загрузилась и лоадер убран.

window.addEventListener('load', function () {
  'use strict';

  var scene = document.getElementById('scene');
  if (scene) scene.classList.add('is-running');
});
