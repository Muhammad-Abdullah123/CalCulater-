<!--
  CALCIFY — Smart Calculator
  README designed around the project's obsidian-black + neon-green identity.
-->

<div align="center">

# <span style="color:#39FF14">CALCIFY</span> — Smart Calculator

### Calculate Smarter. Work Faster.

A responsive, keyboard-friendly calculator with a custom safe expression parser, live previews, and persistent calculation history — wrapped in an obsidian-black interface with neon-green crystal-glass details.

<br />

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111111)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-20.19%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

[Explore the code](https://github.com/Muhammad-Abdullah123/CalCulater-) · [Report an issue](https://github.com/Muhammad-Abdullah123/CalCulater-/issues)

</div>

---

## ✦ Overview

**CALCIFY** is a lightweight, browser-based calculator built with HTML5, CSS3, and Vanilla JavaScript. It is designed to feel like a polished product rather than a default keypad: clear visual hierarchy, responsive layouts, subtle glass effects, keyboard interaction, and useful calculation history.

The calculation engine uses a custom tokenizer and recursive-descent parser. Expressions are evaluated without JavaScript `eval()` or `Function()`.

> **Design signature:** Obsidian black · Electric neon green · Crystal-glass surfaces · Crisp monospaced values

## ◈ At a glance

| Capability | Details |
|---|---|
| Arithmetic | Addition, subtraction, multiplication, division, decimals, percentages |
| Expression handling | Operator precedence, parentheses, negative values |
| Calculation engine | Custom safe parser; no `eval()` or `Function()` |
| Live feedback | Real-time expression preview and formatted result |
| Input methods | On-screen keypad and keyboard shortcuts |
| History | Recent calculations saved in browser `localStorage` |
| Personalization | Dark/light theme and optional sound feedback |
| Convenience | Copy result, clear/delete, reuse a history entry |
| Accessibility | Semantic controls, labels, focus states, live announcements, reduced-motion support |
| Responsive UI | Layout designed for narrow mobile screens through desktop |

## ✧ Interface & visual direction

CALCIFY uses a dark, high-contrast visual system with restrained neon accents.

| Design token | Value | Purpose |
|---|---|---|
| Obsidian | `#050706` | Main background |
| Dark surface | `#0C1410` | Calculator surface |
| Glass base | `#17231B` | Translucent control foundation |
| Electric green | `#39FF14` | Primary accent |
| Soft neon | `#A5FF80` | Secondary highlight |
| Crystal white | `#D9FFE0` | Bright text and highlights |
| Border green | `#263A2C` | Subtle boundaries |
| Operator green | `#122B1A` | Operator controls |
| Bright accent | `#1CFF78` | Active details |

**Typography:** Outfit for interface text and JetBrains Mono for calculator values.

### Screenshots

Add current screenshots here when available. Suggested captures:
- Main calculator on desktop
- Calculation history panel
- Responsive mobile layout
- Light theme

<!--
Example:
![CALCIFY desktop preview](./assets/screenshots/calculator-desktop.png)
-->

## ⚡ Features

### Calculation
- Addition, subtraction, multiplication, and division
- Decimal and percentage calculations
- Negative number support and sign toggle
- Standard operator precedence and parentheses
- Real-time calculation preview
- Friendly handling of invalid expressions and division by zero
- Number formatting for readable results

### Input & productivity
- **AC** clears the current calculation
- **DEL** removes the last entered character
- Keyboard support for numbers and operators
- Enter or = evaluates the expression
- Backspace deletes; Escape clears
- Copy the displayed result
- Select a history entry to reuse its result

### Personalization & usability
- Dark and light themes
- Optional synthesized button sound with mute control
- Recent calculation history persisted in `localStorage`
- Responsive layout and mobile history drawer
- Accessible labels, focus indicators, and reduced-motion support

## ⌨ Keyboard shortcuts

| Key | Action |
|---|---|
| `0–9` | Enter a number |
| `+` | Addition |
| `-` | Subtraction |
| `*` | Multiplication |
| `/` | Division |
| `.` | Decimal point |
| `%` | Percentage |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete the last entry |
| `Escape` | Clear the calculator |

## 🧩 Built with

| Technology | Role |
|---|---|
| HTML5 | Semantic structure and accessible controls |
| CSS3 | Responsive layout, custom properties, glassmorphism, transitions |
| Vanilla JavaScript | Calculator state, input handling, and UI behavior |
| JavaScript ES Modules | Separation of parser, interface, and sound logic |
| Vite | Development server and production bundling |
| Node.js test runner | Automated parser tests |
| Web Audio API | Optional sound feedback |
| localStorage | Calculation history and user preferences |

No frontend framework or external calculation library is required.

## 🗂 Project structure

```text
CalCulater-/
├── index.html
├── package.json
├── css/
│   └── style.css
├── js/
│   ├── parser.js
│   ├── parser.test.js
│   ├── script.js
│   └── sound.js
├── assets/
│   └── icons/
│       └── calcify-logo.svg
└── README.md
```

## 🚀 Run locally

### Requirements

- Node.js **20.19.0 or newer**
- npm
- A modern web browser

### 1. Clone the repository

```bash
git clone https://github.com/Muhammad-Abdullah123/CalCulater-.git
cd CalCulater-
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local address printed by Vite. The development server is configured to use port **3000**.

## 🛠 Available scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates the production bundle in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm test` | Runs the parser unit tests |
| `npm run check` | Checks JavaScript files for syntax errors |

## 🧪 Quality checks

Run the following before submitting changes:

```bash
npm test
npm run check
npm run build
```

The parser test suite is intended to cover arithmetic, operator precedence, parentheses, negative numbers, decimal precision, percentages, invalid expressions, division-by-zero handling, and input helpers.

### Manual QA checklist

- [ ] Test each arithmetic operator and keypad control.
- [ ] Verify precedence, parentheses, decimals, percentages, and negative values.
- [ ] Confirm invalid expressions and division by zero are handled safely.
- [ ] Test all documented keyboard shortcuts.
- [ ] Check copy, theme, sound, and history interactions.
- [ ] Refresh the browser and verify saved history and preferences.
- [ ] Check the layout at mobile, tablet, and desktop widths, including 320px.
- [ ] Check focus visibility and reduced-motion behavior.

## 🌐 Deployment

CALCIFY is a static frontend application and can be deployed to Vercel, Netlify, or GitHub Pages.

| Setting | Value |
|---|---|
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `dist` |

The calculator's core functionality does not require a backend or environment variables.

## 🧭 Development roadmap

Ideas for future iterations:

- Scientific calculator mode
- Memory controls (MC, MR, M+, M−)
- Exportable calculation history
- More display and accessibility preferences
- Additional mathematical functions

## 🤝 Contributing

Contributions and thoughtful suggestions are welcome.

1. Fork the repository.
2. Create a focused branch: `git checkout -b feature/your-feature`.
3. Make your changes.
4. Run `npm test`, `npm run check`, and `npm run build`.
5. Open a pull request with a clear description and testing notes.

## 📄 License

No license file is currently included in this repository. Until a license is added, reuse and redistribution are not granted by an open-source license.

---

<div align="center">

### Built with focus on clean frontend engineering.

**CALCIFY** · Calculate Smarter. Work Faster.

Created by [Muhammad Abdullah](https://github.com/Muhammad-Abdullah123)

[Back to top](#calcify--smart-calculator)

</div>
