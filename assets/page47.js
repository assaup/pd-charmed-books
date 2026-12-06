const s18Scene = document.getElementById("scene18");

let s18Run = 0;
let s18Timers = [];

function s18Delay(ms, id) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve(id === s18Run);
    }, ms);

    s18Timers.push(timer);
  });
}

async function startScreen18() {
  const id = ++s18Run;

  // Очищаем предыдущий запуск
  s18Timers.forEach(clearTimeout);
  s18Timers = [];

  s18Scene.classList.remove(
    "awake",
    "usb-active",
    "heartbeat",
    "warm",
    "finish",
  );

  // 1. Встреча. Мир постепенно оживает

  if (!(await s18Delay(1000, id))) return;

  s18Scene.classList.add("awake");

  // 2. Даяна замечает, что Сайферий настоящий

  if (!(await s18Delay(3500, id))) return;

  s18Scene.classList.add("usb-active");

  // 4. Осознание, что он действительно вернулся

  if (!(await s18Delay(5000, id))) return;

  // Флешка больше не главный источник внимания
  s18Scene.classList.remove("usb-active");

  // 5. Облегчение и тепло

  if (!(await s18Delay(3500, id))) return;

  s18Scene.classList.add("warm");

  // 6. Спокойный финал

  if (!(await s18Delay(5000, id))) return;

  s18Scene.classList.add("finish");

  // Сердцебиение постепенно успокаивается
  if (!(await s18Delay(7000, id))) return;

  s18Scene.classList.remove("heartbeat");
}

window.startScreen18 = startScreen18;

startScreen18();
