import type { ResourceRecord } from './resources';
import categories from '@/data/new-documents/index.json';
import { isVisibleDocument } from './document-formats';
import { isLibraryDownloadLink } from './test-document-proxy';
import { youtubeLesson } from './youtube-links';

// Beta collection kept apart from the main catalog so it can be tested before integration.
export type NewDocumentsCategory = { key: string; label: string; count: number };
export const NEW_DOCUMENT_CATEGORIES: NewDocumentsCategory[] = categories;
const files = import.meta.glob<{ default: ResourceRecord[] }>(['../data/new-documents/*.json', '!../data/new-documents/index.json']);

export function findNewDocumentsCategory(key: string) {
  return NEW_DOCUMENT_CATEGORIES.find(category => category.key === key);
}

export async function loadNewDocuments(key: string) {
  const load = files[`../data/new-documents/${key}.json`];
  if (!load) return null;
  return (await load()).default.filter(item => isVisibleDocument(item) || isLibraryDownloadLink(item.pdfUrl) || youtubeLesson(item.pdfUrl));
}
