import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatQuestionForSpeech,
  getSpeechLocale,
  normalizeMathAndSymbolsForSpeech,
} from './quizSpeech';

test('getSpeechLocale maps all 6 supported web languages cleanly', () => {
  assert.equal(getSpeechLocale('id'), 'id-ID');
  assert.equal(getSpeechLocale('en'), 'en-US');
  assert.equal(getSpeechLocale('ar'), 'ar-SA');
  assert.equal(getSpeechLocale('zh'), 'zh-CN');
  assert.equal(getSpeechLocale('ja'), 'ja-JP');
  assert.equal(getSpeechLocale('ko'), 'ko-KR');
});

test('normalizeMathAndSymbolsForSpeech formats equations, fractions, roots, and strips image tokens', () => {
  const sample = '[[IMG_0]] Hitung nilai x dari x² + 3/4 = √16 dan 50% × 20° ≤ 100';
  const normalized = normalizeMathAndSymbolsForSpeech(sample, 'id');

  assert.ok(!normalized.includes('[[IMG_0]]'));
  assert.ok(normalized.includes('x kuadrat'));
  assert.ok(normalized.includes('3 per 4'));
  assert.ok(normalized.includes('akar 16'));
  assert.ok(normalized.includes('50 persen'));
  assert.ok(normalized.includes('kali'));
  assert.ok(normalized.includes('20 derajat'));
  assert.ok(normalized.includes('kurang dari atau sama dengan'));
});

test('normalizeMathAndSymbolsForSpeech converts blanks and English operators cleanly', () => {
  const normalized = normalizeMathAndSymbolsForSpeech('2^3 + 3/5 = ____', 'en');
  assert.ok(normalized.includes('2 cubed'));
  assert.ok(normalized.includes('3 over 5'));
  assert.ok(normalized.includes('plus'));
  assert.ok(normalized.includes('equals'));
  assert.ok(normalized.includes('blank'));
});

test('formatQuestionForSpeech produces clear spoken text with choices and skips empty options', () => {
  const spoken = formatQuestionForSpeech(
    'Berapakah hasil dari 2 × 5?',
    ['8', '10', '12', '14', ''],
    { language: 'id', includeChoices: true, questionNumber: 3 }
  );

  assert.ok(spoken.startsWith('Soal nomor 3. Berapakah hasil dari 2 kali 5?'));
  assert.ok(spoken.includes('Pilihan jawaban: A. 8. B. 10. C. 12. D. 14.'));
  assert.ok(!spoken.includes('E.'));
});

test('formatQuestionForSpeech handles question-only mode when includeChoices is false', () => {
  const spoken = formatQuestionForSpeech('Siapa pendiri bangsa?', ['A', 'B'], {
    language: 'id',
    includeChoices: false,
  });
  assert.equal(spoken, 'Siapa pendiri bangsa?');
});
