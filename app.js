const minEl = document.querySelector("#min");
const maxEl = document.querySelector("#max");
const delayEl = document.querySelector("#delay");

const btnStart = document.querySelector("#btnStart");
const btnReset = document.querySelector("#btnReset");

const resultEl = document.querySelector("#result");
const statusEl = document.querySelector("#status");
const remainingEl = document.querySelector("#remaining");
const historyList = document.querySelector("#historyList");

let bag = [];          // aquí guardamos los números disponibles (sin repetir)
let spinning = false;  // evita doble click mientras gira
let timer = null;

function parseRange() {
  const min = Number(minEl.value);
  const max = Number(maxEl.value);
  const delay = Math.max(0, Number(delayEl.value || 0));

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return { ok: false, msg: "Mínimo y máximo deben ser números." };
  }
  if (min > max) {
    return { ok: false, msg: "El mínimo no puede ser mayor que el máximo." };
  }
  if (max - min + 1 <= 0) {
    return { ok: false, msg: "Rango inválido." };
  }
  return { ok: true, min, max, delay };
}

function fillBag(min, max) {
  bag = [];
  for (let n = min; n <= max; n++) bag.push(n);
}

function updateRemaining() {
  remainingEl.textContent = `Restantes: ${bag.length}`;
}

function shufflePick() {
  // selección aleatoria sin repetir: swap con el último (más rápido que shuffle completo)
  const i = Math.floor(Math.random() * bag.length);
  const picked = bag[i];
  bag[i] = bag[bag.length - 1];
  bag.pop();
  return picked;
}

function addToHistory(n) {
  const pill = document.createElement("span");
  pill.className = "pill";
  pill.textContent = n;
  historyList.prepend(pill);
}

function setControlsEnabled(enabled) {
  minEl.disabled = !enabled;
  maxEl.disabled = !enabled;
  delayEl.disabled = !enabled;
  btnReset.disabled = !enabled;
}

function stopSpin() {
  spinning = false;
  btnStart.disabled = false;
  setControlsEnabled(true);
  if (timer) clearInterval(timer);
  timer = null;
}

btnReset.addEventListener("click", () => {
  const r = parseRange();
  if (!r.ok) {
    statusEl.textContent = r.msg;
    return;
  }
  fillBag(r.min, r.max);
  historyList.innerHTML = "";
  resultEl.textContent = "—";
  statusEl.textContent = "Reiniciado. Listo para girar.";
  updateRemaining();
});

btnStart.addEventListener("click", () => {
  if (spinning) return;

  const r = parseRange();
  if (!r.ok) {
    statusEl.textContent = r.msg;
    return;
  }

  // si el rango cambió o la bolsa está vacía, se llena
  if (bag.length === 0) {
    fillBag(r.min, r.max);
    historyList.innerHTML = "";
  }

  if (bag.length === 0) {
    statusEl.textContent = "No hay números disponibles.";
    return;
  }

  spinning = true;
  btnStart.disabled = true;
  setControlsEnabled(false);
  statusEl.textContent = "Girando...";

  // animación rápida “tipo tómbola”
  timer = setInterval(() => {
    const fake = Math.floor(Math.random() * (r.max - r.min + 1)) + r.min;
    resultEl.textContent = fake;
  }, r.delay);

  // detener el giro y escoger el número real (sin repetir)
  setTimeout(() => {
    if (!spinning) return;

    const picked = shufflePick();
    resultEl.textContent = picked;
    addToHistory(picked);
    updateRemaining();

    if (bag.length === 0) {
      statusEl.textContent = "¡Se acabaron los números! Reinicia para jugar otra vez.";
    } else {
      statusEl.textContent = "Listo. Presiona para sacar otro.";
    }

    stopSpin();
  }, 1200);
});

// inicia con un estado inicial
(() => {
  const r = parseRange();
  if (r.ok) {
    fillBag(r.min, r.max);
    updateRemaining();
  } else {
    remainingEl.textContent = "Restantes: —";
  }
})();
