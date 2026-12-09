import type { UserWebLanguage } from './webSettings';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export interface FormatQuestionForSpeechOptions {
  language?: UserWebLanguage;
  includeChoices?: boolean;
  questionNumber?: number;
}

export function getSpeechLocale(language: UserWebLanguage = 'id'): string {
  switch (language) {
    case 'en':
      return 'en-US';
    case 'ar':
      return 'ar-SA';
    case 'zh':
      return 'zh-CN';
    case 'ja':
      return 'ja-JP';
    case 'ko':
      return 'ko-KR';
    case 'id':
    default:
      return 'id-ID';
  }
}

export function normalizeMathAndSymbolsForSpeech(
  rawText: string,
  language: UserWebLanguage = 'id'
): string {
  if (!rawText) return '';
  const isId = language === 'id';

  let text = rawText
    // Remove inline image placeholders like [[IMG_0]]
    .replace(/\[\[IMG_\d+\]\]/gi, ' ')
    // Strip simple HTML tags if any
    .replace(/<[^>]+>/g, ' ')
    // Replace underscores / blanks in fill-in questions before stripping stray markdown markers
    .replace(/_{2,}/g, isId ? ' titik-titik ' : ' blank ')
    // Remove markdown bold/italic/code markers
    .replace(/[*_`~]+/g, ' ');

  // Normalize common powers and roots
  text = text
    .replace(/√\s*\(([^)]+)\)/g, isId ? 'akar dari $1' : 'square root of $1')
    .replace(/√\s*([A-Za-z0-9]+)/g, isId ? 'akar $1' : 'square root of $1')
    .replace(/²/g, isId ? ' kuadrat' : ' squared')
    .replace(/³/g, isId ? ' pangkat tiga' : ' cubed')
    .replace(/\^2\b/g, isId ? ' kuadrat' : ' squared')
    .replace(/\^3\b/g, isId ? ' pangkat tiga' : ' cubed')
    .replace(/\^([A-Za-z0-9-]+)/g, isId ? ' pangkat $1' : ' to the power of $1');

  // Normalize simple numeric fractions like 3/4 (but avoid dates or URLs)
  text = text.replace(/(^|[\s(])(-?\d+)\s*\/\s*(\d+)(?=[\s).,;!?]|$)/g, (_m, lead, num, den) => {
    return isId ? `${lead}${num} per ${den}` : `${lead}${num} over ${den}`;
  });

  // Normalize math operators and comparison signs
  text = text
    .replace(/≠/g, isId ? ' tidak sama dengan ' : ' is not equal to ')
    .replace(/≤/g, isId ? ' kurang dari atau sama dengan ' : ' is less than or equal to ')
    .replace(/≥/g, isId ? ' lebih dari atau sama dengan ' : ' is greater than or equal to ')
    .replace(/≈/g, isId ? ' kira-kira sama dengan ' : ' approximately equals ')
    .replace(/×/g, isId ? ' kali ' : ' times ')
    .replace(/÷/g, isId ? ' dibagi ' : ' divided by ')
    .replace(/\s\+\s/g, isId ? ' tambah ' : ' plus ')
    .replace(/\s[−-]\s/g, isId ? ' kurang ' : ' minus ')
    .replace(/\s=\s/g, isId ? ' sama dengan ' : ' equals ')
    .replace(/%/g, isId ? ' persen' : ' percent')
    .replace(/°/g, isId ? ' derajat' : ' degrees')
    .replace(/π/g, 'pi');

  return text.replace(/\s+/g, ' ').trim();
}

export function formatQuestionForSpeech(
  questionText: string,
  choices: string[],
  options: FormatQuestionForSpeechOptions = {}
): string {
  const language = options.language ?? 'id';
  const includeChoices = options.includeChoices ?? true;
  const questionNumber = options.questionNumber;

  const cleanQuestion = normalizeMathAndSymbolsForSpeech(questionText, language);
  if (!cleanQuestion) return '';

  const parts: string[] = [];
  if (typeof questionNumber === 'number' && questionNumber > 0) {
    parts.push(
      language === 'id' ? `Soal nomor ${questionNumber}.` : `Question number ${questionNumber}.`
    );
  }
  parts.push(cleanQuestion);

  if (includeChoices && Array.isArray(choices) && choices.length > 0) {
    const validChoices = choices
      .map((choice, idx) => ({
        letter: LETTERS[idx] ?? String(idx + 1),
        text: normalizeMathAndSymbolsForSpeech(choice || '', language),
      }))
      .filter((item) => item.text.length > 0);

    if (validChoices.length > 0) {
      const choiceIntro = language === 'id' ? 'Pilihan jawaban:' : 'Answer choices:';
      const formattedChoices = validChoices
        .map((c) => `${c.letter}. ${c.text}`)
        .join('. ');
      parts.push(`${choiceIntro} ${formattedChoices}.`);
    }
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}
