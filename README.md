# CALCIFY — Smart Calculator

**Calculate Smarter. Work Faster.**

CALCIFY is a modern, responsive, fully functional calculator web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** — no React, Vue, Angular, Bootstrap, or external calculator libraries. It features a neon-green glassmorphism design system, a safe recursive-descent math parser (zero `eval()` / `Function()`), real-time expression preview, full keyboard support, Web Audio tactile sound feedback, light/dark themes, clipboard copy, and persistent calculation history.

---

## Features

- **Core & Compound Arithmetic**: Addition (`+`), subtraction (`−`), multiplication (`×`), division (`÷`), decimals, negative numbers (`+/−`), and contextual percentages (`%`).
- **Standard Operator Precedence**: Correctly evaluates multi-step expressions (`10 + 5 × 2 = 20`) and supports parentheses.
- **Safe Expression Parser**: Custom tokenizer and recursive-descent parser in `js/parser.js` — never uses JavaScript `eval()` or `Function()`.
- **Floating-Point Precision Normalization**: Cleans IEEE-754 display artifacts (`0.1 + 0.2 = 0.3`, `0.3 − 0.1 = 0.2`).
- **Real-Time Calculation Preview**: Updates the live result preview while typing any valid expression.
- **Input Safeguards & Friendly Errors**: Prevents multiple decimals in one number, replaces consecutive operators cleanly, and displays friendly messages for division by zero or invalid expressions.
- **Full Keyboard Support**: Supports digits, operators, decimal, Enter/`=`, Backspace, Escape, and `%` while preventing unwanted browser shortcuts.
- **Persistent History Panel**: Saves completed calculations in `localStorage`. Click any entry to reuse its result, or clear all entries at once. Responsive side panel on desktop; smooth slide-up drawer on mobile.
- **Copy to Clipboard**: One-click result copy with visual confirmation and fallback support.
- **Light & Dark Themes**: Neon-green dark glassmorphism theme by default, plus a crisp high-contrast emerald light theme toggle persisted in `localStorage`.
- **Tactile Sound Feedback**: Lightweight Web Audio API click tones with a persistent mute toggle (zero external audio files).
- **Accessible & Reduced-Motion Ready**: Semantic HTML, ARIA live regions and labels, visible focus indicators, high contrast, and `prefers-reduced-motion` support.
- **Responsive Down to 320px**: Fluid CSS Grid and Flexbox layout with zero horizontal scrolling on desktops, laptops, tablets, and small mobile phones.

---

## Color Palette (Dark Theme)

| Role | Hex |
|---|---|
| Background / Void | `#050706` |
| Dark Surface | `#0C1410` |
| Glass Base | `#17231B` |
| Neon Green | `#39FF14` |
| Soft Neon | `#A5FF80` |
| Crystal White | `#D9FFE0` |
| Border Green | `#263A2C` |
| Operator | `#122B1A` |
| Bright Accent | `#1CFF78` |

Typography uses **Outfit** for UI and headings paired with **JetBrains Mono** (`tabular-nums`) for crisp, right-aligned numerals.

---

## Technologies Used

- **HTML5** — Semantic markup and accessible controls
- **CSS3** — CSS custom properties, glassmorphism (`backdrop-filter`), Grid/Flexbox, responsive media queries, and compositor-only animations
- **Vanilla JavaScript (ES6+)** — Modular parser, audio feedback, DOM controller, and `localStorage` persistence
- **Web Audio API** — Synthesized tactile button feedback
- **Google Fonts** — `Outfit` and `JetBrains Mono`

---

## Screenshots

| Desktop (Dark Neon Glass) | Desktop (Light Mode) | Mobile (390×844) |
|---|---|---|
| _Add screenshot here_ | _Add screenshot here_ | _Add screenshot here_ |

---

## Project Folder Structure

```text
calcify/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── parser.js        # Safe recursive-descent math parser & input helpers
│   ├── parser.test.js   # Unit tests for arithmetic, precedence & edge cases
│   ├── sound.js         # Web Audio tactile click feedback
│   └── script.js        # DOM controller, keyboard events & history persistence
├── assets/
│   └── icons/
│       └── calcify-logo.svg
└── README.md
```

---

## Getting Started

### Prerequisites

- Any modern web browser (Chrome, Firefox, Edge, Safari)
- Optional: **Node.js** (to run the included unit tests or local dev server)

### Run Locally

1. Clone or download the project repository.
2. Because the app uses ES modules (`<script type="module">`), serve it over HTTP rather than opening `file://`:
   - Using Vite (if installed): `npm run dev`
   - Or using Python: `python3 -m http.server 3000`
   - Or using VS Code **Live Server** extension
3. Open `http://localhost:3000` in your browser.

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `0`–`9` | Enter digits |
| `+` | Addition |
| `-` | Subtraction |
| `*` | Multiplication |
| `/` | Division |
| `.` | Decimal point |
| `%` | Percentage |
| `Enter` / `=` | Calculate result |
| `Backspace` | Delete last character / operator |
| `Escape` | Clear all (or close history drawer on mobile) |

---

## Testing & Quality Assurance

Run the automated unit test suite for the safe math parser and input sanitizers:

```bash
node --test js/parser.test.js
```

### Verified Test Cases

| Expression | Expected | Result |
|---|---|---|
| `25 + 15` | `40` | Passed |
| `100 − 35` | `65` | Passed |
| `12 × 8` | `96` | Passed |
| `144 ÷ 12` | `12` | Passed |
| `10 ÷ 0` | Friendly error (`Cannot divide by zero`) | Passed |
| `5.5 + 2.5` | `8` | Passed |
| `0.1 + 0.2` | `0.3` | Passed |
| `10 + 5 × 2` | `20` | Passed |
| `200 + 10%` | `220` | Passed |
| `10 × (−3)` | `−30` | Passed |
| `5.5.2` (duplicate decimal) | `5.52` | Passed |
| `10 +` then `×` (consecutive ops) | `10 ×` | Passed |

Additional checks performed:
- Keyboard entry, `Backspace`, and `Escape` shortcuts
- Long number auto-scaling and horizontal scroll containment
- Zero horizontal overflow at `1440px`, `390px`, and `320px` viewports
- Light and dark theme contrast parity
- Calculation history creation, reuse, reload persistence, and clearing

---

## Future Improvements

- Scientific mode toggle (trigonometry, powers, square root, logarithms)
- Memory keys (`MC`, `MR`, `M+`, `M−`)
- Keyboard-navigable parenthesis buttons on the keypad
- Unit and currency conversion drawer
- Export calculation history to CSV or text
