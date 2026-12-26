import type { HumanitiesEssaySlug } from './humanities';

interface Block {
  kind: 'h2' | 'h3' | 'p' | 'keywords' | 'reference';
  text: string;
  anchor?: string;
}
interface Edition {
  pages: number;
  blocks: Block[];
  notes: string[];
  characters: number;
}
const texts = import.meta.glob<Edition>('./essays/*.json', { import: 'default', eager: true });

export function readingEdition(slug: HumanitiesEssaySlug) {
  const text = texts['./essays/' + slug + '.json'];
  if (!text) throw new Error('Missing essay transcription for ' + slug);
  let references = 0;
  let sections = 0;
  const contents: { id: string; label: string }[] = [];
  const blocks = text.blocks.map(block => {
    let id = block.anchor;
    if (block.kind === 'h2') {
      id = 'part-' + (++sections);
      const label = block.text.replace(/：$/,'').split('——')[0];
      contents.push({ id, label });
    }
    if (block.kind === 'reference') id = 'reference-' + (++references);
    if (block.anchor === 'conclusion') contents.push({id:'conclusion',label:'结语'});
    return {...block,id};
  });
  if (text.notes.length) contents.push({id:'footnotes',label:'注释'});
  return {...text, blocks, contents};
}

/** Keep citations as text in the stored edition. Render real, bidirectional
 * links without ever passing content extracted from a PDF to set:html. */
export function inlineParts(value: string) {
  return value.split(/(\{\{\d+\|[^}]+\}\})/).map(part => {
    const m = /^\{\{(\d+)\|([^}]+)\}\}$/.exec(part);
    return { text: m?.[2] ?? part, citation: m?.[1] };
  });
}
