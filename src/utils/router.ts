import { BIBLE_BOOKS } from '../data/bibleCatalog';
import { AppSection } from '../types/bible';

export interface ParsedRoute {
  section: AppSection;
  bookId?: string;
  chapter?: number;
}

const VALID_SECTIONS = new Set<AppSection>([
  'home',
  'explore',
  'read',
  'discover',
  'study',
  'my-bible',
]);

export function parseHashRoute(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { section: 'home' };

  const parts = cleaned.split('/').filter(Boolean);
  const sectionCandidate = parts[0] as AppSection;
  if (!VALID_SECTIONS.has(sectionCandidate)) {
    return { section: 'home' };
  }

  if (sectionCandidate === 'read') {
    const book = BIBLE_BOOKS.find((b) => b.id === parts[1]);
    const chapterNum = Number(parts[2]);
    if (book) {
      const validChapter =
        Number.isInteger(chapterNum) && chapterNum >= 1 && chapterNum <= book.chapters
          ? chapterNum
          : book.demoChapter ?? 1;
      return { section: 'read', bookId: book.id, chapter: validChapter };
    }
    return { section: 'read' };
  }

  if (sectionCandidate === 'study') {
    const bookId = parts[1] === 'jhn' ? 'jhn' : 'gen';
    return { section: 'study', bookId };
  }

  return { section: sectionCandidate };
}

export function buildHashRoute(route: ParsedRoute): string {
  if (route.section === 'read' && route.bookId && route.chapter) {
    return `#/read/${route.bookId}/${route.chapter}`;
  }
  if (route.section === 'study' && route.bookId) {
    return `#/study/${route.bookId}`;
  }
  return `#/${route.section}`;
}
