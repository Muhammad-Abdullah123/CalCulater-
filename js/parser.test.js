import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateExpression,
  formatExpressionForDisplay,
  getLivePreview,
  appendDigit,
  appendDecimal,
  appendOperator,
  appendPercent,
  toggleSign,
  deleteLast,
} from './parser.js';

test('basic arithmetic operations match prompt test cases', () => {
  assert.equal(evaluateExpression('25 + 15').value, 40);
  assert.equal(evaluateExpression('100 - 35').value, 65);
  assert.equal(evaluateExpression('12 * 8').value, 96);
  assert.equal(evaluateExpression('144 / 12').value, 12);
});

test('supports display glyphs ×, ÷, −', () => {
  assert.equal(evaluateExpression('12 × 8').value, 96);
  assert.equal(evaluateExpression('144 ÷ 12').value, 12);
  assert.equal(evaluateExpression('100 − 35').value, 65);
});

test('follows standard mathematical operator precedence', () => {
  assert.equal(evaluateExpression('10 + 5 * 2').value, 20);
  assert.equal(evaluateExpression('20 - 6 / 2 + 3 * 4').value, 29);
  assert.equal(evaluateExpression('(10 + 5) * 2').value, 30);
});

test('handles decimals and eliminates IEEE-754 floating-point artifacts', () => {
  assert.equal(evaluateExpression('5.5 + 2.5').value, 8);
  assert.equal(evaluateExpression('0.1 + 0.2').value, 0.3);
  assert.equal(evaluateExpression('0.1 + 0.2').formatted, '0.3');
  assert.equal(evaluateExpression('0.3 - 0.1').value, 0.2);
  assert.equal(evaluateExpression('1.25 * 0.4').value, 0.5);
});

test('handles negative numbers accurately', () => {
  assert.equal(evaluateExpression('-5 + 3').value, -2);
  assert.equal(evaluateExpression('10 * (-3)').value, -30);
  assert.equal(evaluateExpression('(-8) / (-2)').value, 4);
  assert.equal(evaluateExpression('--5').value, 5);
});

test('handles contextual percentage calculations', () => {
  assert.equal(evaluateExpression('50%').value, 0.5);
  assert.equal(evaluateExpression('200 + 10%').value, 220);
  assert.equal(evaluateExpression('200 - 15%').value, 170);
  assert.equal(evaluateExpression('50 * 20%').value, 10);
  assert.equal(evaluateExpression('100 / 50%').value, 200);
  assert.equal(evaluateExpression('50% + 50%').value, 1);
});

test('returns friendly error for division by zero and invalid expressions', () => {
  const divZero = evaluateExpression('10 / 0');
  assert.equal(divZero.ok, false);
  assert.equal(divZero.code, 'DIV_BY_ZERO');
  assert.equal(divZero.message, 'Cannot divide by zero');

  const trailing = evaluateExpression('10 +');
  assert.equal(trailing.ok, false);

  const badChar = evaluateExpression('alert(1)');
  assert.equal(badChar.ok, false);
});

test('input sanitizers prevent duplicate decimals and consecutive operators', () => {
  let expr = '5';
  expr = appendDecimal(expr);
  expr = appendDigit(expr, '5');
  expr = appendDecimal(expr); // duplicate ignored
  expr = appendDigit(expr, '2');
  assert.equal(expr, '5.52');

  expr = appendOperator(expr, '+');
  expr = appendOperator(expr, '×'); // replaces '+'
  assert.equal(expr, '5.52 * ');

  expr = appendDigit(expr, '2');
  assert.equal(expr, '5.52 * 2');
});

test('sign toggle and delete work cleanly on single and compound operands', () => {
  assert.equal(toggleSign('42'), '-42');
  assert.equal(toggleSign('-42'), '42');
  assert.equal(toggleSign('10 + 5'), '10 + (-5)');
  assert.equal(toggleSign('10 + (-5)'), '10 + 5');

  assert.equal(deleteLast('10 + '), '10');
  assert.equal(deleteLast('10 + 5'), '10 + ');
  assert.equal(deleteLast('7'), '0');
});

test('percent helper prevents duplicate percent suffixes', () => {
  assert.equal(appendPercent('25'), '25%');
  assert.equal(appendPercent('25%'), '25%');
  assert.equal(appendPercent('10 + '), '10 + ');
});

test('live preview updates on valid expressions and hides on bare numbers', () => {
  assert.equal(getLivePreview('42'), null);
  assert.equal(getLivePreview('10 + '), null);
  assert.deepEqual(getLivePreview('10 + 5 * 2'), { ok: true, formatted: '20' });
  assert.deepEqual(getLivePreview('10 / 0'), {
    ok: false,
    isDivByZero: true,
    message: 'Cannot divide by zero',
  });
});

test('display formatter adds thousands separators without dropping trailing decimals', () => {
  assert.equal(formatExpressionForDisplay('1234567.'), '1,234,567.');
  assert.equal(formatExpressionForDisplay('1234.50'), '1,234.50');
  assert.equal(formatExpressionForDisplay('1000 * 2 - 50'), '1,000 × 2 − 50');
});
