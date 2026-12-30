const snow = document.querySelector(".snow");

if (snow) {
  for (let i = 0; i < 20; i += 1) {
    const flake = document.createElement("span");
    flake.className = "flake";
    flake.textContent = i % 4 === 0 ? "✦" : "❄";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${12 + Math.random() * 10}s`;
    flake.style.animationDelay = `${Math.random() * -18}s`;
    flake.style.fontSize = `${8 + Math.random() * 8}px`;
    snow.appendChild(flake);
  }
}

const vibeButton = document.querySelector("[data-vibe-toggle]");
const melodyNotes = [659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25, 587.33];
let audioContext = null;
let melodyTimer = null;

function playBell(frequency) {
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const volume = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, now);
  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.exponentialRampToValueAtTime(0.035, now + 0.035);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
  oscillator.connect(volume);
  volume.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.54);
}

async function startMelody() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;
  if (!audioContext) audioContext = new AudioContextClass();

  try {
    await audioContext.resume();
  } catch (error) {
    console.error("Could not start the New Year melody.", error);
    return false;
  }

  let noteIndex = 0;
  const playNextNote = () => {
    playBell(melodyNotes[noteIndex]);
    noteIndex = (noteIndex + 1) % melodyNotes.length;
  };
  playNextNote();
  melodyTimer = window.setInterval(playNextNote, 620);
  return true;
}

if (vibeButton) {
  vibeButton.addEventListener("click", async () => {
    const isOn = document.body.classList.contains("vibe-on");
    if (isOn) {
      document.body.classList.remove("vibe-on");
      vibeButton.setAttribute("aria-pressed", "false");
      vibeButton.textContent = "❄ Включить зимний вайб";
      if (melodyTimer !== null) {
        window.clearInterval(melodyTimer);
        melodyTimer = null;
      }
      if (audioContext && audioContext.state === "running") {
        try {
          await audioContext.suspend();
        } catch (error) {
          console.error("Could not pause the New Year melody.", error);
        }
      }
      return;
    }

    document.body.classList.add("vibe-on");
    vibeButton.setAttribute("aria-pressed", "true");
    vibeButton.textContent = "❄ Выключить зимний вайб";
    await startMelody();
  });
}

document.querySelectorAll("[data-memory-card]").forEach(card => {
  card.addEventListener("click", () => {
    if (card.classList.contains("is-open")) return;
    const reveal = card.querySelector("[data-memory-reveal]");
    card.classList.add("is-open");
    card.setAttribute("aria-expanded", "true");
    card.setAttribute("aria-label", reveal.textContent.trim());
    reveal.setAttribute("aria-hidden", "false");
  });
});

const wishButtons = Array.from(document.querySelectorAll("[data-wish]"));
const wishConfirm = document.getElementById("wish-confirm");
const wishResult = document.getElementById("wish-result");
const wishStorageMessage = document.getElementById("wish-storage-message");
const wishesKey = "katyusha-new-year-2027-wishes";

if (wishButtons.length && wishConfirm && wishResult && wishStorageMessage) {
  let confirmedWishes = null;
  let storageReadable = true;
  const allowedWishes = new Set(wishButtons.map(button => button.dataset.wish));

  try {
    const saved = window.localStorage.getItem(wishesKey);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length === 0 || !parsed.every(wish => allowedWishes.has(wish))) {
        throw new Error("Saved wishes have an unexpected format.");
      }
      confirmedWishes = Array.from(new Set(parsed));
    }
  } catch (error) {
    storageReadable = false;
    wishStorageMessage.textContent = "Не удалось прочитать сохранённые желания. Обнови страницу или открой сайт в обычном браузере.";
    console.error("Could not load the saved wishes.", error);
  }

  function lockWishes(wishes) {
    const selected = new Set(wishes);
    wishButtons.forEach(button => {
      const isSelected = selected.has(button.dataset.wish);
      button.setAttribute("aria-pressed", String(isSelected));
      button.disabled = true;
    });
    wishConfirm.disabled = true;
    wishConfirm.textContent = "Желания подтверждены";
    wishResult.textContent = `Наш список желаний: ${wishes.join(", ")}. Пусть всё сбудется!`;
  }

  if (!storageReadable) {
    wishButtons.forEach(button => { button.disabled = true; });
    wishConfirm.disabled = true;
  } else if (confirmedWishes) {
    lockWishes(confirmedWishes);
  } else {
    wishButtons.forEach(button => {
      button.addEventListener("click", () => {
        const isSelected = button.getAttribute("aria-pressed") === "true";
        button.setAttribute("aria-pressed", String(!isSelected));
        wishConfirm.disabled = !wishButtons.some(choice => choice.getAttribute("aria-pressed") === "true");
      });
    });

    wishConfirm.addEventListener("click", () => {
      const chosen = wishButtons
        .filter(button => button.getAttribute("aria-pressed") === "true")
        .map(button => button.dataset.wish);
      if (chosen.length === 0) return;

      try {
        window.localStorage.setItem(wishesKey, JSON.stringify(chosen));
      } catch (error) {
        wishStorageMessage.textContent = "Не удалось сохранить желания. Проверь настройки хранения данных и попробуй ещё раз.";
        console.error("Could not save the selected wishes.", error);
        return;
      }

      lockWishes(chosen);
    });
  }
}

const giftButton = document.getElementById("gift-open");
const giftStage = document.getElementById("gift-stage");
const giftMessage = document.getElementById("gift-message");
const giftHint = document.getElementById("gift-hint");

if (giftButton && giftStage && giftMessage && giftHint) {
  giftButton.addEventListener("click", () => {
    giftStage.classList.add("is-open");
    giftButton.setAttribute("aria-expanded", "true");
    giftButton.setAttribute("aria-label", "Подарок открыт");
    giftButton.disabled = true;
    giftMessage.textContent = "Моё самое большое чудо уже рядом. Люблю тебя, солнышко! ♥";
    giftMessage.setAttribute("aria-hidden", "false");
    giftHint.textContent = "Сюрприз для тебя, моя Катюша.";
  });
}

const goodGirl = document.getElementById("good-girl");
const couponButton = document.getElementById("coupon-activate");
const couponMessage = document.getElementById("coupon-message");

if (goodGirl && couponButton && couponMessage) {
  goodGirl.addEventListener("change", () => {
    couponButton.disabled = !goodGirl.checked;
    couponMessage.textContent = goodGirl.checked
      ? "Галочка поставлена. Купон открыт!"
      : "Сначала поставь галочку, чтобы открыть купон.";
  });

  couponButton.addEventListener("click", () => {
    if (!goodGirl.checked) return;
    couponButton.disabled = true;
    couponButton.textContent = "Купон активирован ♥";
    goodGirl.disabled = true;
    couponMessage.textContent = "Заказ принят! Секретный подарок уже готовится и будет вручён после праздников.";
  });
}
