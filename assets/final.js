// Экран выбора концовки: концовка открыта, если очков эмпатии хватает (пороги — data-cost).
document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var score = window.Quiz.total();
  document.getElementById('score').textContent = score;

  document.querySelectorAll('.ending').forEach(function (link) {
    var cost = Number(link.dataset.cost);
    if (score >= cost) return;
    link.classList.add('is-locked');
    link.setAttribute('aria-disabled', 'true');
    link.removeAttribute('href');
    link.querySelector('.ending__cost').textContent =
      'нужно ' + cost + ', не хватает ' + (cost - score);
  });

  document.getElementById('restart').addEventListener('click', function () {
    if (!confirm('Стереть все ответы и начать книгу заново?')) return;
    window.Quiz.reset();
    window.location.href = '0.html';
  });
});
