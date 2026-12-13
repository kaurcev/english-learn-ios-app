import { GITHUB_RAW_IMAGES_URL } from '../config/github';

export type ParsedBlock =
  | { id: string; type: 'heading'; text: string }
  | { id: string; type: 'paragraph'; text: string }
  | { id: string; type: 'example'; en: string }
  | { id: string; type: 'image'; alt: string; url: string };

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface WordToken {
  id: string;
  word: string;
}

export type QuizTask =
  | {
      id: string;
      kind: 'choice';
      question: string;
      options: QuizOption[];
    }
  | {
      id: string;
      kind: 'arrange';
      translation: string;
      targetSentence: string;
      shuffledTokens: WordToken[];
    }
  | {
      id: string;
      kind: 'input';
      prompt: string;
      acceptedAnswers: string[];
      displayAnswer: string;
    };

export interface ParsedArticle {
  id: string;
  title: string;
  blocks: ParsedBlock[];
  tasks: QuizTask[];
  nextTopicTitle?: string;
}

export interface CategoryArticleItem {
  readonly id: string;
  readonly raw: string;
  readonly parsed: ParsedArticle;
  readonly nextTopic?: { readonly id: string; readonly title: string };
}

export function normalizeAnswerText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[.,!?;:«»"'()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = (seed + i * 7) % (i + 1);
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function getStringSeed(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 100000;
  }
  return hash;
}

function createArrangeTask(
  articleId: string,
  line: string,
  lineNum: number
): Extract<QuizTask, { kind: 'arrange' }> {
  const [en = '', ru = 'Переведите фразу'] = line.slice(2).split('|').map((s) => s.trim());
  const words = en.split(/\s+/).filter(Boolean);
  const tokens: WordToken[] = words.map((word, idx) => ({
    id: `${articleId}-tok-${lineNum}-${idx}`,
    word,
  }));

  return {
    id: `${articleId}-arr-${lineNum}`,
    kind: 'arrange',
    translation: ru,
    targetSentence: words.join(' '),
    shuffledTokens: deterministicShuffle(tokens, lineNum + getStringSeed(articleId)),
  };
}

function createInputTask(
  articleId: string,
  line: string,
  lineNum: number
): Extract<QuizTask, { kind: 'input' }> {
  const [prompt = 'Введите ответ', rawAnswers = ''] = line
    .slice(2)
    .split('|')
    .map((s) => s.trim());

  const variants = rawAnswers
    .split('/')
    .map((v) => v.trim())
    .filter(Boolean);

  return {
    id: `${articleId}-inp-${lineNum}`,
    kind: 'input',
    prompt,
    acceptedAnswers: variants.map(normalizeAnswerText),
    displayAnswer: variants[0] ?? rawAnswers,
  };
}

function appendChoiceOption(
  articleId: string,
  line: string,
  lineNum: number,
  choice: Extract<QuizTask, { kind: 'choice' }> | null
): void {
  if (!choice) return;
  const isCorrect = line.startsWith('+ ');
  const isWrong = line.startsWith('- ');
  if (isCorrect || isWrong) {
    choice.options.push({
      id: `${articleId}-opt-${lineNum}`,
      text: line.slice(2).trim(),
      isCorrect,
    });
  }
}

function parseImageBlock(articleId: string, line: string, lineNum: number): ParsedBlock | null {
  const match = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(line);
  if (!match) return null;

  const alt = match[1].trim();
  const rawUrl = match[2].trim();
  const url = rawUrl.startsWith('http')
    ? rawUrl
    : `${GITHUB_RAW_IMAGES_URL}/${rawUrl.replace(/^\.?\//, '')}`;

  return { id: `${articleId}-img-${lineNum}`, type: 'image', alt, url };
}

interface ContentParseState {
  title: string;
  blocks: ParsedBlock[];
  paragraphBuffer: string[];
}

function flushParagraphBuffer(articleId: string, lineNum: number, state: ContentParseState): void {
  if (state.paragraphBuffer.length === 0) return;
  state.blocks.push({
    id: `${articleId}-p-${lineNum}`,
    type: 'paragraph',
    text: state.paragraphBuffer.join(' '),
  });
  state.paragraphBuffer = [];
}

function processContentLine(
  articleId: string,
  line: string,
  lineNum: number,
  state: ContentParseState
): void {
  if (!line || line.startsWith('-> ')) {
    flushParagraphBuffer(articleId, lineNum, state);
    return;
  }

  if (line.startsWith('# ')) {
    flushParagraphBuffer(articleId, lineNum, state);
    state.title = line.slice(2).trim();
    return;
  }

  if (line.startsWith('## ')) {
    flushParagraphBuffer(articleId, lineNum, state);
    state.blocks.push({ id: `${articleId}-h-${lineNum}`, type: 'heading', text: line.slice(3).trim() });
    return;
  }

  if (line.startsWith('> ')) {
    flushParagraphBuffer(articleId, lineNum, state);
    const en = line.slice(2).trim();
    if (en) state.blocks.push({ id: `${articleId}-ex-${lineNum}`, type: 'example', en });
    return;
  }

  const imageBlock = parseImageBlock(articleId, line, lineNum);
  if (imageBlock) {
    flushParagraphBuffer(articleId, lineNum, state);
    state.blocks.push(imageBlock);
    return;
  }

  state.paragraphBuffer.push(line);
}

function parseContentPart(articleId: string, contentPart: string): { title: string; blocks: ParsedBlock[] } {
  const state: ContentParseState = {
    title: 'Без названия',
    blocks: [],
    paragraphBuffer: [],
  };

  let lineNum = 0;
  for (const rawLine of contentPart.split('\n')) {
    lineNum += 1;
    processContentLine(articleId, rawLine.trim(), lineNum, state);
  }

  flushParagraphBuffer(articleId, lineNum, state);
  return { title: state.title, blocks: state.blocks };
}

interface QuizParseState {
  tasks: QuizTask[];
  currentChoice: Extract<QuizTask, { kind: 'choice' }> | null;
}

function finalizeCurrentChoice(state: QuizParseState): void {
  if (state.currentChoice) {
    const seed = getStringSeed(state.currentChoice.id);
    state.tasks.push({
      ...state.currentChoice,
      options: deterministicShuffle(state.currentChoice.options, seed),
    });
    state.currentChoice = null;
  }
}

function processQuizLine(
  articleId: string,
  line: string,
  lineNum: number,
  state: QuizParseState
): void {
  if (!line || line.startsWith('-> ')) return;

  if (line.startsWith('? ')) {
    finalizeCurrentChoice(state);
    state.currentChoice = {
      id: `${articleId}-q-${lineNum}`,
      kind: 'choice',
      question: line.slice(2).trim(),
      options: [],
    };
    return;
  }

  if (line.startsWith('= ')) {
    finalizeCurrentChoice(state);
    state.tasks.push(createArrangeTask(articleId, line, lineNum));
    return;
  }

  if (line.startsWith('_ ')) {
    finalizeCurrentChoice(state);
    state.tasks.push(createInputTask(articleId, line, lineNum));
    return;
  }

  appendChoiceOption(articleId, line, lineNum, state.currentChoice);
}

function parseQuizPart(articleId: string, quizPart?: string): QuizTask[] {
  if (!quizPart) return [];

  const state: QuizParseState = {
    tasks: [],
    currentChoice: null,
  };

  let lineNum = 0;
  for (const rawLine of quizPart.split('\n')) {
    lineNum += 1;
    processQuizLine(articleId, rawLine.trim(), lineNum, state);
  }

  finalizeCurrentChoice(state);
  return state.tasks;
}

export function parseMarkdownArticle(id: string, raw: string): ParsedArticle {
  const nextLine = raw
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.startsWith('-> '));
  const nextTopicTitle = nextLine ? nextLine.slice(3).trim() : undefined;

  const [contentPart = '', quizPart] = raw.split(/\n---+\n/);
  const { title, blocks } = parseContentPart(id, contentPart);
  const tasks = parseQuizPart(id, quizPart);

  return { id, title, blocks, tasks, nextTopicTitle };
}

export function parseCategoryArticles(prefix: string, markdownContent: string): CategoryArticleItem[] {
  const rawTopics = markdownContent
    .split(/\n===+\n/)
    .map((t) => t.trim())
    .filter(Boolean);

  const parsedList = rawTopics.map((raw, idx) => {
    const id = `${prefix}-${idx}`;
    return { id, raw, parsed: parseMarkdownArticle(id, raw) };
  });

  return parsedList.map((item, index) => {
    let nextTopic: { readonly id: string; readonly title: string } | undefined;

    if (item.parsed.nextTopicTitle) {
      const targetTitle = item.parsed.nextTopicTitle.toLowerCase();
      const found = parsedList.find((t) => t.parsed.title.toLowerCase() === targetTitle);
      if (found) nextTopic = { id: found.id, title: found.parsed.title };
    } else if (index + 1 < parsedList.length) {
      const nextItem = parsedList[index + 1];
      nextTopic = { id: nextItem.id, title: nextItem.parsed.title };
    }

    return { ...item, nextTopic };
  });
}
