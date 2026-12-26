/**
 * CALCIFY — Smart Calculator Main Controller
 * Pure Vanilla JavaScript (ES6+), zero frameworks or eval().
 */

import {
  ASCII_TO_DISPLAY_OP,
  DISPLAY_TO_ASCII_OP,
  appendDecimal,
  appendDigit,
  appendOperator,
  appendPercent,
  deleteLast,
  evaluateExpression,
  formatExpressionForDisplay,
  getLivePreview,
  numberToRawString,
  toggleSign,
} from './parser.js';
import { playFeedbackTone } from './sound.js';

const STORAGE_KEYS = {
  HISTORY: 'calcify.history.v1',
  THEME: 'calcify.theme.v1',
  MUTED: 'calcify.muted.v1',
};

const MAX_HISTORY_ITEMS = 40;
const MOBILE_BREAKPOINT = 860;

/** @type {{ expression: string, previousExpression: string, justEvaluated: boolean, errorMessage: string | null, history: Array<{ id: string, expression: string, rawExpression: string, result: string, rawResult: string }>, theme: 'dark' | 'light', isMuted: boolean, historyOpen: boolean }} */
const state = {
  expression: '0',
  previousExpression: '',
  justEvaluated: false,
  errorMessage: null,
  history: [],
  theme: 'dark',
  isMuted: false,
  historyOpen: true,
};

// DOM References
const elements = {
  workspace: document.querySelector('.workspace'),
  displayShell: document.querySelector('.display-shell'),
  expressionDisplay: document.getElementById('expression-display'),
  currentDisplay: document.getElementById('current-display'),
  currentScroll: document.querySelector('.current-scroll'),
  previewDisplay: document.getElementById('preview-display'),
  keypad: document.querySelector('.keypad'),
  btnCopy: document.getElementById('btn-copy'),
  btnTheme: document.getElementById('btn-theme'),
  btnSound: document.getElementById('btn-sound'),
  btnHistoryToggle: document.getElementById('btn-history-toggle'),
  btnCloseHistory: document.getElementById('btn-close-history'),
  btnClearHistory: document.getElementById('btn-clear-history'),
  historyPanel: document.getElementById('history-panel'),
  historyBackdrop: document.getElementById('history-backdrop'),
  historyList: document.getElementById('history-list'),
  historyEmpty: document.getElementById('history-empty'),
  historyCount: document.getElementById('history-count'),
  toast: document.getElementById('toast'),
};

let toastTimer = null;
let copyTimer = null;

/* ==========================================================================
   Persistence Helpers
   ========================================================================== */

function safeReadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : raw;
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-browsing exceptions
  }
}

function loadPreferences() {
  const savedTheme = safeReadStorage(STORAGE_KEYS.THEME, 'dark');
  state.theme = savedTheme === 'light' ? 'light' : 'dark';

  const savedMuted = safeReadStorage(STORAGE_KEYS.MUTED, 'false');
  state.isMuted = savedMuted === 'true';

  try {
    const rawHistory = safeReadStorage(STORAGE_KEYS.HISTORY, '[]');
    const parsed = JSON.parse(rawHistory);
    if (Array.isArray(parsed)) {
      state.history = parsed
        .filter((item) => item && typeof item.expression === 'string' && typeof item.result === 'string')
        .slice(0, MAX_HISTORY_ITEMS);
    }
  } catch {
    state.history = [];
  }

  state.historyOpen = window.innerWidth > MOBILE_BREAKPOINT;
}

function saveHistory() {
  safeWriteStorage(STORAGE_KEYS.HISTORY, JSON.stringify(state.history.slice(0, MAX_HISTORY_ITEMS)));
}

/* ==========================================================================
   UI Rendering
   ========================================================================== */

function showToast(message) {
  if (!elements.toast) return;
  elements.toast.textContent = message;
  elements.toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove('is-visible');
  }, 1800);
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', state.theme === 'dark' ? '#050706' : '#EDF5EE');
  }
  if (elements.btnTheme) {
    const isLight = state.theme === 'light';
    elements.btnTheme.setAttribute('aria-pressed', String(isLight));
    elements.btnTheme.setAttribute(
      'aria-label',
      isLight ? 'Switch to dark theme' : 'Switch to light theme'
    );
  }
}

function applySoundUI() {
  if (!elements.btnSound) return;
  elements.btnSound.classList.toggle('is-muted', state.isMuted);
  elements.btnSound.setAttribute('aria-pressed', String(state.isMuted));
  elements.btnSound.setAttribute(
    'aria-label',
    state.isMuted ? 'Unmute button sound' : 'Mute button sound'
  );
}

function applyHistoryPanelUI() {
  const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
  if (elements.workspace) {
    elements.workspace.classList.toggle('history-collapsed', !isMobile && !state.historyOpen);
  }
  if (elements.historyPanel) {
    elements.historyPanel.classList.toggle('is-open', isMobile && state.historyOpen);
  }
  if (elements.historyBackdrop) {
    elements.historyBackdrop.classList.toggle('is-open', isMobile && state.historyOpen);
  }
  if (elements.btnHistoryToggle) {
    elements.btnHistoryToggle.setAttribute('aria-expanded', String(state.historyOpen));
    elements.btnHistoryToggle.setAttribute('aria-pressed', String(state.historyOpen));
  }
}

function updateActiveOperatorHighlight() {
  const trailingMatch = state.expression.match(/\s([+\-*/])\s$/);
  const activeAscii = !state.errorMessage && trailingMatch ? trailingMatch[1] : null;
  const activeDisplay = activeAscii ? ASCII_TO_DISPLAY_OP[activeAscii] : null;

  document.querySelectorAll('.key-operator').forEach((btn) => {
    const opValue = btn.getAttribute('data-value');
    const isActive = Boolean(activeDisplay && opValue === activeDisplay);
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

function updateDisplay({ animateResult = false } = {}) {
  const displayEl = elements.currentDisplay;
  const exprEl = elements.expressionDisplay;
  const previewEl = elements.previewDisplay;
  const shellEl = elements.displayShell;

  if (!displayEl || !exprEl || !previewEl || !shellEl) return;

  exprEl.textContent = state.previousExpression;

  if (state.errorMessage) {
    shellEl.classList.add('has-error');
    displayEl.classList.add('is-error');
    displayEl.classList.remove('is-compact', 'is-ultra-compact');
    displayEl.textContent = state.errorMessage;
    previewEl.textContent = 'Press AC or Esc to reset';
    previewEl.classList.add('is-warning');
    if (elements.btnCopy) elements.btnCopy.disabled = true;
  } else {
    shellEl.classList.remove('has-error');
    displayEl.classList.remove('is-error');
    if (elements.btnCopy) elements.btnCopy.disabled = false;

    const formatted = formatExpressionForDisplay(state.expression);
    displayEl.textContent = formatted;

    // Responsive font scaling for long numbers
    const len = formatted.length;
    displayEl.classList.toggle('is-compact', len > 12 && len <= 19);
    displayEl.classList.toggle('is-ultra-compact', len > 19);

    // Keep rightmost digits visible while typing long expressions
    if (elements.currentScroll) {
      elements.currentScroll.scrollLeft = elements.currentScroll.scrollWidth;
    }

    // Live calculation preview
    const preview = state.justEvaluated ? null : getLivePreview(state.expression);
    if (preview && preview.ok) {
      previewEl.textContent = `= ${preview.formatted}`;
      previewEl.classList.remove('is-warning');
    } else if (preview && preview.isDivByZero) {
      previewEl.textContent = preview.message;
      previewEl.classList.add('is-warning');
    } else {
      previewEl.textContent = '';
      previewEl.classList.remove('is-warning');
    }
  }

  if (animateResult) {
    displayEl.classList.remove('animate-result');
    // Force reflow to restart micro-animation cleanly
    void displayEl.offsetWidth;
    displayEl.classList.add('animate-result');
  }

  updateActiveOperatorHighlight();
}

function renderHistory() {
  if (!elements.historyList || !elements.historyEmpty || !elements.historyCount || !elements.btnClearHistory) {
    return;
  }

  const count = state.history.length;
  elements.historyCount.textContent = count === 1 ? '1 saved' : `${count} saved`;
  elements.btnClearHistory.disabled = count === 0;
  elements.historyEmpty.classList.toggle('is-hidden', count > 0);

  elements.historyList.textContent = '';

  state.history.forEach((entry) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-item-btn';
    btn.setAttribute('aria-label', `Reuse result ${entry.result} from ${entry.expression}`);

    const exprSpan = document.createElement('span');
    exprSpan.className = 'history-expr';
    exprSpan.textContent = `${entry.expression} =`;

    const resSpan = document.createElement('span');
    resSpan.className = 'history-result';
    resSpan.textContent = entry.result;

    btn.appendChild(exprSpan);
    btn.appendChild(resSpan);
    btn.addEventListener('click', () => {
      state.expression = entry.rawResult;
      state.previousExpression = `${entry.expression} =`;
      state.errorMessage = null;
      state.justEvaluated = true;
      playFeedbackTone('control', state.isMuted);
      updateDisplay({ animateResult: true });

      if (window.innerWidth <= MOBILE_BREAKPOINT) {
        state.historyOpen = false;
        applyHistoryPanelUI();
      }
      showToast('Result loaded');
    });

    li.appendChild(btn);
    elements.historyList.appendChild(li);
  });
}

/* ==========================================================================
   Calculator Actions
   ========================================================================== */

function clearAll() {
  state.expression = '0';
  state.previousExpression = '';
  state.errorMessage = null;
  state.justEvaluated = false;
  playFeedbackTone('clear', state.isMuted);
  updateDisplay();
}

function handleDigit(digit) {
  if (state.errorMessage) {
    state.expression = digit;
    state.previousExpression = '';
    state.errorMessage = null;
    state.justEvaluated = false;
  } else {
    if (state.justEvaluated) {
      state.previousExpression = '';
    }
    state.expression = appendDigit(state.expression, digit, state.justEvaluated);
    state.justEvaluated = false;
  }
  playFeedbackTone('digit', state.isMuted);
  updateDisplay();
}

function handleDecimal() {
  if (state.errorMessage) {
    state.expression = '0.';
    state.previousExpression = '';
    state.errorMessage = null;
    state.justEvaluated = false;
  } else {
    if (state.justEvaluated) {
      state.previousExpression = '';
    }
    state.expression = appendDecimal(state.expression, state.justEvaluated);
    state.justEvaluated = false;
  }
  playFeedbackTone('digit', state.isMuted);
  updateDisplay();
}

function handleOperator(op) {
  if (state.errorMessage) {
    // Allow starting fresh after an error using 0 as the base operand
    state.expression = '0';
    state.previousExpression = '';
    state.errorMessage = null;
  }
  state.expression = appendOperator(state.expression, op);
  state.justEvaluated = false;
  playFeedbackTone('operator', state.isMuted);
  updateDisplay();
}

function handlePercent() {
  if (state.errorMessage) return;
  const next = appendPercent(state.expression);
  if (next === state.expression) return;
  state.expression = next;
  state.justEvaluated = false;
  playFeedbackTone('control', state.isMuted);
  updateDisplay();
}

function handleNegate() {
  if (state.errorMessage) return;
  state.expression = toggleSign(state.expression);
  state.justEvaluated = false;
  playFeedbackTone('control', state.isMuted);
  updateDisplay();
}

function handleDelete() {
  if (state.errorMessage) {
    clearAll();
    return;
  }
  if (state.justEvaluated) {
    state.previousExpression = '';
    state.justEvaluated = false;
  }
  state.expression = deleteLast(state.expression);
  playFeedbackTone('control', state.isMuted);
  updateDisplay();
}

function handleEquals() {
  if (state.errorMessage) {
    clearAll();
    return;
  }

  let exprToEval = state.expression.trim();
  if (!exprToEval) return;

  // Strip trailing operator or dot only? Wait: prompt says prevent invalid expressions —
  // show a friendly error if user hits '=' on an incomplete expression like "10 +".
  if (/[+\-*/]$/.test(exprToEval)) {
    state.errorMessage = 'Incomplete expression';
    state.previousExpression = formatExpressionForDisplay(state.expression);
    playFeedbackTone('error', state.isMuted);
    updateDisplay({ animateResult: true });
    return;
  }

  const evalResult = evaluateExpression(exprToEval);
  const displayExpr = formatExpressionForDisplay(exprToEval);

  if (!evalResult.ok) {
    state.previousExpression = displayExpr;
    state.errorMessage = evalResult.message;
    state.justEvaluated = false;
    playFeedbackTone('error', state.isMuted);
    updateDisplay({ animateResult: true });
    return;
  }

  const rawResult = numberToRawString(evalResult.value);

  // Save to history when expression actually performed a calculation
  const isCompound = /(?:\d|%|\))\s+[+\-*/]\s+\S/.test(exprToEval) || exprToEval.includes('%');
  if (isCompound) {
    state.history.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      expression: displayExpr,
      rawExpression: exprToEval,
      result: evalResult.formatted,
      rawResult,
    });
    state.history = state.history.slice(0, MAX_HISTORY_ITEMS);
    saveHistory();
    renderHistory();
  }

  state.previousExpression = `${displayExpr} =`;
  state.expression = rawResult;
  state.errorMessage = null;
  state.justEvaluated = true;

  playFeedbackTone('equals', state.isMuted);
  updateDisplay({ animateResult: true });
}

async function handleCopy() {
  const valueToCopy = state.errorMessage
    ? ''
    : elements.currentDisplay?.textContent?.trim() || '0';

  if (!valueToCopy) {
    showToast('Nothing to copy');
    return;
  }

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(valueToCopy);
    } else {
      throw new Error('Clipboard API unavailable');
    }
  } catch {
    // Fallback for restricted iframe contexts
    const temp = document.createElement('textarea');
    temp.value = valueToCopy;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
    } catch {
      // Ignore fallback error
    }
    document.body.removeChild(temp);
  }

  if (elements.btnCopy) {
    const label = elements.btnCopy.querySelector('.copy-label');
    elements.btnCopy.classList.add('is-copied');
    if (label) label.textContent = 'Copied';
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      elements.btnCopy.classList.remove('is-copied');
      if (label) label.textContent = 'Copy';
    }, 1500);
  }
  playFeedbackTone('control', state.isMuted);
  showToast(`Copied ${valueToCopy}`);
}

/* ==========================================================================
   Visual Press Feedback Helper for Keyboard Input
   ========================================================================== */

function flashButton(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add('is-pressed');
  window.setTimeout(() => btn.classList.remove('is-pressed'), 120);
}

/* ==========================================================================
   Event Wiring
   ========================================================================== */

function handleKeypadClick(event) {
  const target = event.target instanceof Element ? event.target.closest('button[data-action]') : null;
  if (!target) return;

  const action = target.getAttribute('data-action');
  const value = target.getAttribute('data-value') || '';

  switch (action) {
    case 'digit':
      handleDigit(value);
      break;
    case 'decimal':
      handleDecimal();
      break;
    case 'operator':
      handleOperator(value);
      break;
    case 'percent':
      handlePercent();
      break;
    case 'negate':
      handleNegate();
      break;
    case 'delete':
      handleDelete();
      break;
    case 'clear':
      clearAll();
      break;
    case 'equals':
      handleEquals();
      break;
    default:
      break;
  }
}

function handleKeyDown(event) {
  const { key, ctrlKey, metaKey, altKey } = event;
  if (ctrlKey || metaKey || altKey) return;

  if (/^[0-9]$/.test(key)) {
    event.preventDefault();
    flashButton(`.key[data-action="digit"][data-value="${key}"]`);
    handleDigit(key);
    return;
  }

  if (key === '.') {
    event.preventDefault();
    flashButton('.key[data-action="decimal"]');
    handleDecimal();
    return;
  }

  if (key === '+' || key === '-' || key === '*' || key === '/') {
    event.preventDefault();
    const displayOp = ASCII_TO_DISPLAY_OP[DISPLAY_TO_ASCII_OP[key]];
    flashButton(`.key-operator[data-value="${displayOp}"]`);
    handleOperator(displayOp);
    return;
  }

  if (key === '%') {
    event.preventDefault();
    flashButton('.key[data-action="percent"]');
    handlePercent();
    return;
  }

  if (key === 'Enter' || key === '=') {
    event.preventDefault();
    flashButton('.key[data-action="equals"]');
    handleEquals();
    return;
  }

  if (key === 'Backspace') {
    event.preventDefault();
    flashButton('.key[data-action="delete"]');
    handleDelete();
    return;
  }

  if (key === 'Escape') {
    event.preventDefault();
    if (window.innerWidth <= MOBILE_BREAKPOINT && state.historyOpen) {
      state.historyOpen = false;
      applyHistoryPanelUI();
      return;
    }
    flashButton('.key[data-action="clear"]');
    clearAll();
  }
}

function init() {
  loadPreferences();
  applyTheme();
  applySoundUI();
  applyHistoryPanelUI();
  renderHistory();
  updateDisplay();

  elements.keypad?.addEventListener('click', handleKeypadClick);
  window.addEventListener('keydown', handleKeyDown);

  elements.btnCopy?.addEventListener('click', handleCopy);

  elements.btnTheme?.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    safeWriteStorage(STORAGE_KEYS.THEME, state.theme);
    applyTheme();
    playFeedbackTone('control', state.isMuted);
  });

  elements.btnSound?.addEventListener('click', () => {
    state.isMuted = !state.isMuted;
    safeWriteStorage(STORAGE_KEYS.MUTED, String(state.isMuted));
    applySoundUI();
    if (!state.isMuted) {
      playFeedbackTone('control', false);
    }
    showToast(state.isMuted ? 'Sound muted' : 'Sound enabled');
  });

  elements.btnHistoryToggle?.addEventListener('click', () => {
    state.historyOpen = !state.historyOpen;
    applyHistoryPanelUI();
    playFeedbackTone('control', state.isMuted);
  });

  elements.btnCloseHistory?.addEventListener('click', () => {
    state.historyOpen = false;
    applyHistoryPanelUI();
    playFeedbackTone('control', state.isMuted);
  });

  elements.historyBackdrop?.addEventListener('click', () => {
    state.historyOpen = false;
    applyHistoryPanelUI();
  });

  elements.btnClearHistory?.addEventListener('click', () => {
    if (state.history.length === 0) return;
    state.history = [];
    saveHistory();
    renderHistory();
    playFeedbackTone('clear', state.isMuted);
    showToast('History cleared');
  });

  let wasMobile = window.innerWidth <= MOBILE_BREAKPOINT;
  window.addEventListener('resize', () => {
    const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
    if (isMobile !== wasMobile) {
      state.historyOpen = !isMobile;
      wasMobile = isMobile;
    }
    applyHistoryPanelUI();
  });
}

init();
