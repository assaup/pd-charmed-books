const search = document.getElementById("search");
const searchText = document.getElementById("searchText");
const forum = document.getElementById("forum");
const warning = document.getElementById("warning");
const background = document.getElementById("layer-1");
const red = document.getElementById("red");
const scene = document.querySelector(".scene");

let timers = [];
let animationId = 0;

function wait(ms, id) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve(id === animationId);
    }, ms);

    timers.push(timer);
  });
}

async function typeText(element, text, speed, id) {
  element.textContent = "";

  for (let i = 0; i < text.length; i++) {
    if (!(await wait(speed, id))) return;

    element.textContent += text[i];
  }
}

async function startAnimation() {
  animationId++;
  const id = animationId;

  timers.forEach(clearTimeout);
  timers = [];

  search.classList.remove("show");
  forum.classList.remove("show");
  warning.classList.remove("show");
  red.classList.remove("show");
  background.classList.remove("is-glitching");

  searchText.textContent = "";

  await wait(500, id);

  // Воспоминание

  if (!(await wait(200, id))) return;

  background.classList.add("is-glitching");

  if (!(await wait(500, id))) return;

  background.classList.remove("is-glitching");

  if (!(await wait(500, id))) return;

  // Поиск информации

  search.classList.add("show");

  await typeText(searchText, "Опасность VR-технологии SPEKTRA", 100, id);

  if (id !== animationId) return;

  if (!(await wait(1500, id))) return;

  search.classList.remove("show");

  if (!(await wait(1500, id))) return;

  // Найденная статья

  forum.classList.add("show");

  if (!(await wait(4500, id))) return;

  forum.classList.remove("show");

  if (!(await wait(1500, id))) return;

  // Финал

  red.classList.add("show");
  background.classList.add("is-glitching");
  warning.classList.add("show");

  if (!(await wait(7000, id))) return;

  background.classList.remove("is-glitching");
}

window.startAnimation = startAnimation;

startAnimation();
