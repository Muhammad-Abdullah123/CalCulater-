# CALCIFY — Smart Calculator

**Calculate Smarter. Work Faster.**

CALCIFY is a responsive browser-based calculator built with **HTML5, CSS3, and Vanilla JavaScript**. It combines a premium obsidian-black interface, neon-green crystal-glass styling, accurate arithmetic, keyboard controls, and a persistent calculation history.

The project is intentionally lightweight: the calculator interface and logic do not depend on a frontend framework or a third-party calculation library.

---

## Project Status

| Area | Status |
|---|---|
| Core arithmetic | Implemented |
| Operator precedence and parentheses | Implemented |
| Safe expression parser | Implemented — no `eval()` or `Function()` |
| Live calculation preview | Implemented |
| Keyboard support | Implemented |
| Calculation history | Implemented with local storage |
| Responsive layout | Designed for screens from 320px |
| Light and dark themes | Implemented |
| Automated parser tests | Test suite included |
| Production build | Available through Vite |

> The automated test and build commands are provided below. Run them in your local environment before describing a release as verified.

## Features

- **Arithmetic:** addition, subtraction, multiplication, division, decimals, negative values, and percentage calculations.
- **Correct precedence:** evaluates expressions such as `10 + 5 × 2` as `20`, and supports parentheses.
- **Safe calculation engine:** a custom tokenizer and recursive-descent parser; user input is never passed to JavaScript `eval()` or `Function()`.
- **Live preview:** displays the calculated result as a valid expression is entered.
- **Input handling:** supports clear, delete, decimal validation, operator replacement, and positive/negative toggling.
- **Keyboard controls:** enter numbers and operators, calculate with Enter, delete with Backspace, and clear with Escape.
- **Calculation history:** stores recent calculations in `localStorage`; select an entry to reuse its result.
- **Copy result:** copy the displayed answer to the clipboard.
- **Theme switcher:** choose between the default dark neon theme and a light emerald theme.
- **Sound feedback:** optional synthesized button sounds using the Web Audio API.
- **Accessible interaction:** semantic controls, descriptive labels, live display announcements, focus states, and reduced-motion support.

## Design System

The default theme uses an obsidian-black foundation with restrained neon-green accents and translucent glass surfaces.

| Design role | Color |
|---|---|
| Background | `#050706` |
| Dark surface | `#0C1410` |
| Glass base | `#17231B` |
| Neon green | `#39FF14` |
| Soft neon | `#A5FF80` |
| Crystal white | `#D9FFE0` |
| Border green | `#263A2C` |
| Operator surface | `#122B1A` |
| Bright accent | `#1CFF78` |

**Typography:** Outfit for interface text and JetBrains Mono for calculator values.

## Technology Stack

- **HTML5** — semantic page structure
- **CSS3** — custom properties, Grid, Flexbox, glassmorphism, responsive layouts, and motion effects
- **Vanilla JavaScript (ES modules)** — calculator state, input handling, and UI interactions
- **Vite** — local development server and production build
- **Node.js test runner** — automated parser tests
- **Web Audio API** — optional interface sound feedback
- **localStorage** — saved theme, sound preference, and calculation history

## Project Structure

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

## Getting Started

### Prerequisites

- Node.js **20.19.0 or newer**
- npm
- A modern browser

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

Open the local URL printed by Vite (the configured port is **3000**).

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the calculator parser unit tests |
| `npm run check` | Check JavaScript files for syntax errors |

## Keyboard Shortcuts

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

## Testing

Run the automated tests and syntax checks before submitting changes:

```bash
npm test
npm run check
npm run build
```

The parser test suite covers:

- Basic arithmetic and operator precedence
- Parentheses and negative values
- Decimal precision
- Percentage calculations
- Division-by-zero and invalid-expression handling
- Input helpers for digits, decimals, operators, deletion, and sign changes
- Live preview and display formatting

### Suggested manual QA

- Try the calculator at desktop, tablet, and mobile widths, including 320px.
- Test every keypad button and the supported keyboard shortcuts.
- Refresh the page and confirm saved history and preferences behave as expected.
- Check both themes and verify that the display remains readable.
- Test clipboard behavior in a secure browser context (HTTPS or localhost).

## Deployment

This is a static frontend application and can be deployed to services such as **Vercel**, **Netlify**, or **GitHub Pages**.

For Vercel or Netlify, use:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Install command:** `npm install`

No backend or environment variables are required for the calculator's core functionality.

## Roadmap

Potential future enhancements:

- Scientific calculator mode
- Memory functions (MC, MR, M+, M−)
- Export calculation history
- Additional keyboard-accessible scientific operations
- More display and accessibility preferences

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make a focused change.
4. Run `npm test`, `npm run check`, and `npm run build`.
5. Open a pull request with a clear summary and testing notes.

## License

No license file is currently included. Add a license before presenting the project as open source for reuse.

---

**Built as a frontend development project to demonstrate responsive UI engineering, accessible interactions, and safe JavaScript calculation logic.**
