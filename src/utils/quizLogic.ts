import type { LeaderboardEntry, QuizQuestion, QuizRoom } from '../types/quiz';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export function generateRoomCode(prefix = 'HF'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}${suffix}`;
}

export function generateSystemPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let part = '';
  for (let i = 0; i < 6; i++) {
    part += chars[Math.floor(Math.random() * chars.length)];
  }
  return `HFZ-${part}`;
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function calculateAnswerPoints(
  isCorrect: boolean,
  currentStreak: number
): { pointsAdded: number; nextStreak: number } {
  if (!isCorrect) {
    return { pointsAdded: 0, nextStreak: 0 };
  }
  const nextStreak = currentStreak + 1;
  const streakBonus = Math.min((nextStreak - 1) * 50, 250);
  return {
    pointsAdded: 200 + streakBonus,
    nextStreak,
  };
}

export function calculateGrade(correctCount: number, totalQuestions: number): number {
  if (totalQuestions <= 0) return 0;
  return Math.round((correctCount / totalQuestions) * 100);
}

export function compute5050HiddenIndices(
  choicesCount: number,
  correctIndex: number,
  activeIndices?: number[]
): number[] {
  const poolSource =
    Array.isArray(activeIndices) && activeIndices.length > 0
      ? activeIndices
      : Array.from({ length: choicesCount }, (_, i) => i);

  const wrongIndices = poolSource.filter((i) => i !== correctIndex);
  const countToHide = Math.max(1, poolSource.length - 2);
  const pool = [...wrongIndices];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(countToHide, pool.length)).sort((a, b) => a - b);
}

export function rankLeaderboard(
  entries: LeaderboardEntry[]
): (LeaderboardEntry & { rank: number })[] {
  const sorted = [...entries].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.grade !== a.grade) return b.grade - a.grade;
    return a.name.localeCompare(b.name);
  });
  return sorted.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

export function parseAnswerKeyIndex(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const n = Math.round(raw);
    if (n >= 1 && n <= 5) return n - 1;
    if (n === 0) return 0;
    return null;
  }
  const str = String(raw ?? '').trim();
  if (!str) return null;

  // Check explicit label patterns like "Pilihan B", "Opsi C", "Jawaban: D", "(B)", "B.", "B. Teks"
  const prefixMatch = str.match(
    /^(?:(?:pilihan|opsi|option|jawaban(?:\s+benar)?|kunci(?:\s+jawaban)?|jawab|kj|answer)\s*[:=-]?\s*)?\(?([A-Ea-e])\)?(?:\s*[.):-]|\s|$)/i
  );
  if (prefixMatch) {
    const idx = LETTERS.indexOf(prefixMatch[1].toUpperCase() as (typeof LETTERS)[number]);
    if (idx >= 0) return idx;
  }

  // Numeric key 1..5
  const numMatch = str.match(/^\(?([1-5])\)?\.?$/);
  if (numMatch) {
    return Number(numMatch[1]) - 1;
  }

  return null;
}

export function letterToIndex(letter: string): number {
  const parsed = parseAnswerKeyIndex(letter);
  if (parsed !== null) return parsed;
  const clean = letter.trim().toUpperCase().charAt(0);
  const idx = LETTERS.indexOf(clean as (typeof LETTERS)[number]);
  return idx >= 0 ? idx : 0;
}

export interface ParsedQuizReport {
  questions: QuizQuestion[];
  missingKeyIndices: number[];
  incompleteChoiceIndices: number[];
}

const FMT_KEY_TOKEN = '[[FMT_KEY]]';

function cleanMarkedChoice(raw: string): {
  text: string;
  isMarkedCorrect: boolean;
  isFormatHighlighted: boolean;
} {
  let text = raw.trim();
  let isMarkedCorrect = false;
  let isFormatHighlighted = false;

  if (text.includes(FMT_KEY_TOKEN)) {
    isFormatHighlighted = true;
    text = text.replace(/\[\[FMT_KEY\]\]/g, '').trim();
  }

  if (/^\*+/.test(text)) {
    isMarkedCorrect = true;
    text = text.replace(/^\*+\s*/, '');
  }
  if (
    /(?:\*+|✓|✔|✅|\[\s*(?:benar|true|kunci|correct)\s*\]|\(\s*(?:benar|true|kunci|correct)\s*\))\s*$/i.test(
      text
    )
  ) {
    isMarkedCorrect = true;
    text = text
      .replace(
        /(?:\*+|✓|✔|✅|\[\s*(?:benar|true|kunci|correct)\s*\]|\(\s*(?:benar|true|kunci|correct)\s*\))\s*$/i,
        ''
      )
      .trim();
  }
  return { text, isMarkedCorrect, isFormatHighlighted };
}

function splitInlineChoices(line: string): Array<{ letter: string; text: string }> | null {
  // Detect lines that contain 2+ choices on the same line, e.g. "A. Satu   B. Dua   C. Tiga"
  const regex = /(?:^|\s{2,}|\t)(?:\*?\(?([A-Ea-e])[.)]\s+|\*?([A-Ea-e])\s*[-:]\s+)/g;
  const matches: Array<{ index: number; letter: string; contentStart: number; rawPrefix: string }> = [];
  let m: RegExpExecArray | null;
  while ((m = regex.exec(line)) !== null) {
    const letter = (m[1] || m[2] || '').toUpperCase();
    matches.push({
      index: m.index,
      letter,
      contentStart: m.index + m[0].length,
      rawPrefix: m[0],
    });
  }
  if (matches.length < 2) return null;

  const result: Array<{ letter: string; text: string }> = [];
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].contentStart;
    const end = i + 1 < matches.length ? matches[i + 1].index : line.length;
    const prefixHasStar = matches[i].rawPrefix.includes('*');
    const piece = line.slice(start, end).trim();
    result.push({
      letter: matches[i].letter,
      text: prefixHasStar ? `*${piece}` : piece,
    });
  }
  return result;
}

const STRICT_CHOICE_LINE_REGEX =
  /^(?:\[\[FMT_KEY\]\]\s*)?(\*?)\s*\(?([A-Ea-e])(?:\)\s*|\.\s*$|\.\s+(?![a-z]{1,2}\.)|\.(?=[0-9A-Z])(?![A-Za-z]\.)|\s*[-:]\s+|\t+)(.*)$/;

function blockHasChoicesBeforeNextQuestion(lines: string[], fromIndex: number): boolean {
  for (let j = fromIndex + 1; j < lines.length && j <= fromIndex + 18; j++) {
    const candidate = lines[j];
    if (
      /^(?:KUNCI(?:\s+JAWABAN)?(?:\s+SOAL)?|ANSWER\s+KEY|KUNCI\s*&\s*PEMBAHASAN)\s*:?\s*$/i.test(
        candidate
      )
    ) {
      return false;
    }
    if (/^(?:Soal|Pertanyaan|No\.?|Nomor)\s*(?:No\.?\s*)?\(?(\d{1,3})\)?/i.test(candidate)) {
      return false;
    }
    if (STRICT_CHOICE_LINE_REGEX.test(candidate) || Boolean(splitInlineChoices(candidate))) {
      return true;
    }
    if (/^\(?(\d{1,3})\)?\s*[.):-]\s+\S/.test(candidate)) {
      // Another numbered line before any choices means the previous numbered line was a step, not a question with choices
      return false;
    }
  }
  return false;
}

export function parseQuizTextDetailed(rawText: string): ParsedQuizReport {
  const normalized = rawText
    .replace(/^\uFEFF/, '')
    .replace(/\u00A0/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
  if (!normalized) {
    return { questions: [], missingKeyIndices: [], incompleteChoiceIndices: [] };
  }

  const lines = normalized.split('\n').map((l) => l.trim()).filter(Boolean);
  const questions: QuizQuestion[] = [];
  const bottomAnswerKey = new Map<number, number>();
  const bottomExplanations = new Map<number, string>();
  const explicitKeyFlags: boolean[] = [];

  let currentQuestion = '';
  let currentQuestionNum: number | null = null;
  let currentChoices: string[] = ['', '', '', '', ''];
  let fmtKeyIndices = new Set<number>();
  let currentCorrect: number | null = null;
  let currentExplanation = '';
  let inExplanationSection = false;
  let hasExplicitAnswerLine = false;
  let hasSubStatementsInStem = false;
  let lastChoiceIdx: number | null = null;
  let inBottomKeySection = false;
  let bottomKeyCurrentNum: number | null = null;
  let pendingPassageLines: string[] = [];

  const flush = () => {
    if (!currentQuestion) return;
    const cleanQText = currentQuestion.replace(/\[\[FMT_KEY\]\]/g, '').trim();
    const nonEmptyCount = currentChoices.filter((c) => c.trim().length > 0).length;
    const hasAnyChoice = nonEmptyCount > 0;

    // Preserve unnumbered multi-sentence reading stimulus/wacana before a numbered question
    if (!hasAnyChoice && currentQuestionNum === null) {
      const looksLikeStimulus =
        cleanQText.length >= 60 ||
        /(?:bacalah|perhatikan\s+(?:teks|wacana|bacaan|tabel|kutipan|dialog)|teks\s+(?:berikut|di\s+bawah)|wacana\s+(?:berikut|di\s+bawah)|untuk\s+(?:menjawab\s+)?soal\s+no)/i.test(
          cleanQText
        );
      if (looksLikeStimulus) {
        pendingPassageLines.push(cleanQText);
      }
      currentQuestion = '';
      currentExplanation = '';
      inExplanationSection = false;
      hasExplicitAnswerLine = false;
      hasSubStatementsInStem = false;
      lastChoiceIdx = null;
      fmtKeyIndices = new Set<number>();
      return;
    }

    // Resolve single bold/underlined choice marker ONLY when no explicit key marker exists
    let resolvedRawCorrect = currentCorrect;
    if (resolvedRawCorrect === null && fmtKeyIndices.size === 1) {
      resolvedRawCorrect = Array.from(fmtKeyIndices)[0];
    }

    const hasFourOptions =
      currentChoices[0].trim().length > 0 &&
      currentChoices[1].trim().length > 0 &&
      currentChoices[2].trim().length > 0 &&
      currentChoices[3].trim().length > 0 &&
      currentChoices[4].trim().length === 0;

    const filledChoices = currentChoices.map((c, idx) => {
      const cleaned = c.replace(/\[\[FMT_KEY\]\]/g, '').trim();
      if (cleaned) return cleaned;
      if (hasFourOptions && idx === 4) return '';
      if (hasAnyChoice) return '';
      return `Pilihan ${LETTERS[idx]}`;
    }) as [string, string, string, string, string];

    const hasExplicitKey = resolvedRawCorrect !== null;
    const maxAllowedChoiceIdx = hasFourOptions ? 3 : 4;
    const resolvedCorrect =
      resolvedRawCorrect !== null
        ? Math.max(0, Math.min(maxAllowedChoiceIdx, resolvedRawCorrect))
        : 0;

    questions.push({
      id: `q-${Date.now()}-${questions.length + 1}`,
      question: cleanQText,
      choices: filledChoices,
      correctIndex: resolvedCorrect,
      explanation: currentExplanation.replace(/\[\[FMT_KEY\]\]/g, '').trim(),
    });
    explicitKeyFlags.push(hasExplicitKey);

    if (currentQuestionNum !== null) {
      (questions[questions.length - 1] as QuizQuestion & { _num?: number })._num = currentQuestionNum;
    }

    currentQuestion = '';
    currentQuestionNum = null;
    currentChoices = ['', '', '', '', ''];
    fmtKeyIndices = new Set<number>();
    currentCorrect = null;
    currentExplanation = '';
    inExplanationSection = false;
    hasExplicitAnswerLine = false;
    hasSubStatementsInStem = false;
    lastChoiceIdx = null;
  };

  let pendingQuestionNum: number | null = null;
  let pendingImageTokens: string[] = [];

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const line = lines[lineIdx];

    // Entering a dedicated bottom answer-key section: "KUNCI JAWABAN"
    if (
      /^(?:KUNCI(?:\s+JAWABAN)?(?:\s+SOAL)?|ANSWER\s+KEY|KUNCI\s*&\s*PEMBAHASAN)\s*:?\s*$/i.test(
        line
      ) &&
      (questions.length > 0 || currentQuestion.length > 0)
    ) {
      flush();
      pendingQuestionNum = null;
      pendingImageTokens = [];
      inBottomKeySection = true;
      bottomKeyCurrentNum = null;
      continue;
    }

    if (inBottomKeySection) {
      // Handle explicit Pembahasan line under a bottom key item
      const bottomExpLine = line.match(
        /^(?:Pembahasan(?:\s+Soal)?|Penjelasan|Alasan|Solusi)\s*[:=-]\s*(.*)$/i
      );
      if (bottomExpLine && bottomKeyCurrentNum !== null) {
        const prev = bottomExplanations.get(bottomKeyCurrentNum) || '';
        const text = bottomExpLine[1].trim();
        if (text) {
          bottomExplanations.set(bottomKeyCurrentNum, prev ? `${prev}\n${text}` : text);
        }
        continue;
      }

      // Check for single-item bottom key with inline explanation: "1. B - Penjelasan lengkap"
      const singleWithNote = line.match(
        /^(?:No\.?\s*)?(\d{1,3})\s*[.):=|\-\t]+\s*\(?([A-Ea-e])\)?(?:\s*[.)])?(?:\s*[-–—:]\s*|\s+)(.+)$/i
      );
      const hasMultiplePairs =
        (line.match(/(?:^|\s)\d{1,3}\s*[.):=|\-]\s*\(?[A-Ea-e]\)?(?:\b|[.)])/gi) || []).length >= 2;

      if (singleWithNote && !hasMultiplePairs) {
        const num = Number(singleWithNote[1]);
        const ansIdx = letterToIndex(singleWithNote[2]);
        const note = singleWithNote[3].trim();
        bottomAnswerKey.set(num, ansIdx);
        bottomKeyCurrentNum = num;
        if (note) {
          const cleanNote = note.replace(/^(?:Pembahasan|Penjelasan)\s*[:=-]\s*/i, '').trim();
          if (cleanNote) bottomExplanations.set(num, cleanNote);
        }
        continue;
      }

      // Parse multi-pair rows like "1. B  2. C  3) A" or "1: D" or "1 | B"
      const keyRegex = /(\d{1,3})\s*(?:[.):=|\-]\s*|\t+)\(?([A-Ea-e])\)?(?:\b|[.)])/g;
      let km: RegExpExecArray | null;
      let matchedAnyPair = false;
      while ((km = keyRegex.exec(line)) !== null) {
        const num = Number(km[1]);
        bottomAnswerKey.set(num, letterToIndex(km[2]));
        bottomKeyCurrentNum = num;
        matchedAnyPair = true;
      }
      if (!matchedAnyPair && bottomKeyCurrentNum !== null) {
        const prev = bottomExplanations.get(bottomKeyCurrentNum) || '';
        bottomExplanations.set(bottomKeyCurrentNum, prev ? `${prev}\n${line}` : line);
      }
      continue;
    }

    // Preserve standalone [[IMG_N]] tokens cleanly without dropping them on flush()
    if (/^(?:\[\[IMG_\d+\]\]\s*)+$/.test(line)) {
      if (currentQuestion && currentChoices.every((c) => !c)) {
        currentQuestion += '\n' + line;
      } else if (!currentQuestion) {
        pendingImageTokens.push(line);
      } else if (lastChoiceIdx !== null && currentChoices[lastChoiceIdx]) {
        currentChoices[lastChoiceIdx] += ' ' + line;
      } else {
        currentQuestion += '\n' + line;
      }
      continue;
    }

    const hasAnyChoiceSoFar = currentChoices.some((c) => c.trim().length > 0);

    // Standalone question number header on its own line: "1." or "Soal 1" or "No. 12:"
    const standaloneNumMatch = line.match(
      /^(?:(?:Soal|Pertanyaan|No\.?|Nomor)\s*(?:No\.?\s*)?)?\(?(\d{1,3})\)?\s*[.):-]?\s*$/i
    );
    if (
      standaloneNumMatch &&
      (hasAnyChoiceSoFar || inExplanationSection || hasExplicitAnswerLine || !currentQuestion)
    ) {
      flush();
      pendingQuestionNum = Number(standaloneNumMatch[1]);
      continue;
    }

    // Check inline multiple choices on a single line (e.g., "A. Merah   B. Biru   C. Hijau")
    if (!inExplanationSection) {
      const inlineChoices = splitInlineChoices(line);
      if (inlineChoices && currentQuestion) {
        for (const item of inlineChoices) {
          const idx = letterToIndex(item.letter);
          const cleaned = cleanMarkedChoice(item.text);
          currentChoices[idx] = cleaned.text;
          if (cleaned.isFormatHighlighted) fmtKeyIndices.add(idx);
          if (cleaned.isMarkedCorrect) currentCorrect = idx;
          lastChoiceIdx = idx;
        }
        continue;
      }
    }

    // Single choice line: A. / A) / (A) / a. / *A. / A - / A: / A\t (rejects abbreviations like B.J. Habibie, e.g.)
    if (!inExplanationSection || !hasAnyChoiceSoFar) {
      const choiceMatch = line.match(STRICT_CHOICE_LINE_REGEX);
      if (choiceMatch && currentQuestion) {
        const idx = letterToIndex(choiceMatch[2]);
        const lineHasFmt = line.includes(FMT_KEY_TOKEN);
        const rawChoice =
          (lineHasFmt ? FMT_KEY_TOKEN : '') +
          (choiceMatch[1] ? '*' : '') +
          choiceMatch[3];
        const cleaned = cleanMarkedChoice(rawChoice);
        currentChoices[idx] = cleaned.text;
        if (cleaned.isFormatHighlighted || lineHasFmt) fmtKeyIndices.add(idx);
        if (cleaned.isMarkedCorrect) currentCorrect = idx;
        lastChoiceIdx = idx;
        inExplanationSection = false;
        continue;
      }
    }

    // Answer line: Jawaban: B, Kunci: C, Kunci Jawaban: D, Jawab: A, KJ: E, Answer: B
    const answerMatch = line.match(
      /^(?:Jawaban(?:\s+Benar)?|Kunci(?:\s+Jawaban)?|Jawab|KJ|Answer)\s*[:=-]\s*\(?([A-Ea-e])\)?(?:\b|[.)])(.*)$/i
    );
    if (answerMatch && currentQuestion) {
      currentCorrect = letterToIndex(answerMatch[1]);
      hasExplicitAnswerLine = true;
      lastChoiceIdx = null;
      const trailing = answerMatch[2]?.trim() || '';
      const inlineExp = trailing.match(/(?:Pembahasan|Penjelasan|Alasan|Solusi)\s*[:=-]\s*(.+)$/i);
      if (inlineExp) {
        inExplanationSection = true;
        if (!currentExplanation) {
          currentExplanation = inlineExp[1].trim();
        }
      }
      continue;
    }

    // Explanation line: Pembahasan:, Penjelasan:, Alasan:, Solusi:, Keterangan:, Explanation:
    const expMatch = line.match(
      /^(?:Pembahasan(?:\s+Soal)?|Penjelasan|Alasan|Solusi|Keterangan|Explanation)\s*[:=-]\s*(.*)$/i
    );
    if (expMatch && currentQuestion) {
      inExplanationSection = true;
      currentExplanation = expMatch[1].trim();
      lastChoiceIdx = null;
      continue;
    }

    // Question number line: 1. / 1) / (1) / 1.Text / No. 1. / Soal 1. / Soal No. 1: / Pertanyaan 1.
    const qNumMatch = line.match(
      /^(?:(?:Soal|Pertanyaan|No\.?|Nomor)\s*(?:No\.?\s*)?)?\(?(\d{1,3})\)?\s*([.):-])\s*(.+)$/i
    );
    if (qNumMatch && qNumMatch[3].trim().length > 0) {
      const hasExplicitQuizPrefix = /^(?:Soal|Pertanyaan|No\.?|Nomor)/i.test(line);
      const parsedNum = Number(qNumMatch[1]);
      const sepChar = qNumMatch[2];
      const looksLikeSubStatement =
        !hasExplicitQuizPrefix &&
        currentQuestion.length > 0 &&
        !hasAnyChoiceSoFar &&
        !inExplanationSection &&
        !hasExplicitAnswerLine &&
        (hasSubStatementsInStem ||
          sepChar === ')' ||
          line.startsWith('(') ||
          (currentQuestionNum !== null && parsedNum <= currentQuestionNum));

      const looksLikeExplanationStep =
        !hasExplicitQuizPrefix &&
        inExplanationSection &&
        ((currentQuestionNum !== null && parsedNum <= currentQuestionNum) ||
          !blockHasChoicesBeforeNextQuestion(lines, lineIdx));

      if (looksLikeSubStatement) {
        hasSubStatementsInStem = true;
        currentQuestion += '\n' + line;
        continue;
      }
      if (looksLikeExplanationStep) {
        currentExplanation = currentExplanation ? `${currentExplanation}\n${line}` : line;
        continue;
      }

      flush();
      pendingQuestionNum = null;
      currentQuestionNum = parsedNum;
      const prefixImgs = pendingImageTokens.length > 0 ? `${pendingImageTokens.join(' ')} ` : '';
      const prefixPassage =
        pendingPassageLines.length > 0 ? `${pendingPassageLines.join('\n')}\n\n` : '';
      pendingImageTokens = [];
      pendingPassageLines = [];
      currentQuestion = `${prefixPassage}${prefixImgs}${qNumMatch[3].trim()}`.trim();
      continue;
    }

    // Detect reading-stimulus intro appearing between a completed question and the next numbered question
    if (
      currentQuestion &&
      (hasExplicitAnswerLine || inExplanationSection || hasAnyChoiceSoFar) &&
      /^(?:bacalah\s+(?:teks|wacana|bacaan|kutipan|dialog|puisi|paragraf)|perhatikan\s+(?:teks|wacana|bacaan|tabel)|teks\s+(?:berikut|di\s+bawah)\s+(?:digunakan|untuk)|soal\s+nomor\s+\d)/i.test(
        line
      )
    ) {
      flush();
      pendingPassageLines.push(line);
      continue;
    }

    // Continuation line or text following a standalone question number
    if (!currentQuestion) {
      const prefixImgs = pendingImageTokens.length > 0 ? `${pendingImageTokens.join(' ')} ` : '';
      const prefixPassage =
        pendingQuestionNum !== null && pendingPassageLines.length > 0
          ? `${pendingPassageLines.join('\n')}\n\n`
          : '';
      pendingImageTokens = [];
      if (pendingQuestionNum !== null) pendingPassageLines = [];
      currentQuestion = `${prefixPassage}${prefixImgs}${line}`.trim();
      if (pendingQuestionNum !== null) {
        currentQuestionNum = pendingQuestionNum;
        pendingQuestionNum = null;
      }
    } else if (inExplanationSection) {
      const isStepOrBullet = /^(?:\(?[0-9]{1,3}\)?[.):\-]\s|[-•*▪➢➤]\s)/.test(line);
      currentExplanation = currentExplanation
        ? `${currentExplanation}${isStepOrBullet ? '\n' : ' '}${line}`
        : line;
    } else if (lastChoiceIdx !== null && !hasExplicitAnswerLine) {
      const cleaned = cleanMarkedChoice(line);
      if (cleaned.isFormatHighlighted) fmtKeyIndices.add(lastChoiceIdx);
      if (cleaned.isMarkedCorrect) currentCorrect = lastChoiceIdx;
      currentChoices[lastChoiceIdx] = currentChoices[lastChoiceIdx]
        ? `${currentChoices[lastChoiceIdx]} ${cleaned.text}`
        : cleaned.text;
    } else if (!hasAnyChoiceSoFar) {
      currentQuestion += '\n' + line;
    }
  }

  flush();

  // Apply bottom answer key & explanations if present
  if (bottomAnswerKey.size > 0 || bottomExplanations.size > 0) {
    questions.forEach((q, idx) => {
      const tagged = q as QuizQuestion & { _num?: number };
      const keyNum = tagged._num ?? idx + 1;
      if (bottomAnswerKey.has(keyNum)) {
        const mapped = bottomAnswerKey.get(keyNum)!;
        const maxChoiceIdx = q.choices[4]?.trim() ? 4 : 3;
        q.correctIndex = Math.max(0, Math.min(maxChoiceIdx, mapped));
        explicitKeyFlags[idx] = true;
      }
      if (!q.explanation.trim() && bottomExplanations.has(keyNum)) {
        q.explanation = bottomExplanations.get(keyNum)!;
      }
      delete tagged._num;
    });
  } else {
    questions.forEach((q) => {
      delete (q as QuizQuestion & { _num?: number })._num;
    });
  }

  const missingKeyIndices: number[] = [];
  const incompleteChoiceIndices: number[] = [];
  questions.forEach((q, idx) => {
    if (!explicitKeyFlags[idx]) {
      missingKeyIndices.push(idx);
    }
    const filledFirstFour = q.choices.slice(0, 4).filter((c) => c.trim().length > 0).length;
    if (filledFirstFour < 2) {
      incompleteChoiceIndices.push(idx);
    }
  });

  return {
    questions,
    missingKeyIndices,
    incompleteChoiceIndices,
  };
}

export function parseQuizText(rawText: string): QuizQuestion[] {
  return parseQuizTextDetailed(rawText).questions;
}

/**
 * Estimates the number of distinct numbered questions in raw quiz text
 * (ignoring sub-statements inside question stems, explanations, and bottom answer keys).
 */
export function estimateQuestionCount(rawText: string): number {
  const lines = rawText
    .replace(/^\uFEFF/, '')
    .replace(/\u00A0/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const seenNums = new Set<number>();
  let sawChoicesSinceLastNum = true;
  let lastNum: number | null = null;
  let inSubStem = false;
  let inExplanation = false;

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const line = lines[lineIdx];
    if (
      /^(?:KUNCI(?:\s+JAWABAN)?(?:\s+SOAL)?|ANSWER\s+KEY|KUNCI\s*&\s*PEMBAHASAN)\s*:?\s*$/i.test(
        line
      )
    ) {
      break;
    }

    if (STRICT_CHOICE_LINE_REGEX.test(line)) {
      sawChoicesSinceLastNum = true;
      inSubStem = false;
      inExplanation = false;
      continue;
    }

    if (/^(?:Pembahasan(?:\s+Soal)?|Penjelasan|Alasan|Solusi|Keterangan|Explanation)\s*[:=-]/i.test(line)) {
      inExplanation = true;
      continue;
    }

    const prefixHeader = line.match(
      /^(?:Soal|Pertanyaan|No\.?|Nomor)\s*(?:No\.?\s*)?\(?(\d{1,3})\)?(?:\s*[.):-].*|\s+.*|\s*)$/i
    );
    const plainNum = line.match(/^\(?(\d{1,3})\)?\s*([.):-])(?:\s*[^\d].*|\s*)$/);
    const m = prefixHeader || plainNum;
    if (m) {
      const n = Number(m[1]);
      if (n < 1 || n > 200) continue;

      if (!prefixHeader && !sawChoicesSinceLastNum && lastNum !== null) {
        const sep = plainNum?.[2] || '.';
        if (inSubStem || sep === ')' || line.startsWith('(') || n <= lastNum) {
          inSubStem = true;
          continue;
        }
      }
      if (!prefixHeader && inExplanation && lastNum !== null) {
        if (n <= lastNum || !blockHasChoicesBeforeNextQuestion(lines, lineIdx)) {
          continue;
        }
      }

      seenNums.add(n);
      lastNum = n;
      sawChoicesSinceLastNum = false;
      inSubStem = false;
      inExplanation = false;
    }
  }
  return seenNums.size;
}

export function parseQuizExcelRows(rows: unknown[][]): QuizQuestion[] {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const normalizeCell = (cell: unknown): string => String(cell ?? '').trim();
  const cleanRows = rows
    .map((r) => (Array.isArray(r) ? r.map(normalizeCell) : []))
    .filter((r) => r.some((c) => c.length > 0));

  if (cleanRows.length === 0) return [];

  const findHeaderCols = (rowCells: string[]) => {
    const lower = rowCells.map((c) => c.toLowerCase());
    const findCol = (patterns: RegExp[]): number =>
      lower.findIndex((h) => patterns.some((p) => p.test(h)));

    const qCol = findCol([
      /^(?:pertanyaan|soal|question|teks\s*soal|uraian)(?:\s|$)/,
      /(?:pertanyaan|question|\bsoal\b)(?!.*pembahasan)/,
    ]);
    const aCol = findCol([/^a$/, /^(?:pilihan|opsi|option|jwb)\s*a\b/, /^a\s*[.):]/]);
    const bCol = findCol([/^b$/, /^(?:pilihan|opsi|option|jwb)\s*b\b/, /^b\s*[.):]/]);
    const cCol = findCol([/^c$/, /^(?:pilihan|opsi|option|jwb)\s*c\b/, /^c\s*[.):]/]);
    const dCol = findCol([/^d$/, /^(?:pilihan|opsi|option|jwb)\s*d\b/, /^d\s*[.):]/]);
    const eCol = findCol([/^e$/, /^(?:pilihan|opsi|option|jwb)\s*e\b/, /^e\s*[.):]/]);
    const ansCol = findCol([/(?:jawaban|kunci|answer|\bkj\b)/]);
    const expCol = findCol([/(?:pembahasan|penjelasan|solusi|alasan|keterangan|explanation)/]);
    const matched = qCol >= 0 && aCol >= 0 && bCol >= 0;
    return { matched, qCol, aCol, bCol, cCol, dCol, eCol, ansCol, expCol };
  };

  // Scan the first 6 rows for the actual table header (handles title banners above header)
  let headerRowIdx = -1;
  let colsMeta = findHeaderCols(cleanRows[0]);
  for (let i = 0; i < Math.min(6, cleanRows.length); i++) {
    const candidate = findHeaderCols(cleanRows[i]);
    if (candidate.matched) {
      headerRowIdx = i;
      colsMeta = candidate;
      break;
    }
  }

  const hasHeader = headerRowIdx >= 0;
  const startIdx = hasHeader ? headerRowIdx + 1 : 0;

  // Fallback column offsets when no header is present
  const dataRows = cleanRows.slice(startIdx);
  if (dataRows.length === 0) return [];

  const firstDataRow = dataRows[0] || [];
  const hasLeadingNumberCol =
    !hasHeader &&
    /^\d{1,3}\.?$/.test(firstDataRow[0] || '') &&
    firstDataRow.length >= 6;
  const offset = hasLeadingNumberCol ? 1 : 0;

  // Detect headerless 4-choice sheets (No?, Pertanyaan, A, B, C, D, Jawaban, Pembahasan?)
  let headerlessFourChoice = false;
  if (!hasHeader) {
    const sample = dataRows.slice(0, 10);
    const col5LooksLikeAnswer =
      sample.length > 0 &&
      sample.every((r) => parseAnswerKeyIndex(r[offset + 5]) !== null) &&
      sample.every((r) => (r[offset + 4] || '').trim().length > 0) &&
      sample.some((r) => parseAnswerKeyIndex(r[offset + 6]) === null);
    if (col5LooksLikeAnswer) {
      headerlessFourChoice = true;
    }
  }

  const questions: QuizQuestion[] = [];
  for (let i = startIdx; i < cleanRows.length; i++) {
    const row = cleanRows[i];
    const question = (hasHeader ? row[colsMeta.qCol] || '' : row[offset] || '').trim();
    if (!question) continue;

    const getHeaderVal = (colIdx: number) =>
      colIdx >= 0 ? (row[colIdx] || '').trim() : '';

    const rawChoices = hasHeader
      ? [
          getHeaderVal(colsMeta.aCol),
          getHeaderVal(colsMeta.bCol),
          getHeaderVal(colsMeta.cCol),
          getHeaderVal(colsMeta.dCol),
          colsMeta.eCol >= 0 ? getHeaderVal(colsMeta.eCol) : '',
        ]
      : headerlessFourChoice
        ? [
            (row[offset + 1] || '').trim(),
            (row[offset + 2] || '').trim(),
            (row[offset + 3] || '').trim(),
            (row[offset + 4] || '').trim(),
            '',
          ]
        : [
            (row[offset + 1] || '').trim(),
            (row[offset + 2] || '').trim(),
            (row[offset + 3] || '').trim(),
            (row[offset + 4] || '').trim(),
            (row[offset + 5] || '').trim(),
          ];

    // Need at least 2 options or non-empty first option to treat row as a valid quiz question
    if (rawChoices.filter(Boolean).length === 0) continue;

    const isFourChoice =
      rawChoices[0].length > 0 &&
      rawChoices[1].length > 0 &&
      rawChoices[2].length > 0 &&
      rawChoices[3].length > 0 &&
      rawChoices[4].length === 0;

    const choices: [string, string, string, string, string] = [
      rawChoices[0] || '',
      rawChoices[1] || '',
      rawChoices[2] || '',
      rawChoices[3] || '',
      isFourChoice ? '' : rawChoices[4] || '',
    ];

    const rawAns = hasHeader
      ? colsMeta.ansCol >= 0
        ? row[colsMeta.ansCol] || ''
        : ''
      : headerlessFourChoice
        ? row[offset + 5] || ''
        : row[offset + 6] || '';

    const parsedAns = parseAnswerKeyIndex(rawAns);
    const maxIdx = isFourChoice ? 3 : 4;
    const correctIndex = parsedAns !== null ? Math.max(0, Math.min(maxIdx, parsedAns)) : 0;

    const rawExp = hasHeader
      ? colsMeta.expCol >= 0
        ? (row[colsMeta.expCol] || '').trim()
        : ''
      : headerlessFourChoice
        ? (row[offset + 6] || '').trim()
        : (row[offset + 7] || '').trim();

    questions.push({
      id: `q-xlsx-${Date.now()}-${questions.length + 1}`,
      question,
      choices,
      correctIndex,
      explanation: rawExp,
    });
  }

  return questions;
}

function detectCsvDelimiter(text: string): string {
  const firstLineEnd = text.indexOf('\n');
  const firstLine = (firstLineEnd >= 0 ? text.slice(0, firstLineEnd) : text).trim();
  let inQuotes = false;
  let commaCount = 0;
  let semiCount = 0;
  let tabCount = 0;
  for (let i = 0; i < firstLine.length; i++) {
    const ch = firstLine[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes) {
      if (ch === ',') commaCount += 1;
      else if (ch === ';') semiCount += 1;
      else if (ch === '\t') tabCount += 1;
    }
  }
  if (tabCount > commaCount && tabCount >= semiCount) return '\t';
  if (semiCount > commaCount) return ';';
  return ',';
}

export function parseDelimitedTable(rawText: string): string[][] {
  const cleaned = rawText
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();
  if (!cleaned) return [];

  const delimiter = detectCsvDelimiter(cleaned);
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === '"') {
      if (inQuotes && cleaned[i + 1] === '"') {
        currentCell += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if (ch === '\n' && !inQuotes) {
      currentRow.push(currentCell.trim());
      if (currentRow.some((c) => c.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }
  currentRow.push(currentCell.trim());
  if (currentRow.some((c) => c.length > 0)) {
    rows.push(currentRow);
  }
  return rows;
}

export function parseQuizCSV(csvText: string): QuizQuestion[] {
  const rows = parseDelimitedTable(csvText);
  if (rows.length === 0) return [];
  return parseQuizExcelRows(rows);
}

export function parseQuizJSON(jsonText: string): QuizQuestion[] {
  const parsed = JSON.parse(jsonText);
  const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : [];
  const questions: QuizQuestion[] = [];

  for (const item of arr) {
    if (!item || typeof item.question !== 'string') continue;
    const rawChoices = Array.isArray(item.choices) ? item.choices : [];
    const c4 = rawChoices[4] !== undefined && rawChoices[4] !== null ? String(rawChoices[4]).trim() : '';
    const choices: [string, string, string, string, string] = [
      String(rawChoices[0] ?? '').trim(),
      String(rawChoices[1] ?? '').trim(),
      String(rawChoices[2] ?? '').trim(),
      String(rawChoices[3] ?? '').trim(),
      c4,
    ];
    let correctIndex = 0;
    if (typeof item.correctIndex === 'number') {
      correctIndex = Math.max(0, Math.min(4, item.correctIndex));
    } else if (typeof item.answer === 'string') {
      correctIndex = letterToIndex(item.answer);
    }
    questions.push({
      id: `q-json-${Date.now()}-${questions.length + 1}`,
      question: item.question.trim(),
      choices,
      correctIndex,
      explanation: typeof item.explanation === 'string' ? item.explanation.trim() : '',
      image: typeof item.image === 'string' ? item.image : undefined,
    });
  }

  return questions;
}

export function formatTemplateContent(format: 'txt' | 'csv' | 'json'): string {
  if (format === 'txt') {
    return [
      '1. Ibu kota Provinsi Jawa Barat adalah...',
      'A. Semarang',
      'B. Bandung',
      'C. Surabaya',
      'D. Yogyakarta',
      'E. Serang',
      'Jawaban: B',
      'Pembahasan: Bandung adalah ibu kota Provinsi Jawa Barat yang dikenal sebagai Kota Kembang.',
      '',
      '2. Gas terbanyak yang menyusun atmosfer Bumi adalah...',
      'A. Oksigen',
      'B. Karbon Dioksida',
      'C. Nitrogen',
      'D. Argon',
      'E. Hidrogen',
      'Jawaban: C',
      'Pembahasan: Sekitar 78% atmosfer Bumi tersusun atas gas Nitrogen (N2).',
    ].join('\n');
  }
  if (format === 'csv') {
    return [
      'Pertanyaan,A,B,C,D,E,Jawaban,Pembahasan',
      '"Ibu kota Provinsi Jawa Barat adalah...",Semarang,Bandung,Surabaya,Yogyakarta,Serang,B,"Bandung adalah ibu kota Provinsi Jawa Barat."',
      '"Gas terbanyak di atmosfer Bumi adalah...",Oksigen,Karbon Dioksida,Nitrogen,Argon,Hidrogen,C,"Atmosfer Bumi tersusun sekitar 78% Nitrogen."',
    ].join('\n');
  }
  return JSON.stringify(
    {
      title: 'Contoh Kuis Hafiz Education',
      questions: [
        {
          question: 'Ibu kota Provinsi Jawa Barat adalah...',
          choices: ['Semarang', 'Bandung', 'Surabaya', 'Yogyakarta', 'Serang'],
          correctIndex: 1,
          explanation: 'Bandung adalah ibu kota Provinsi Jawa Barat.',
        },
      ],
    },
    null,
    2
  );
}

const SUPERSCRIPT_MAP: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '=': '⁼',
  '(': '⁽',
  ')': '⁾',
  n: 'ⁿ',
  i: 'ⁱ',
};

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
  '+': '₊',
  '-': '₋',
  '=': '₌',
  '(': '₍',
  ')': '₎',
  a: 'ₐ',
  e: 'ₑ',
  h: 'ₕ',
  i: 'ᵢ',
  k: 'ₖ',
  l: 'ₗ',
  m: 'ₘ',
  n: 'ₙ',
  o: 'ₒ',
  p: 'ₚ',
  r: 'ᵣ',
  s: 'ₛ',
  t: 'ₜ',
  u: 'ᵤ',
  v: 'ᵥ',
  x: 'ₓ',
};

function mapHtmlSupSub(raw: string): string {
  return raw
    .replace(/<sup\b[^>]*>([\s\S]*?)<\/sup>/gi, (_m, inner: string) => {
      const clean = inner.replace(/<[^>]+>/g, '').trim();
      if (!clean) return '';
      const mapped = Array.from(clean).map((c) => SUPERSCRIPT_MAP[c]);
      return mapped.every(Boolean) ? mapped.join('') : `^(${clean})`;
    })
    .replace(/<sub\b[^>]*>([\s\S]*?)<\/sub>/gi, (_m, inner: string) => {
      const clean = inner.replace(/<[^>]+>/g, '').trim();
      if (!clean) return '';
      const mapped = Array.from(clean).map((c) => SUBSCRIPT_MAP[c.toLowerCase()] || SUBSCRIPT_MAP[c]);
      return mapped.every(Boolean) ? mapped.join('') : `_${clean}`;
    });
}

function decodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&times;/gi, '×')
    .replace(/&divide;/gi, '÷')
    .replace(/&plusmn;/gi, '±')
    .replace(/&le;/gi, '≤')
    .replace(/&ge;/gi, '≥')
    .replace(/&ne;/gi, '≠')
    .replace(/&approx;/gi, '≈')
    .replace(/&deg;/gi, '°')
    .replace(/&alpha;/gi, 'α')
    .replace(/&beta;/gi, 'β')
    .replace(/&gamma;/gi, 'γ')
    .replace(/&delta;/gi, 'δ')
    .replace(/&Delta;/g, 'Δ')
    .replace(/&theta;/gi, 'θ')
    .replace(/&pi;/gi, 'π')
    .replace(/&Omega;/g, 'Ω')
    .replace(/&Sigma;/g, 'Σ')
    .replace(/&radic;/gi, '√')
    .replace(/&infin;/gi, '∞')
    .replace(/&rarr;/gi, '→')
    .replace(/&larr;/gi, '←')
    .replace(/&harr;/gi, '↔')
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&lsquo;|&rsquo;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&#(\d+);/g, (_m, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => String.fromCodePoint(parseInt(hex, 16)));
}

export function stripHtmlAndXmlToText(raw: string): string {
  const withSupSub = mapHtmlSupSub(raw);
  const stripped = withSupSub
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<(?:br|\/p|\/div|\/li|\/tr|\/h[1-6]|\/a:p|\/text:p|\/w:p)\b[^>]*>/gi, '\n')
    .replace(/<(?:td|th)\b[^>]*>/gi, '   ')
    .replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(stripped)
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function extractQuizQuestionsFromHtmlTables(html: string): {
  tableQuestions: QuizQuestion[];
  remainingHtml: string;
} {
  const tableQuestions: QuizQuestion[] = [];
  const tableRegex = /<table\b[\s\S]*?<\/table>/gi;
  const remainingHtml = html.replace(tableRegex, (tableBlock) => {
    const trMatches = tableBlock.match(/<tr\b[\s\S]*?<\/tr>/gi) || [];
    const matrix: string[][] = [];
    for (const tr of trMatches) {
      const cells = tr.match(/<t[dh]\b[\s\S]*?<\/t[dh]>/gi) || [];
      const parsedCells = cells.map((cell) => stripHtmlAndXmlToText(cell).replace(/\n+/g, '\n').trim());
      if (parsedCells.some(Boolean)) {
        matrix.push(parsedCells);
      }
    }
    const candidate = parseQuizExcelRows(matrix);
    // Only extract table as a question bank if header matched or multiple rich rows parsed cleanly
    const looksLikeQuizBank =
      candidate.length >= 2 ||
      (candidate.length === 1 &&
        matrix.length >= 2 &&
        matrix[0].some((h) => /pertanyaan|soal|question/i.test(h)) &&
        matrix[0].some((h) => /^(?:pilihan\s*)?a\b/i.test(h)));

    if (looksLikeQuizBank) {
      tableQuestions.push(...candidate);
      return '\n';
    }
    // Keep non-question-bank stimulus tables inline for text parsing
    return tableBlock;
  });

  return { tableQuestions, remainingHtml };
}

export function annotateFormattedChoicesInHtml(html: string): string {
  // Tag paragraphs or list items whose choice text is wrapped in <strong>/<b>/<u> (including split tags)
  return html.replace(
    /(<(?:p|li|div)\b[^>]*>)([\s\S]*?)(<\/(?:p|li|div)>)/gi,
    (_m, open: string, inner: string, close: string) => {
      const plain = stripHtmlAndXmlToText(inner);
      if (!/^\(?[A-Ea-e](?:\)\s*|\.\s+|\s*[-:]\s+)/.test(plain)) {
        return `${open}${inner}${close}`;
      }
      const withoutTags = inner.replace(/<[^>]+>/g, '').trim();
      const strippedFormatted = inner
        .replace(/<(?:strong|b|u)\b[^>]*>[\s\S]*?<\/(?:strong|b|u)>/gi, '')
        .replace(/<[^>]+>/g, '')
        .trim();
      // Marked as formatted key when practically the entire choice body inside <p>/<li> is bolded or underlined
      const isFormattedChoice =
        /(?:strong|b|u)\b/i.test(inner) &&
        strippedFormatted.length <= 4 &&
        withoutTags.length > strippedFormatted.length;
      if (isFormattedChoice) {
        return `${open}${FMT_KEY_TOKEN} ${inner}${close}`;
      }
      return `${open}${inner}${close}`;
    }
  );
}

function convertOmmlToReadableText(ommlXml: string): string {
  let expr = ommlXml;
  // 1. Superscripts <m:sSup><m:e>...</m:e><m:sup>...</m:sup></m:sSup> (inner-first before fractions)
  for (let pass = 0; pass < 4; pass++) {
    const next = expr.replace(
      /<m:sSup\b[^>]*>[\s\S]*?<m:e\b[^>]*>([\s\S]*?)<\/m:e>[\s\S]*?<m:sup\b[^>]*>([\s\S]*?)<\/m:sup>[\s\S]*?<\/m:sSup>/gi,
      (_m, base: string, sup: string) => {
        const baseClean = decodeHtmlEntities(base.replace(/<[^>]+>/g, '')).trim();
        const supClean = decodeHtmlEntities(sup.replace(/<[^>]+>/g, '')).trim();
        const mapped = Array.from(supClean).map((c) => SUPERSCRIPT_MAP[c]);
        return mapped.length > 0 && mapped.every(Boolean)
          ? `${baseClean}${mapped.join('')}`
          : `${baseClean}^(${supClean})`;
      }
    );
    if (next === expr) break;
    expr = next;
  }
  // 2. Subscripts <m:sSub><m:e>...</m:e><m:sub>...</m:sub></m:sSub>
  for (let pass = 0; pass < 4; pass++) {
    const next = expr.replace(
      /<m:sSub\b[^>]*>[\s\S]*?<m:e\b[^>]*>([\s\S]*?)<\/m:e>[\s\S]*?<m:sub\b[^>]*>([\s\S]*?)<\/m:sub>[\s\S]*?<\/m:sSub>/gi,
      (_m, base: string, sub: string) => {
        const baseClean = decodeHtmlEntities(base.replace(/<[^>]+>/g, '')).trim();
        const subClean = decodeHtmlEntities(sub.replace(/<[^>]+>/g, '')).trim();
        const mapped = Array.from(subClean).map((c) => SUBSCRIPT_MAP[c.toLowerCase()] || SUBSCRIPT_MAP[c]);
        return mapped.length > 0 && mapped.every(Boolean)
          ? `${baseClean}${mapped.join('')}`
          : `${baseClean}_${subClean}`;
      }
    );
    if (next === expr) break;
    expr = next;
  }
  // 3. Radicals <m:rad> with optional <m:deg>...</m:deg> and <m:e>...</m:e>
  for (let pass = 0; pass < 4; pass++) {
    const next = expr.replace(
      /<m:rad\b[^>]*>(?:[\s\S]*?<m:deg\b[^>]*>([\s\S]*?)<\/m:deg>)?[\s\S]*?<m:e\b[^>]*>([\s\S]*?)<\/m:e>[\s\S]*?<\/m:rad>/gi,
      (_m, deg: string | undefined, base: string) => {
        const degClean = deg ? decodeHtmlEntities(deg.replace(/<[^>]+>/g, '')).trim() : '';
        const baseClean = decodeHtmlEntities(base.replace(/<[^>]+>/g, '')).trim();
        return degClean === '3'
          ? `∛(${baseClean})`
          : degClean
            ? `^${degClean}√(${baseClean})`
            : `√(${baseClean})`;
      }
    );
    if (next === expr) break;
    expr = next;
  }
  // 4. Fractions <m:f><m:num>...</m:num><m:den>...</m:den></m:f> iteratively
  for (let pass = 0; pass < 4; pass++) {
    const next = expr.replace(
      /<m:f\b[^>]*>[\s\S]*?<m:num\b[^>]*>([\s\S]*?)<\/m:num>[\s\S]*?<m:den\b[^>]*>([\s\S]*?)<\/m:den>[\s\S]*?<\/m:f>/gi,
      (_m, num: string, den: string) => {
        const nText = decodeHtmlEntities(num.replace(/<[^>]+>/g, '')).trim();
        const dText = decodeHtmlEntities(den.replace(/<[^>]+>/g, '')).trim();
        const nFmt = /[+\-*/\s=]/.test(nText) ? `(${nText})` : nText;
        const dFmt = /[+\-*/\s=]/.test(dText) ? `(${dText})` : dText;
        return `${nFmt}/${dFmt}`;
      }
    );
    if (next === expr) break;
    expr = next;
  }
  return decodeHtmlEntities(expr.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractDocxXmlTextWithEquations(documentXml: string): string {
  const paragraphs = documentXml.match(/<w:p\b[\s\S]*?<\/w:p>/gi) || [];
  const lines: string[] = [];

  for (const p of paragraphs) {
    const withEq = p.replace(/<m:oMath\b[\s\S]*?<\/m:oMath>/gi, (mathXml) => {
      const eq = convertOmmlToReadableText(mathXml);
      return eq ? ` ${eq} ` : ' ';
    });

    // Check whether all non-empty <w:r> runs in this paragraph carry bold or underline
    const runs = withEq.match(/<w:r\b[\s\S]*?<\/w:r>/gi) || [];
    let totalRunsWithText = 0;
    let formattedRuns = 0;
    for (const run of runs) {
      const rText = decodeHtmlEntities(run.replace(/<[^>]+>/g, '')).trim();
      if (!rText) continue;
      totalRunsWithText += 1;
      if (/<w:(?:b|u)\b(?![^>]*w:val="0"|[^>]*w:val="false"|[^>]*w:val="none")/i.test(run)) {
        formattedRuns += 1;
      }
    }

    const plain = decodeHtmlEntities(
      withEq
        .replace(/<w:tab\b[^>]*\/>/gi, '   ')
        .replace(/<w:br\b[^>]*\/>/gi, '\n')
        .replace(/<[^>]+>/g, '')
    )
      .replace(/\u00A0/g, ' ')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();

    if (!plain) continue;
    const isChoiceFormatted =
      totalRunsWithText > 0 &&
      formattedRuns === totalRunsWithText &&
      /^\(?[A-Ea-e](?:\)\s*|\.\s+|\s*[-:]\s+)/.test(plain);

    lines.push(isChoiceFormatted ? `${FMT_KEY_TOKEN} ${plain}` : plain);
  }

  return lines.join('\n').trim();
}

export function stripRtfToText(rtf: string): string {
  return rtf
    .replace(
      /\{\\(?:fonttbl|colortbl|stylesheet|info|pict|object|header|footer)[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/gi,
      ' '
    )
    .replace(/\\(?:par|line)\b/gi, '\n')
    .replace(/\\tab\b/gi, '   ')
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\u(-?\d+)\??/g, (_, code: string) => {
      const n = parseInt(code, 10);
      return String.fromCharCode(n < 0 ? n + 65536 : n);
    })
    .replace(/\\[a-zA-Z]+-?\d* ?/g, '')
    .replace(/[{}]/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function extractPrintableTextFromBinary(bytes: Uint8Array): string {
  // Scan ASCII / UTF-8 runs AND UTF-16LE runs (legacy Word .doc / Excel .xls store text in UTF-16LE)
  const asciiChunks: string[] = [];
  let current = '';
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b === 10 || b === 13 || b === 9 || (b >= 32 && b <= 126)) {
      current += String.fromCharCode(b);
    } else {
      if (current.trim().length >= 4) {
        asciiChunks.push(current.trim());
      }
      current = '';
    }
  }
  if (current.trim().length >= 4) {
    asciiChunks.push(current.trim());
  }

  const utf16Chunks: string[] = [];
  let cur16 = '';
  for (let i = 0; i + 1 < bytes.length; i += 2) {
    const lo = bytes[i];
    const hi = bytes[i + 1];
    if (hi === 0 && (lo === 10 || lo === 13 || lo === 9 || (lo >= 32 && lo <= 126))) {
      cur16 += String.fromCharCode(lo);
    } else {
      if (cur16.trim().length >= 4) {
        utf16Chunks.push(cur16.trim());
      }
      cur16 = '';
    }
  }
  if (cur16.trim().length >= 4) {
    utf16Chunks.push(cur16.trim());
  }

  const combined = [...asciiChunks, ...utf16Chunks].join('\n');
  return combined.slice(0, 120_000);
}

export function canAdminStartQuiz(flags: {
  isGoogleAdminVerified: boolean;
  adminAuthenticated: boolean;
}): boolean {
  return Boolean(flags.isGoogleAdminVerified || flags.adminAuthenticated);
}

export function resolveAuthoritativeRoomStatus(params: {
  serverStatus?: 'waiting' | 'started' | null;
  serverUpdatedAt?: string | null;
  cloudStatus?: 'waiting' | 'started' | null;
  localStatus?: 'waiting' | 'started' | null;
}): 'waiting' | 'started' {
  const { serverStatus, serverUpdatedAt, cloudStatus } = params;
  // When the backend server has recorded an explicit Admin status transition,
  // treat serverStatus as authoritative. Otherwise accept cloudStatus === 'started'.
  // Client localStorage (localStatus) is never trusted on its own to start a quiz.
  if (serverUpdatedAt) {
    return serverStatus === 'started' ? 'started' : 'waiting';
  }
  if (serverStatus === 'started' || cloudStatus === 'started') {
    return 'started';
  }
  return 'waiting';
}

export function shouldLobbyCountdownStart(params: {
  authoritativeStatus: 'waiting' | 'started';
  isGoogleAdminVerified: boolean;
  adminAuthenticated: boolean;
}): boolean {
  // Participants in the lobby start their countdown ONLY when Admin has explicitly started the room.
  // Admin themselves triggers start manually via the dedicated Admin Start button.
  if (canAdminStartQuiz(params)) {
    return false;
  }
  return params.authoritativeStatus === 'started';
}

export function normalizeRoomForLobbyEntry(
  localRoom: QuizRoom,
  cloudRoom?: QuizRoom | null,
  authoritativeStatus?: 'waiting' | 'started'
): QuizRoom {
  const source =
    cloudRoom && Array.isArray(cloudRoom.questions) && cloudRoom.questions.length > 0
      ? cloudRoom
      : localRoom;
  const resolvedStatus: 'waiting' | 'started' =
    authoritativeStatus ?? (cloudRoom?.status === 'started' ? 'started' : 'waiting');
  return {
    ...source,
    status: resolvedStatus,
  };
}

export function sanitizeRoomCodeForFirestore(rawCode: string, prefix = 'LAT'): string {
  const cleaned = rawCode.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const withPrefix = cleaned.startsWith(prefix) ? cleaned : `${prefix}${cleaned}`;
  const bounded = withPrefix.slice(0, 12);
  return bounded.length >= 4 ? bounded : `${bounded}ROOM`.slice(0, 12);
}


