# Православни црквени календар 2027 (Orthodox Calendar 2027)

A complete, dependency-free, PWA-ready web application for the **2027 Serbian Orthodox Church (Српска православна црква)** liturgical calendar. Built with the archival parchment, rubric crimson, Byzantine gold, and slate blue aesthetic of the 2027 print wall calendar, it displays every day of the year with New Style (Gregorian) and Old Style (Julian) dates, saints and feasts, fasting rules, patron-saint days (крсне славе), Scripture readings, folk customs, and curated Serbian monastery frescoes.

[Православни календар 2027 — Фреске (PDF за штампу, €7,90)](https://gum.co/u/m8vd81yn)

![License](https://img.shields.io/badge/license-MIT-9E1B1B)
![PWA](https://img.shields.io/badge/PWA-enabled-3B5978)
![Dependencies](https://img.shields.io/badge/dependencies-none-B59449)
![Year](https://img.shields.io/badge/calendar-2027-7A1414)

![Православни црквени календар 2027](assets/screenshot.png)

---

## Features

### Calendar & Views
- **Monthly Wall Calendar (`Месеци`)**: All 12 months of 2027 with New Style (Gregorian) and Old Style (Julian) dates, red-letter feasts (`Црвено слово`), Memorial Saturdays (`Задушнице`), Pascha (**2 May 2027**), Krsne slave markers (`☩`), and monthly fasting & slava summaries.
- **Year-at-a-Glance Poster (`Година`)**: Compact 12-month overview highlighting fasting seasons, major feasts, Pascha, and Memorial Saturdays; click any month or day to jump straight into details.
- **Curated Serbian Monastery Frescoes**: Twelve 16:9 monthly frescoes from Sopoćani, Visoki Dečani, Mileševa, Patriarchate of Peć, Studenica, and Gračanica, framed in double gold rules with a one-click show/hide toggle (`Фреске`).
- **Saint of the Day Strip**: Highlights today's liturgical entry during 2027 (or the upcoming focal feast) with quick links to jump to the calendar cell or open the full day modal.

### 2027 Fasting Rules & Tracker
All 365 days follow the Serbian Orthodox Church fasting calendar for 2027, represented by seven custom liturgical SVG icons:

| Category | Serbian | Days |
|---|---|---:|
| Fast-free | Разрешено (мрс) | 179 |
| On water (no oil) | На води | 83 |
| Oil & wine | На уљу | 60 |
| Fish, oil & wine | Риба | 30 |
| Dairy & eggs (Cheesefare week) | Бели мрс | 7 |
| Wine, no oil | На вину | 3 |
| Strict abstinence | Уздржање | 3 |
| **Total** | | **365** |

- **Major Fasts of 2027 (`Постови 2027`)**:
  - **Great Lent** (`Велики пост`): 15 Mar – 1 May 2027
  - **Apostles’ Fast** (`Петровски пост`): 28 Jun – 11 Jul 2027
  - **Dormition Fast** (`Госпојински пост`): 14 – 27 Aug 2027
  - **Nativity Fast** (`Божићни пост`): 28 Nov 2027 – 6 Jan 2028
- **Fast-Free Weeks (`Трапаве седмице`)**: Nativity season (7–17 Jan), Publican & Pharisee (22–28 Feb), Bright Week (3–8 May), and Pentecost Week (21–27 Jun).

### Interactive Tools
- **Script & Language Controls**: Instant switching between Serbian Cyrillic (`Ћир`) and Serbian Latin (`Lat`), plus a toggle for English feast and saint names (`EN`). Preferences persist in `localStorage`.
- **Smart Search**: Diacritic-insensitive search (`c` ↔ `č`/`ć`, `s` ↔ `š`, `z` ↔ `ž`, `dj` ↔ `đ`) across Cyrillic, Latin, and English saint and feast names with instant dropdown results and calendar highlighting.
- **Krsne Slave Selector (`Крсне славе · избор`)**: Quick-jump dropdown for 18 major Serbian patron-saint days.
- **Personal Slava Tracker (`Моје славе`)**: Add and manage family & friends' Krsne slave locally in your browser (`localStorage`).
- **Day Detail Modal**: Accessible dialog with Old Style date, feast/slava badges, detailed fasting rules, Scripture readings, feast descriptions, and folk customs.
- **RFC 5545 `.ics` Export**: One-click export (`pravoslavni-kalendar-2027.ics`) of all 365 days as all-day events for Google Calendar, Apple Calendar, Thunderbird, and Outlook, matching the active Cyrillic/Latin script.
- **Themes, Responsive Layout & Print**: Light (Parchment) and Dark (Vigil) themes, responsive mobile agenda list view, sticky month navigation with scroll-spy, and a clean A4 print stylesheet.
- **Offline PWA Support**: Installable Progressive Web App with offline caching via Service Worker (`sw.js`).

---

## Getting Started

No build step, no npm dependencies, and no external CDN requests are required.

```bash
git clone https://github.com/Vojislav77/orthodox-calendar-2027.git
cd orthodox-calendar-2027
```

Open `index.html` directly in any modern browser, or serve the folder over HTTP (required for PWA / offline service worker registration):

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `T` | Toggle Light (Parchment) / Dark (Vigil) theme |
| `P` | Print calendar |
| `D` | Jump to today (or 1 January 2027) |
| `E` | Export `pravoslavni-kalendar-2027.ics` |
| `Esc` | Close modal, search dropdown, or highlights |
| `Enter` / `Space` | Open focused calendar day |
| `←` `→` `↑` `↓` | Move between days when a calendar cell is focused |

---

## Project Structure

```text
orthodox-calendar-2027/
├── index.html                 # Main HTML document
├── styles.css                 # Themes, responsive grid, print stylesheet
├── app.js                     # Rendering, search, modal, .ics export, localStorage
├── data/
│   └── calendar-2027.js       # Verified 365-day 2027 liturgical dataset
├── assets/
│   ├── fonts/                 # Self-hosted Playfair Display & Noto Serif
│   ├── frescoes/              # 16:9 Serbian monastery frescoes (00–12)
│   └── screenshot.png         # Preview screenshot for GitHub
├── manifest.json              # PWA web app manifest
├── sw.js                      # Service worker for offline caching
├── favicon.svg                # Rosette vector favicon
├── LICENSE                    # MIT License
└── README.md
```

---

## Browser Support

Targets modern evergreen browsers:
- Chrome / Edge 100+
- Firefox 100+
- Safari 16+
- Modern Android and iOS browsers

---

## Data Sources, Credits & Disclaimer

- **Liturgical Calendar Data**: Based on the Serbian Orthodox Church calendar for 2027 (`Svetosavlje.org`). Old Style dates reflect the Julian calendar (13-day difference in 2027).
- **Frescoes**: Sourced from **BLAGO Fund** (CC BY 4.0) and **Wikimedia Commons** (Public Domain / CC).
- **Disclaimer**: This application is an informational reference tool, not an official liturgical publication. Fasting rules are general; for personal fasting practice, exceptions, and liturgical questions, please consult your parish priest.

---

## License

The source code of this project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.  
Fresco photography remains under its respective licenses (**BLAGO Fund — CC BY 4.0** and **Wikimedia Commons**).

---

## Contributing

Contributions are welcome! Feel free to open an issue or pull request for:
- Corrections to saints, feasts, Scripture readings, or fasting rules
- Additional liturgical notes and folk customs
- Accessibility, print layout, or localization improvements

---

**Made with ❤️ for the Orthodox Christian community.**
