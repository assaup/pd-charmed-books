const s18Scene = document.getElementById("scene18");
const s18Headphones = document.querySelector(".s18-headphones-glow");
const s18Waves = document.querySelector(".s18-soundwaves");
const s18Hologram = document.querySelector(".s18-hologram-glow");
const s18Glitch = document.querySelector(".s18-hologram-glitch");
const s18Flash = document.querySelector(".s18-screen-flash");

const s18Name = document.getElementById("s18-name");
const s18Text = document.getElementById("s18-text");
const s18Call = document.getElementById("s18-call");

let s18Animation = 0;

function s18Delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function s18Wait(ms, id) {
  await s18Delay(ms);
  return id === s18Animation;
}

async function startScreen18() {
  const id = ++s18Animation;

  // Сброс эффектов

  s18Scene.classList.remove("closed");
  s18Headphones.classList.remove("active");
  s18Waves.classList.remove("active");
  s18Hologram.classList.remove("active");
  s18Glitch.classList.remove("active");
  s18Flash.classList.remove("active");
  s18Call.classList.remove("active");

  // 1. Даяна замечает наушники

  if (!(await s18Wait(1000, id))) return;

  s18Headphones.classList.add("active");
  s18Waves.classList.add("active");

  if (!(await s18Wait(3500, id))) return;

  // 2. Сайферий выходит на связь

  s18Hologram.classList.add("active");
  if (!(await s18Wait(2000, id))) return;
  s18Glitch.classList.add("active");
  if (!(await s18Wait(3500, id))) return;

  s18Glitch.classList.remove("active");

  s18Scene.classList.add("closed");
  s18Hologram.classList.remove("active");
  s18Headphones.classList.remove("active");
  s18Waves.classList.remove("active");

  s18Flash.classList.add("active");

  // 5. Звонок Ани

  if (!(await s18Wait(3500, id))) return;

  s18Call.classList.add("active");
}

window.startScreen18 = startScreen18;

startScreen18();
