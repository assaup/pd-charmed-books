// quiz.js — выбор варианта в блоках .quiz и подсчёт очков эмпатии.
// Ответы хранятся в localStorage: { "33.html#0": { i: номер варианта, p: баллы } }.
(function () {
  'use strict';

  var KEY = 'shepot-koda:answers';

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function save(answers) {
    try {
      localStorage.setItem(KEY, JSON.stringify(answers));
    } catch (e) {
      // без хранилища (приватный режим) выбор просто не запоминается
    }
  }

  window.Quiz = {
    total: function () {
      var answers = load();
      return Object.keys(answers).reduce(function (sum, k) {
        return sum + (answers[k].p || 0);
      }, 0);
    },
    reset: function () {
      save({});
    },
  };

  document.addEventListener('DOMContentLoaded', function () {
    var page = location.pathname.split('/').pop() || '0.html';
    var answers = load();

    document.querySelectorAll('#textbox .quiz').forEach(function (quiz, q) {
      var items = quiz.querySelectorAll('li');
      var id = page + '#' + q;

      function mark(index) {
        items.forEach(function (li, i) {
          li.classList.toggle('is-selected', i === index);
          li.setAttribute('aria-checked', String(i === index));
        });
      }

      function select(index) {
        answers = load();
        if (answers[id] && answers[id].i === index) {
          delete answers[id];
          index = -1;
        } else {
          answers[id] = { i: index, p: Number(items[index].dataset.points) || 0 };
        }
        save(answers);
        mark(index);
      }

      quiz.querySelector('ul').setAttribute('role', 'radiogroup');
      items.forEach(function (item, i) {
        item.setAttribute('role', 'radio');
        item.tabIndex = 0;
        item.addEventListener('click', function () {
          select(i);
        });
        item.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            select(i);
          }
        });
      });
      mark(answers[id] ? answers[id].i : -1);
    });
  });
})();
