document.addEventListener("DOMContentLoaded", () => {
  const smileDiana = document.getElementById("layer-smile-diana");
  const smileAnya = document.getElementById("layer-smile-anya");

  // Функция для одного "взмаха" рта при разговоре
  function talkBurst(mouthEl, durationMs) {
    return new Promise((resolve) => {
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        if (elapsed >= durationMs) {
          // После фразы НЕ прячем рот, а оставляем легкую улыбку
          mouthEl.style.transform = "scaleY(0.25)";
          resolve();
          return;
        }

        // Случайная степень открытия рта для естественности речи
        const openScale = 0.35 + Math.random() * 0.8;
        mouthEl.style.transform = `scaleY(${openScale.toFixed(2)})`;

        // Следующее движение рта через 110-190мс
        const nextDelay = 110 + Math.random() * 80;
        setTimeout(() => requestAnimationFrame(tick), nextDelay);
      }

      requestAnimationFrame(tick);
    });
  }

  // Пауза между репликами
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  // Бесконечный цикл диалога
  async function startConversation() {
    while (true) {
      // Говорит Диана (1.5 - 2.5 сек)
      await talkBurst(smileDiana, 1500 + Math.random() * 1000);
      await wait(400 + Math.random() * 400);

      // Говорит Аня (1.8 - 2.8 сек)
      await talkBurst(smileAnya, 1800 + Math.random() * 1000);
      await wait(500 + Math.random() * 600);
    }
  }

  startConversation();
});
