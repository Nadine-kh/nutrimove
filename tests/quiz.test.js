/**
 * Tests for assets/js/quiz.js
 * Quiz state machine: initialization, answering, navigation, scoring, result.
 */

import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

beforeAll(() => {
  // Create the quiz DOM element
  const quizBody = document.createElement('div');
  quizBody.id = 'quiz-body';
  document.body.appendChild(quizBody);

  const src = readFileSync(resolve(__dirname, '../assets/js/quiz.js'), 'utf8');
  // eslint-disable-next-line no-eval
  eval(`
    ${src}
    // Expose state accessors for testing
    Object.assign(globalThis, {
      startQuiz,
      renderQuizQuestion,
      answerQuiz,
      nextQuizQuestion,
      renderQuizResult,
      _quizQuestions: quizQuestions,
      _getState: () => ({ quizPool, quizCurrent, quizScore, quizAnswered }),
      _setPool: (pool) => {
        quizPool    = pool;
        quizCurrent = 0;
        quizScore   = 0;
        quizAnswered = false;
      },
      _setScore: (s) => { quizScore = s; },
    });
  `);
});

// ── Helpers ────────────────────────────────────────────────────────────────
function setupDeterministicPool() {
  // Use first 5 questions, deterministic order
  const pool = globalThis._quizQuestions.slice(0, 5);
  globalThis._setPool(pool);
  renderQuizQuestion();
  return pool;
}

// ══════════════════════════════════════════════════════════════════════════
// quizQuestions data
// ══════════════════════════════════════════════════════════════════════════
describe('quizQuestions data', () => {
  it('has exactly 23 questions', () => {
    expect(globalThis._quizQuestions).toHaveLength(23);
  });

  it('every question has q, opts (array), ans (number), exp fields', () => {
    globalThis._quizQuestions.forEach((q, i) => {
      expect(typeof q.q, `Q${i} missing q`).toBe('string');
      expect(Array.isArray(q.opts), `Q${i} opts not array`).toBe(true);
      expect(q.opts.length, `Q${i} should have 4 opts`).toBe(4);
      expect(typeof q.ans, `Q${i} ans not number`).toBe('number');
      expect(q.ans, `Q${i} ans out of range`).toBeGreaterThanOrEqual(0);
      expect(q.ans, `Q${i} ans out of range`).toBeLessThanOrEqual(3);
      expect(typeof q.exp, `Q${i} missing exp`).toBe('string');
    });
  });
});

// ══════════════════════════════════════════════════════════════════════════
// startQuiz
// ══════════════════════════════════════════════════════════════════════════
describe('startQuiz', () => {
  it('picks 10 questions from the pool', () => {
    startQuiz();
    expect(globalThis._getState().quizPool).toHaveLength(10);
  });

  it('resets score to 0', () => {
    startQuiz();
    expect(globalThis._getState().quizScore).toBe(0);
  });

  it('resets current index to 0', () => {
    startQuiz();
    expect(globalThis._getState().quizCurrent).toBe(0);
  });

  it('renders the first question into #quiz-body', () => {
    startQuiz();
    const body = document.getElementById('quiz-body');
    expect(body.innerHTML).toContain('quiz-opts');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// answerQuiz
// ══════════════════════════════════════════════════════════════════════════
describe('answerQuiz', () => {
  beforeEach(() => {
    setupDeterministicPool();
  });

  it('increments score on correct answer', () => {
    const q = globalThis._getState().quizPool[0];
    answerQuiz(q.ans); // correct index
    expect(globalThis._getState().quizScore).toBe(1);
  });

  it('does NOT increment score on wrong answer', () => {
    const q = globalThis._getState().quizPool[0];
    const wrongIdx = (q.ans + 1) % 4;
    answerQuiz(wrongIdx);
    expect(globalThis._getState().quizScore).toBe(0);
  });

  it('sets quizAnswered to true', () => {
    const q = globalThis._getState().quizPool[0];
    answerQuiz(q.ans);
    expect(globalThis._getState().quizAnswered).toBe(true);
  });

  it('ignores second answer (idempotent)', () => {
    const q = globalThis._getState().quizPool[0];
    answerQuiz(q.ans);  // correct
    answerQuiz(q.ans);  // second call — ignored
    expect(globalThis._getState().quizScore).toBe(1);
  });

  it('shows explanation text in #quiz-exp', () => {
    const q = globalThis._getState().quizPool[0];
    answerQuiz(q.ans);
    const exp = document.getElementById('quiz-exp');
    expect(exp?.textContent).toBe(q.exp);
  });

  it('shows next button after answering', () => {
    const q = globalThis._getState().quizPool[0];
    answerQuiz(q.ans);
    const nxt = document.getElementById('quiz-next');
    expect(nxt?.style.display).toBe('block');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// nextQuizQuestion
// ══════════════════════════════════════════════════════════════════════════
describe('nextQuizQuestion', () => {
  it('advances quizCurrent by 1', () => {
    setupDeterministicPool();
    const before = globalThis._getState().quizCurrent;
    nextQuizQuestion();
    expect(globalThis._getState().quizCurrent).toBe(before + 1);
  });

  it('renders next question HTML', () => {
    setupDeterministicPool();
    nextQuizQuestion();
    const body = document.getElementById('quiz-body');
    // Should show question 2 of 5
    expect(body.innerHTML).toContain('2');
  });
});

// ══════════════════════════════════════════════════════════════════════════
// renderQuizResult
// ══════════════════════════════════════════════════════════════════════════
describe('renderQuizResult', () => {
  it('shows score/total and percentage', () => {
    // Set up finished state: 3/5 correct
    globalThis._setPool(globalThis._quizQuestions.slice(0, 5));
    const state = globalThis._getState();
    state; // access
    // manually set score by answering
    for (let i = 0; i < 3; i++) {
      const q = globalThis._getState().quizPool[globalThis._getState().quizCurrent];
      answerQuiz(q.ans); // correct
      nextQuizQuestion();
    }
    for (let i = 0; i < 2; i++) {
      const q = globalThis._getState().quizPool[globalThis._getState().quizCurrent];
      answerQuiz((q.ans + 1) % 4); // wrong
      nextQuizQuestion();
    }
    // Now at end — renderQuizResult called automatically
    const body = document.getElementById('quiz-body');
    expect(body.innerHTML).toContain('3/5');
    expect(body.innerHTML).toContain('60%');
  });

  it('shows excellent message for ≥ 80%', () => {
    const el = document.createElement('div');
    globalThis._setPool(globalThis._quizQuestions.slice(0, 5));
    globalThis._setScore(5); // 5/5 = 100%
    renderQuizResult(el);
    expect(el.innerHTML).toContain('Отлично');
  });

  it('shows retry button', () => {
    const el = document.createElement('div');
    globalThis._setPool(globalThis._quizQuestions.slice(0, 5));
    globalThis._setScore(0); // 0/5 = 0%
    renderQuizResult(el);
    expect(el.innerHTML).toContain('Пройти ещё раз');
  });
});
