/* ═══════════════════════════════════════════════════════════
   СКРИПТЫ РЕТРО-САЙТА — FINAL v1.1 (Декабрьский режим)
   ═══════════════════════════════════════════════════════════ */
"use strict";

/* ---------- Состояние ---------- */
const isDecember     = new Date().getMonth() === 11 || location.search.includes("ny=1");
let soundEnabled     = localStorage.getItem("retro_sound") !== "0";
let snowEnabled      = isDecember && (localStorage.getItem("retro_snow") !== "0");
let currentTheme     = localStorage.getItem("retro_theme") || "win95";
if (!isDecember && currentTheme === "newyear") currentTheme = "win95";

let currentWallpaper = localStorage.getItem("retro_wallpaper") || "default";
if (!isDecember && currentWallpaper === "snow") currentWallpaper = "default";

const openWindows = new Set();
let bsodTimer = null;

const $ = (id) => document.getElementById(id);
const dom = {
  desktop: null, clock: null, countdown: null,
  player: null, playerTrack: null, playerTime: null,
  playerProgress: null, playerPlay: null, playerVolume: null, playerList: null,
  startMenu: null, startBtn: null,
  bsod: null, bsodCountdown: null,
  soundIcon: null, snowBtn: null, snowCanvas: null
};

/* ---------- Звуки ---------- */
const Sounds = {
  click:       new Audio("Assets/sounds/click.wav"),
  error:       new Audio("Assets/sounds/error.wav"),
  open:        new Audio("Assets/sounds/open.wav"),
  chimes:      new Audio("Assets/sounds/chimes.wav"),
  firecracker: new Audio("Assets/sounds/firecracker.wav"),

  play(name) {
    if (!soundEnabled) return false;
    const a = this[name];
    if (!a) return false;
    try { a.currentTime = 0; a.volume = 0.7; a.play().catch(() => {}); return true; }
    catch (e) { return false; }
  }
};

/* ---------- Плеер (7 треков, группы) ---------- */
const Music = {
  groups: [
    { title: "Counter-Strike 1.6", tracks: [
      { name: "Condition Zero — Zak Belica", src: "Assets/music/track_cs16.mp3" }
    ]},
    { title: "Half-Life 1 (Kelly Bailey)", tracks: [
      { name: "Credits Closing Theme", src: "Assets/music/track_hl1-1.mp3" },
      { name: "Adrenaline Horror",     src: "Assets/music/track_hl1-2.mp3" },
      { name: "Valve Theme",           src: "Assets/music/track_hl1-3.mp3" }
    ]},
    { title: "The Neverhood (Terry Scott Taylor)", tracks: [
      { name: "Olley Oxen Free",    src: "Assets/music/track_neverhood-1.mp3" },
      { name: "Everybody Way Oh!",  src: "Assets/music/track_neverhood-2.mp3" },
      { name: "Rock N' Roll Dixie", src: "Assets/music/track_neverhood-3.mp3" }
    ]}
  ],
  flatTracks: [], audio: null, currentIndex: -1, playing: false,
  timer: null, volume: Number(localStorage.getItem("retro_volume") ?? 40), switching: false,

  init() {
    this.flatTracks = [];
    this.groups.forEach(g => g.tracks.forEach(t => this.flatTracks.push({ ...t, group: g.title })));
    this.audio = new Audio();
    this.audio.preload = "none";
    this.audio.volume = this.volume / 100;
    this.audio.addEventListener("ended", () => this.next());
    this.audio.addEventListener("error", () => {
      const track = this.flatTracks[this.currentIndex];
      if (track && track.src.endsWith(".mp3")) {
        const wav = track.src.replace(".mp3", ".wav");
        if (this.audio.src !== wav) { this.audio.src = wav; this.audio.play().catch(() => {}); }
      }
    });
  },

  play(index) {
    if (this.switching) return;
    this.switching = true;
    setTimeout(() => { this.switching = false; }, 100);
    if (index === undefined) index = this.currentIndex;
    if (index < 0) index = 0;
    if (index >= this.flatTracks.length) index = 0;
    this.currentIndex = index;
    const track = this.flatTracks[index];
    if (!track) return;
    this.audio.src = track.src;
    this.audio.currentTime = 0;
    this.audio.play().catch(() => {});
    this.playing = true;
    if (dom.playerTrack) dom.playerTrack.textContent = track.name;
    this.updatePlayButton();
    this.renderList();
    this.startTimer();
  },

  stop() {
    if (this.audio) { this.audio.pause(); this.audio.currentTime = 0; }
    this.playing = false;
    clearInterval(this.timer);
    if (dom.playerTime) dom.playerTime.textContent = "00:00";
    if (dom.playerProgress) dom.playerProgress.style.width = "0%";
    this.updatePlayButton();
  },

  next() { if (this.flatTracks.length) this.play((this.currentIndex + 1) % this.flatTracks.length); },
  prev() { if (this.flatTracks.length) this.play((this.currentIndex - 1 + this.flatTracks.length) % this.flatTracks.length); },

  updatePlayButton() {
    if (dom.playerPlay) dom.playerPlay.textContent = this.playing ? "❚❚" : "▶";
  },

  startTimer() {
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (!this.playing || !this.audio.duration) return;
      const cur = this.audio.currentTime, dur = this.audio.duration;
      if (dom.playerTime) {
        dom.playerTime.textContent =
          String(Math.floor(cur / 60)).padStart(2, "0") + ":" +
          String(Math.floor(cur % 60)).padStart(2, "0");
      }
      if (dom.playerProgress) dom.playerProgress.style.width = (cur / dur * 100) + "%";
    }, 250);
  },

  renderList() {
    if (!dom.playerList) return;
    dom.playerList.innerHTML = "";
    let flatIndex = 0;
    this.groups.forEach(group => {
      const groupEl = document.createElement("div");
      groupEl.className = "player-group";
      groupEl.textContent = group.title;
      dom.playerList.appendChild(groupEl);

      group.tracks.forEach(track => {
        const idx = flatIndex++;
        const item = document.createElement("div");
        item.className = "player-list-item" + (idx === this.currentIndex ? " active" : "");
        const nameSpan = document.createElement("span");
        nameSpan.textContent = track.name;
        const durSpan = document.createElement("span");
        durSpan.className = "pl-dur";
        if (idx === this.currentIndex && this.audio && this.audio.duration) {
          const d = this.audio.duration;
          durSpan.textContent = String(Math.floor(d / 60)).padStart(2, "0") + ":" +
                                String(Math.floor(d % 60)).padStart(2, "0");
        }
        item.appendChild(nameSpan);
        item.appendChild(durSpan);
        item.addEventListener("click", () => this.play(idx));
        dom.playerList.appendChild(item);
      });
    });
  }
};

/* ---------- Темы и обои ---------- */
function applyTheme(theme) {
  if (!isDecember && theme === "newyear") theme = "win95";
  document.documentElement.setAttribute("data-theme", theme);
  currentTheme = theme;
  localStorage.setItem("retro_theme", theme);
  const select = $("theme-select");
  if (select) select.value = theme;
  if (currentWallpaper === "default" && dom.desktop) dom.desktop.removeAttribute("data-wallpaper");
}
function applyWallpaper(wp) {
  if (!isDecember && wp === "snow") wp = "default";
  currentWallpaper = wp;
  localStorage.setItem("retro_wallpaper", wp);
  if (!dom.desktop) return;
  if (wp === "default") dom.desktop.removeAttribute("data-wallpaper");
  else dom.desktop.setAttribute("data-wallpaper", wp);
  const select = $("wallpaper-select");
  if (select) select.value = wp;
}

/* ---------- Часы + счётчик ---------- */
function updateClock() {
  if (!dom.clock) return;
  const now = new Date();
  dom.clock.textContent = String(now.getHours()).padStart(2, "0") + ":" +
                          String(now.getMinutes()).padStart(2, "0");
}
function updateNewYearCountdown() {
  if (!isDecember) return;
  const now = new Date();
  let year = now.getFullYear();
  let target = new Date(year + 1, 0, 1, 0, 0, 0);
  let diff = target - now;
  if (diff < 0) { target = new Date(year + 2, 0, 1, 0, 0, 0); diff = target - now; }
  const days  = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins  = Math.floor((diff % 3600000) / 60000);
  const secs  = Math.floor((diff % 60000) / 1000);
  const pad   = (n) => String(n).padStart(2, "0");
  const dEl = $("ny-days"), hEl = $("ny-hours"), mEl = $("ny-mins"), sEl = $("ny-secs");
  if (dEl) dEl.textContent = pad(days);
  if (hEl) hEl.textContent = pad(hours);
  if (mEl) mEl.textContent = pad(mins);
  if (sEl) sEl.textContent = pad(secs);
  const trayEl = $("tray-ny-time");
  if (trayEl) trayEl.textContent = days + "д " + pad(hours) + "ч";
}

/* ---------- Окна ---------- */
function openWindow(id) {
  if (!isDecember && id === "newyear") { showBSOD(); return; }
  const win = $("window-" + id);
  if (!win) return;
  win.style.display = "flex";
  if (!win.dataset.positioned) {
    const dw = window.innerWidth, dh = window.innerHeight;
    const ww = Math.min(520, dw - 40), wh = Math.min(420, dh - 80);
    win.style.width = ww + "px";
    win.style.left = Math.max(10, (dw - ww) / 2) + "px";
    win.style.top  = Math.max(10, (dh - wh) / 2 - 20) + "px";
    win.dataset.positioned = "1";
  }
  setActiveWindow(win);
  openWindows.add(id);
  addTaskbarButton(id);
  Sounds.play("open");
  if (location.hash !== "#/" + id) location.hash = "#/" + id;
}
function closeWindow(id) {
  const win = $("window-" + id);
  if (!win) return;
  win.style.display = "none";
  openWindows.delete(id);
  removeTaskbarButton(id);
  Sounds.play("click");
  const activeWin = document.querySelector(".window.active");
  if (activeWin && activeWin.dataset.window === id) activeWin.classList.remove("active");
}
function minimizeWindow(id) {
  const win = $("window-" + id);
  if (!win) return;
  win.style.display = "none";
  win.classList.remove("active");
}
function setActiveWindow(win) {
  document.querySelectorAll(".window").forEach(w => w.classList.remove("active"));
  win.classList.add("active");
  document.querySelectorAll(".taskbar-window-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.window === win.dataset.window);
  });
}

/* ---------- Drag & drop ---------- */
function makeDraggable(win) {
  const titleBar = win.querySelector(".title-bar");
  if (!titleBar) return;
  let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, rafId = null;
  function onDown(e) {
    if (e.target.closest(".title-buttons")) return;
    dragging = true;
    const p = e.touches ? e.touches[0] : e;
    sx = p.clientX; sy = p.clientY;
    const rect = win.getBoundingClientRect();
    ox = rect.left; oy = rect.top;
    setActiveWindow(win);
    e.preventDefault();
  }
  function onMove(e) {
    if (!dragging) return;
    const p = e.touches ? e.touches[0] : e;
    const nx = ox + (p.clientX - sx);
    const ny = oy + (p.clientY - sy);
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      win.style.left = Math.max(-win.offsetWidth + 60, Math.min(nx, window.innerWidth - 60)) + "px";
      win.style.top  = Math.max(0, Math.min(ny, window.innerHeight - 60)) + "px";
    });
  }
  function onUp() { dragging = false; if (rafId) cancelAnimationFrame(rafId); }
  titleBar.addEventListener("mousedown", onDown);
  document.addEventListener("mousemove", onMove);
  document.addEventListener("mouseup", onUp);
  titleBar.addEventListener("touchstart", onDown, { passive: false });
  document.addEventListener("touchmove", onMove, { passive: false });
  document.addEventListener("touchend", onUp);
}

/* ---------- Панель задач ---------- */
function addTaskbarButton(id) {
  const container = $("taskbar-windows");
  if (!container || container.querySelector(`[data-window="${id}"]`)) return;
  const win = $("window-" + id);
  const btn = document.createElement("button");
  btn.className = "taskbar-window-btn active";
  btn.dataset.window = id;
  btn.textContent = win.querySelector(".title-text").textContent;
  btn.addEventListener("click", () => {
    const w = $("window-" + id);
    if (w.style.display === "none") w.style.display = "flex";
    setActiveWindow(w);
  });
  container.appendChild(btn);
}
function removeTaskbarButton(id) {
  const container = $("taskbar-windows");
  if (!container) return;
  const btn = container.querySelector(`[data-window="${id}"]`);
  if (btn) btn.remove();
}

/* ---------- FAQ ---------- */
const faqData = [
  { q: "Что это за сайт?", a: "Официальный ретро-сайт AGoob1508, стилизованный под интерфейс Windows 95/98/2000/XP." },
  { q: "Кто автор сайта?", a: "Автор — AGoob1508, разработчик, музыкант и любитель ретро-компьютеров." },
  { q: "Почему сайт выглядит как Windows 95?", a: "Это ностальгия! Автору нравится эстетика старых ОС." },
  { q: "Где можно поиграть в ваши игры?", a: "Игры пока в разработке. Ссылки на GameJolt и Itch.io появятся позже." },
  { q: "Какие технологии использованы?", a: "Только HTML5, CSS3 и Vanilla JavaScript — без фреймворков и CDN." },
  { q: "Откуда звуки Windows?", a: "Звуки лежат в Assets/sounds — они были сгенерированы через Web Audio API." },
  { q: "Можно ли сменить тему?", a: "Да! Иконка 🎨 в трее или Настройки через Пуск. Доступны 95/98, 2000/ME и XP (а в декабре — ещё и новогодняя Snow)." },
  { q: "Что происходит при неправильном URL?", a: "Показывается синий экран смерти (BSOD) с кодом STOP: 0x0000007B." },
  { q: "Можно ли слушать музыку?", a: "Да! В трее иконка ♪ открывает плеер с 7 треками: CS 1.6, Half-Life 1 (3 трека) и The Neverhood (3 трека)." },
  { q: "Как связаться с автором?", a: "Ссылки на YouTube, X, Telegram, GameJolt, Itch.io, VK, Scratch и SoundCloud — в окне «О проекте»." }
];
function renderFAQ() {
  const container = $("faq-list");
  if (!container) return;
  faqData.forEach((item, i) => {
    const div = document.createElement("div");
    div.className = "faq-item";
    const q = document.createElement("div");
    q.className = "faq-question";
    q.innerHTML = `<span>${i + 1}. ${item.q}</span><span class="faq-arrow">▶</span>`;
    const a = document.createElement("div");
    a.className = "faq-answer";
    a.textContent = item.a;
    q.addEventListener("click", () => { div.classList.toggle("open"); Sounds.play("click"); });
    div.appendChild(q); div.appendChild(a);
    container.appendChild(div);
  });
}

/* ---------- Меню Пуск ---------- */
function initStartMenu() {
  const startBtn  = $("start-btn");
  const startMenu = $("start-menu");
  if (!startBtn || !startMenu) {
    console.warn("Start menu: элементы не найдены (#start-btn / #start-menu)");
    return;
  }

  function toggleMenu(e) {
    if (e) e.stopPropagation();
    const isOpen = startMenu.style.display === "flex";
    startMenu.style.display = isOpen ? "none" : "flex";
    if (!isOpen) Sounds.play("click");
  }

  startBtn.addEventListener("click", toggleMenu);

  document.addEventListener("click", (e) => {
    if (startMenu.style.display !== "flex") return;
    if (startMenu.contains(e.target)) return;
    if (startBtn.contains(e.target)) return;
    startMenu.style.display = "none";
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && startMenu.style.display === "flex") {
      startMenu.style.display = "none";
    }
  });

  /* Делегирование: клик по пунктам меню */
  startMenu.addEventListener("click", (e) => {
    const item = e.target.closest(".start-item");
    if (!item) return;
    const open   = item.dataset.open;
    const action = item.dataset.action;
    if (open) {
      openWindow(open);
      startMenu.style.display = "none";
    } else if (action === "shutdown") {
      startMenu.style.display = "none";
      showBSOD();
    }
  });
}

/* ---------- Роутинг + BSOD ---------- */
const validRoutes = isDecember
  ? ["about", "games", "faq", "settings", "newyear"]
  : ["about", "games", "faq", "settings"];

function handleRoute() {
  const hash = location.hash.replace(/^#\/?/, "") || "";
  if (hash === "") { hideBSOD(); return; }
  if (validRoutes.includes(hash)) { hideBSOD(); openWindow(hash); }
  else showBSOD();
}
function showBSOD() {
  if (!dom.bsod) return;
  dom.bsod.style.display = "flex";
  Sounds.play("error");
  let count = 10;
  if (dom.bsodCountdown) dom.bsodCountdown.textContent = count;
  clearInterval(bsodTimer);
  bsodTimer = setInterval(() => {
    count--;
    if (dom.bsodCountdown) dom.bsodCountdown.textContent = Math.max(count, 0);
    if (count <= 0) { clearInterval(bsodTimer); rebootFromBSOD(); }
  }, 1000);
}
function hideBSOD() {
  if (dom.bsod) dom.bsod.style.display = "none";
  clearInterval(bsodTimer);
}
function rebootFromBSOD() {
  hideBSOD();
  location.hash = "";
  document.querySelectorAll(".window").forEach(w => {
    w.style.display = "none";
    w.classList.remove("active");
  });
  const tw = $("taskbar-windows");
  if (tw) tw.innerHTML = "";
  openWindows.clear();
}

/* ---------- Звук / снег ---------- */
function toggleSound() {
  soundEnabled = !soundEnabled;
  localStorage.setItem("retro_sound", soundEnabled ? "1" : "0");
  if (dom.soundIcon) dom.soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
  if (!soundEnabled) Music.stop();
  else Sounds.play("click");
}
function toggleSnow() {
  if (!isDecember) return;
  snowEnabled = !snowEnabled;
  localStorage.setItem("retro_snow", snowEnabled ? "1" : "0");
  if (dom.snowBtn) dom.snowBtn.textContent = snowEnabled ? "Вкл" : "Выкл";
}

/* ---------- Снегопад ---------- */
function initSnow() {
  if (!isDecember) return;
  const canvas = dom.snowCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h;
  const flakes = [];
  const COUNT = 90;
  function resize() { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; }
  function makeFlake() {
    return {
      x: Math.random() * w, y: Math.random() * h,
      r: 1 + Math.random() * 2.2,
      vy: 0.4 + Math.random() * 1.1,
      vx: -0.3 + Math.random() * 0.6,
      a: 0.4 + Math.random() * 0.6
    };
  }
  function draw() {
    if (!snowEnabled || document.hidden) {
      if (!snowEnabled) ctx.clearRect(0, 0, w, h);
      requestAnimationFrame(draw);
      return;
    }
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + f.a + ")";
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      f.y += f.vy; f.x += f.vx;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      if (f.x < -4)  f.x = w + 4;
      if (f.x > w + 4) f.x = -4;
    }
    requestAnimationFrame(draw);
  }
  resize();
  window.addEventListener("resize", resize);
  for (let i = 0; i < COUNT; i++) flakes.push(makeFlake());
  draw();
}

/* ---------- Новогодние эффекты ---------- */
function playBells() {
  if (Sounds.play("chimes")) return;
  if (!soundEnabled) return;
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const notes = [523.25, 659.25, 783.99, 1046.50];
  notes.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = f;
    const t = ctx.currentTime + i * 0.35;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + 1.3);
  });
}
function playFireworks() {
  if (!Sounds.play("firecracker") && soundEnabled) {
    const ctx2 = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx2.createOscillator();
    const gain = ctx2.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(900, ctx2.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, ctx2.currentTime + 0.25);
    gain.gain.setValueAtTime(0.2, ctx2.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx2.currentTime + 0.3);
    osc.connect(gain); gain.connect(ctx2.destination);
    osc.start(); osc.stop(ctx2.currentTime + 0.32);
  }
  const canvas = document.createElement("canvas");
  canvas.className = "confetti-canvas";
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const colors = ["#ff3030", "#ffd700", "#40a0ff", "#40ff80", "#ff40c0", "#ffffff"];
  const parts = [];
  const cx = canvas.width / 2, cy = canvas.height / 2;
  for (let i = 0; i < 180; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 6;
    parts.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      size: 2 + Math.random() * 4,
      color: colors[(Math.random() * colors.length) | 0],
      life: 60 + Math.random() * 40,
      rot: Math.random() * Math.PI,
      vr: -0.2 + Math.random() * 0.4
    });
  }
  let frame = 0;
  function step() {
    frame++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of parts) {
      if (p.life <= 0) continue;
      alive = true;
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.12; p.vx *= 0.99;
      p.rot += p.vr; p.life--;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.min(1, p.life / 40);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.6);
      ctx.restore();
    }
    if (alive && frame < 200) requestAnimationFrame(step);
    else canvas.remove();
  }
  step();
}

/* ---------- Инициализация ---------- */
window.addEventListener("load", () => {
  dom.desktop        = $("desktop");
  dom.clock          = $("tray-clock");
  dom.countdown      = $("tray-ny-time");
  dom.player         = $("player");
  dom.playerTrack    = $("player-track");
  dom.playerTime     = $("player-time");
  dom.playerProgress = $("player-progress");
  dom.playerPlay     = $("player-play");
  dom.playerVolume   = $("player-volume");
  dom.playerList     = $("player-list");
  dom.startMenu      = $("start-menu");
  dom.startBtn       = $("start-btn");
  dom.bsod           = $("bsod");
  dom.bsodCountdown  = $("bsod-countdown");
  dom.soundIcon      = $("tray-sound");
  dom.snowBtn        = $("snow-toggle-btn");
  dom.snowCanvas     = $("snow-canvas");

  /* Очистка новогодних элементов вне декабря */
  if (!isDecember) {
    document.body.classList.add("not-december");
    document.querySelectorAll(
      '.desktop-icon[data-open="newyear"], .start-item[data-open="newyear"], .tray-ny, .taskbar-garland, option[value="newyear"], option[value="snow"]'
    ).forEach(el => el.remove());

    if (dom.snowBtn && dom.snowBtn.closest(".settings-row")) {
      dom.snowBtn.closest(".settings-row").remove();
    }
  }

  setTimeout(() => {
    const boot = $("boot-screen");
    if (boot) {
      boot.style.opacity = "0";
      boot.style.transition = "opacity 0.5s";
      setTimeout(() => { boot.style.display = "none"; }, 500);
    }
    applyTheme(currentTheme);
    applyWallpaper(currentWallpaper);
    if (dom.soundIcon) dom.soundIcon.textContent = soundEnabled ? "🔊" : "🔇";
    if (dom.snowBtn)   dom.snowBtn.textContent   = snowEnabled ? "Вкл" : "Выкл";
    updateClock();
    setInterval(updateClock, 1000);

    if (isDecember) {
      updateNewYearCountdown();
      setInterval(updateNewYearCountdown, 1000);
      initSnow();
    }

    renderFAQ();
    Music.init();
    Music.renderList();
    handleRoute();
    if (dom.playerVolume) dom.playerVolume.value = Music.volume;
    Sounds.play("open");
  }, 2200);
});

document.addEventListener("DOMContentLoaded", () => {
  if (!isDecember) document.body.classList.add("not-december");

  /* Иконки */
  document.querySelectorAll(".desktop-icon").forEach(icon => {
    const open = () => { const id = icon.dataset.open; if (id) openWindow(id); };
    icon.addEventListener("dblclick", open);
    icon.addEventListener("click", (e) => { if (e.detail === 2) open(); });
    icon.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
  });

  /* Окна */
  document.querySelectorAll(".window").forEach(win => {
    makeDraggable(win);
    const id = win.dataset.window;
    const btnMin = win.querySelector(".btn-min");
    const btnClose = win.querySelector(".btn-close");
    if (btnMin)   btnMin.addEventListener("click", () => minimizeWindow(id));
    if (btnClose) btnClose.addEventListener("click", () => closeWindow(id));
    win.addEventListener("mousedown", () => setActiveWindow(win));
  });

  /* Настройки */
  const themeSelect = $("theme-select");
  if (themeSelect) {
    themeSelect.value = currentTheme;
    themeSelect.addEventListener("change", (e) => {
      applyTheme(e.target.value); Sounds.play("click");
    });
  }
  const wpSelect = $("wallpaper-select");
  if (wpSelect) {
    wpSelect.value = currentWallpaper;
    wpSelect.addEventListener("change", (e) => {
      applyWallpaper(e.target.value); Sounds.play("click");
    });
  }
  const soundBtn = $("sound-toggle-btn");
  if (soundBtn) soundBtn.addEventListener("click", toggleSound);
  const snowBtn = $("snow-toggle-btn");
  if (snowBtn) snowBtn.addEventListener("click", toggleSnow);

  /* Трей */
  $("tray-sound").addEventListener("click", toggleSound);
  $("tray-music").addEventListener("click", () => {
    const isVisible = dom.player.style.display === "block";
    dom.player.style.display = isVisible ? "none" : "block";
    if (!isVisible) Music.renderList();
  });
  $("tray-theme").addEventListener("click", () => {
    const themes = isDecember
      ? ["win95", "win2000", "winxp", "newyear"]
      : ["win95", "win2000", "winxp"];
    applyTheme(themes[(themes.indexOf(currentTheme) + 1) % themes.length]);
    Sounds.play("click");
  });

  /* Плеер */
  $("player-close").addEventListener("click", () => { dom.player.style.display = "none"; });
  $("player-play").addEventListener("click", () => {
    if (Music.playing) {
      Music.audio.pause(); Music.playing = false; Music.updatePlayButton();
    } else {
      if (Music.currentIndex === -1) Music.play(0);
      else { Music.audio.play().catch(() => {}); Music.playing = true; Music.updatePlayButton(); }
    }
  });
  $("player-stop").addEventListener("click", () => Music.stop());
  $("player-next").addEventListener("click", () => Music.next());
  $("player-prev").addEventListener("click", () => Music.prev());

  const volume = $("player-volume");
  if (volume) {
    volume.addEventListener("input", (e) => {
      Music.volume = Number(e.target.value);
      localStorage.setItem("retro_volume", String(Music.volume));
      if (Music.audio) Music.audio.volume = Music.volume / 100;
    });
  }

  const progressBar = $("player-progress-bar");
  if (progressBar) {
    progressBar.addEventListener("click", (e) => {
      if (!Music.audio || !Music.audio.duration) return;
      const rect = progressBar.getBoundingClientRect();
      Music.audio.currentTime = ((e.clientX - rect.left) / rect.width) * Music.audio.duration;
    });
  }

  /* Новогодние кнопки */
  const fwBtn = $("ny-fireworks");
  const bellsBtn = $("ny-bells");
  if (fwBtn) fwBtn.addEventListener("click", playFireworks);
  if (bellsBtn) bellsBtn.addEventListener("click", playBells);

  /* BSOD */
  $("bsod-reboot").addEventListener("click", rebootFromBSOD);

  /* Hash */
  window.addEventListener("hashchange", handleRoute);

  initStartMenu();

  /* Перехват ссылок с неверным hash */
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (link && link.getAttribute("href") && link.getAttribute("href").startsWith("#")) {
      const route = link.getAttribute("href").replace(/^#\/?/, "");
      if (route && !validRoutes.includes(route)) {
        e.preventDefault();
        showBSOD();
      }
    }
  });
});
