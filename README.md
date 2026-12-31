# 🖥️ AGoob1508 — Official Website

A personal retro website for **AGoob1508**, styled after the interface of
Windows 95 / 98 / 2000 / ME / XP. Handcrafted with pure
HTML5 + CSS3 + Vanilla JavaScript — **no frameworks, no CDN,
no external resources**. Features a New Year theme, snowfall, a 7-track
music player and a BSOD.

🌐 **Demo:** https://<your-username>.github.io/retro-windows-site/

---

## 📂 Project Structure

    retro-windows-site/
    ├── index.html          — markup of the desktop, windows, BSOD
    ├── styles.css          — win95 / win2000 / winxp / newyear themes
    ├── scripts.js          — routing, drag&drop, sounds, music, clock
    ├── README.md           — this file
    │
    └── Assets/
        ├── fonts/
        │   └── fonts.ttf              — local font (no CDN)
        │
        ├── images/
        │   ├── christmas-tree.png     — "Happy New Year!" icon
        │   ├── snowman.png            — snowman in the New Year window
        │   ├── icon_about.png         — "About" icon
        │   ├── icon_faq.png           — "FAQ" icon
        │   ├── icon_games.png         — "Games" icon
        │   ├── icon_main.png          — backup icon
        │   ├── icon.png               — 64×64 favicon
        │   ├── logo.png               — AGoob1508 Production logo
        │   ├── menu.png               — Start button icon (34×34)
        │   ├── windows-95-98.png      — Teal wallpaper
        │   ├── windows-2000-me.png    — 2000/ME wallpaper
        │   └── windows-xp.png         — Bliss wallpaper
        │
        ├── music/
        │   ├── track_cs16.mp3         — Counter-Strike 1.6
        │   ├── track_hl1-1.mp3        — Half-Life: Credits Closing Theme
        │   ├── track_hl1-2.mp3        — Half-Life: Adrenaline Horror
        │   ├── track_hl1-3.mp3        — Half-Life: Valve Theme
        │   ├── track_neverhood-1.mp3  — The Neverhood: Olley Oxen Free
        │   ├── track_neverhood-2.mp3  — The Neverhood: Everybody Way Oh!
        │   └── track_neverhood-3.mp3  — The Neverhood: Rock N' Roll Dixie
        │
        └── sounds/
            ├── chimes.wav             — chimes
            ├── click.wav              — click
            ├── error.wav              — error (BSOD)
            ├── firecracker.wav        — firecracker
            └── open.wav               — window opening

---

## 🚀 Running

1. Download the project folder.
2. Open `index.html` in Chrome / Firefox / Edge / Safari.
3. Wait for the loading screen (~2 seconds).
4. Done — the Windows desktop is in front of you.

> **Tip:** for sounds and fonts to work reliably, run it via a local server:
> `python -m http.server 8000` → `http://localhost:8000/`.
> On GitHub Pages everything works right away.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🪟 **4 themes** | Windows 95/98, 2000/ME, XP (Luna), 🎄 New Year (Snow) |
| 🖼️ **Wallpapers** | Teal, Blue, Bliss, Snow + auto-switching per theme |
| 🖱️ **Drag & drop** | Windows are dragged by their title bar (mouse + touch) |
| 📌 **Taskbar** | Start menu, window buttons, garland, tray, clock |
| 📋 **Start Menu** | About, Games, FAQ, 🎄 Happy New Year!, Settings, "Shut down" → BSOD |
| ❓ **FAQ** | 10 questions and answers as an accordion |
| 💀 **BSOD** | On an invalid URL (`#/404`, `#/foo`) — blue screen with a 10-second timer |
| 🎵 **Player** | Winamp-style, 7 tracks grouped by: CS 1.6, Half-Life 1 (3), The Neverhood (3) |
| 🔊 **Sounds** | click, error, open, chimes, firecracker — from `Assets/sounds/` |
| 🎄 **New Year** | Snowfall (canvas), tree, snowman, garlands, chimes, firecracker, New Year countdown |
| 💾 **localStorage** | Theme, wallpaper, sound, snow, volume are saved between sessions |
| 📱 **Responsiveness** | Works on tablets and narrow screens |
| 🖋️ **Font** | Local `Assets/fonts/fonts.ttf` via `@font-face` + fallback |

---

## 🗺️ Routing (hash)

| URL | What opens |
|---|---|
| `#/` or no hash | Desktop |
| `#/about` | "About" window |
| `#/games` | "Games" window |
| `#/faq` | "FAQ" window |
| `#/settings` | "Settings" window |
| `#/newyear` | "Happy New Year!" window |
| anything else (`#/404`, `#/foo`) | 💀 **BSOD** |

---

## 🛠️ Technologies

- **HTML5** — semantic markup, no table-based layout.
- **CSS3** — CSS variables for themes, gradients, `border-style`,
  `box-shadow`, `image-rendering: pixelated`, retro scrollbars.
- **Vanilla JavaScript (ES6+)** — no dependencies:
  - Routing via `location.hash`
  - Drag & drop (`mousedown`/`mousemove`/`mouseup` + touch) with `requestAnimationFrame`
  - `Audio` API for sounds and music, Web Audio API for chimes/firecracker (fallback)
  - Canvas 2D for snowfall and confetti
  - `localStorage` for settings
  - `setInterval` for the clock and New Year countdown

---

## 👤 Author

**AGoob1508**

- 🎮 GameJolt: [gamejolt.com/@agoob1508](https://gamejolt.com/@agoob1508)
- ✈️ Telegram: [t.me/agoob1508_live](https://t.me/agoob1508_live)
- ▶️ YouTube: [youtube.com/@AGoob1508](https://www.youtube.com/@AGoob1508)
- 🐦 X (Twitter): [x.com/agoob1508_alt](https://x.com/agoob1508_alt)
- 🟦 VKontakte: [m.vk.ru/agoob1508](https://m.vk.ru/agoob1508)
- 🐱 Scratch: [scratch.mit.edu/users/AGoob1508](https://scratch.mit.edu/users/AGoob1508/)
- 🎧 SoundCloud: [soundcloud.com/agoob1508](https://soundcloud.com/agoob1508)
- 🕹️ Itch.io: [agoob1508.itch.io](https://agoob1508.itch.io/)

---

## 📝 License

The code is free — do whatever you want. Icons, sounds and music
are used for informational/nostalgic purposes; the rights to the original
tracks belong to their authors (Zak Belica, Kelly Bailey, Terry Scott Taylor, etc.).

---

*Made with nostalgia for the 90s and early 2000s.*
