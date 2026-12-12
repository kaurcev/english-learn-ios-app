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
    shuffledTokens: deterministicShuffle(tokens, lineNum),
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

function parseContentPart(articleId: string, contentPart: string): { title: string; blocks: ParsedBlock[] } {
  let title = 'Без названия';
  const blocks: ParsedBlock[] = [];
  let paragraphBuffer: string[] = [];
  let lineNum = 0;

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      blocks.push({
        id: `${articleId}-p-${lineNum}`,
        type: 'paragraph',
        text: paragraphBuffer.join(' '),
      });
      paragraphBuffer = [];
    }
  };

  for (const rawLine of contentPart.split('\n')) {
    lineNum += 1;
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      continue;
    }

    if (line.startsWith('-> ')) {
      flushParagraph();
      continue;
    }

    if (line.startsWith('# ')) {
      flushParagraph();
      title = line.slice(2).trim();
      continue;
    }

    if (line.startsWith('## ')) {
      flushParagraph();
      blocks.push({ id: `${articleId}-h-${lineNum}`, type: 'heading', text: line.slice(3).trim() });
      continue;
    }

    if (line.startsWith('> ')) {
      flushParagraph();
      const en = line.slice(2).trim();
      if (en) blocks.push({ id: `${articleId}-ex-${lineNum}`, type: 'example', en });
      continue;
    }

    const imageBlock = parseImageBlock(articleId, line, lineNum);
    if (imageBlock) {
      flushParagraph();
      blocks.push(imageBlock);
      continue;
    }

    paragraphBuffer.push(line);
  }

  flushParagraph();
  return { title, blocks };
}

function parseQuizPart(articleId: string, quizPart?: string): QuizTask[] {
  if (!quizPart) return [];

  const tasks: QuizTask[] = [];
  let currentChoice: Extract<QuizTask, { kind: 'choice' }> | null = null;
  let lineNum = 0;

  for (const rawLine of quizPart.split('\n')) {
    lineNum += 1;
    const line = rawLine.trim();
    if (!line || line.startsWith('-> ')) continue;

    if (line.startsWith('? ')) {
      if (currentChoice) tasks.push(currentChoice);
      currentChoice = {
        id: `${articleId}-q-${lineNum}`,
        kind: 'choice',
        question: line.slice(2).trim(),
        options: [],
      };
    } else if (line.startsWith('= ')) {
      if (currentChoice) tasks.push(currentChoice);
      currentChoice = null;
      tasks.push(createArrangeTask(articleId, line, lineNum));
    } else {
      appendChoiceOption(articleId, line, lineNum, currentChoice);
    }
  }

  if (currentChoice) tasks.push(currentChoice);
  return tasks;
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
