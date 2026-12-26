import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { NoteEntry } from './noteSchema';

export type { NoteEntry, NoteText, NoteTopics, NoteVersion, NoteVersions } from './noteSchema';


export const noteSource = (href: string) => {
  if (!/^\/paper-analysis\/[a-z0-9-]+(?:\/[a-z0-9-]+)?\/$/.test(href)) throw new Error('Invalid note URL ' + href);
  const filename = href.slice('/paper-analysis/'.length,-1).replaceAll('/','--') + '.html';
  return resolve('src/data/note-pages',filename);
};

const noteModules = import.meta.glob<{ default: NoteEntry }>('./notes/*.ts', {
  eager: true,
});
const loadedNotes = Object.entries(noteModules).map(([source, module]) => {
  const note = module.default;

  if (!note?.id || !/^\d{4}-\d{2}-\d{2}$/.test(note.publishedAt)) {
    throw new Error(`Invalid note manifest: ${source}`);
  }

  const hasSingleHref = typeof note.href === 'string' && note.href.length > 0;
  const hasVersions = Array.isArray(note.versions);

  if (hasSingleHref === hasVersions) {
    throw new Error(`Note manifest must define either href or versions: ${source}`);
  }

  const hrefs = hasVersions
    ? note.versions.map((version) => version.href)
    : typeof note.href === 'string'
      ? [note.href]
      : [];

  if (hasVersions && hrefs.length < 2) {
    throw new Error(`Versioned note manifests require at least two links: ${source}`);
  }

  if (new Set(hrefs).size !== hrefs.length) {
    throw new Error(`Duplicate note version href(s): ${source}`);
  }

  for (const href of hrefs) {
    if (!existsSync(noteSource(href))) throw new Error('Missing note text at ' + href);
  }

  return note;
});

const duplicateIds = loadedNotes
  .map((note) => note.id)
  .filter((id, index, ids) => ids.indexOf(id) !== index);

if (duplicateIds.length > 0) {
  throw new Error(`Duplicate note manifest id(s): ${[...new Set(duplicateIds)].join(', ')}`);
}

export const noteEntries: readonly NoteEntry[] = [...loadedNotes].sort((a, b) => {
  const dateOrder = b.publishedAt.localeCompare(a.publishedAt);

  if (dateOrder !== 0) {
    return dateOrder;
  }

  const manualOrder = (b.order ?? 0) - (a.order ?? 0);
  return manualOrder !== 0 ? manualOrder : a.id.localeCompare(b.id);
});
