import type { Block, RichText } from '@/lib/notion';
import { Fragment } from 'react';

/** Notion rich text → inline elements */
export function Text({ rt }: { rt?: RichText[] }) {
  return (
    <>
      {(rt ?? []).map((t, i) => {
        let el: React.ReactNode = t.plain_text;
        const a = t.annotations;
        if (a.code) el = <code>{el}</code>;
        if (a.bold) el = <strong>{el}</strong>;
        if (a.italic) el = <em>{el}</em>;
        if (a.strikethrough) el = <s>{el}</s>;
        if (a.underline) el = <u>{el}</u>;
        if (t.href) el = <a href={t.href}>{el}</a>;
        return <Fragment key={i}>{el}</Fragment>;
      })}
    </>
  );
}

function imgSrc(b: Block) {
  const im = b.image;
  if (im.type === 'external') return im.external.url as string;
  return `/api/img/block/${b.id}`; // Notion-hosted files expire, so serve through our route
}

function Image({ b }: { b: Block }) {
  const caption = b.image.caption?.map((t: RichText) => t.plain_text).join('');
  return (
    <figure className="frame">
      <img src={imgSrc(b)} alt={caption || ''} loading="lazy" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/**
 * Renders a case study written in Notion.
 * Heading → section title, paragraph → body text, image → framed full-width image,
 * columns → side-by-side images (or text), lists, quotes, dividers and callouts.
 */
export default function Blocks({ blocks }: { blocks: Block[] }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const v = b[b.type];
    switch (b.type) {
      case 'heading_1': case 'heading_2': case 'heading_3':
        out.push(<h2 key={b.id} className="sec"><Text rt={v.rich_text} /></h2>); break;
      case 'paragraph':
        if (v.rich_text.length) out.push(<p key={b.id}><Text rt={v.rich_text} /></p>); break;
      case 'quote':
        out.push(<blockquote key={b.id}><Text rt={v.rich_text} /></blockquote>); break;
      case 'callout':
        out.push(<aside key={b.id} className="callout"><Text rt={v.rich_text} /></aside>); break;
      case 'divider':
        out.push(<hr key={b.id} />); break;
      case 'image':
        out.push(<Image key={b.id} b={b} />); break;
      case 'column_list':
        out.push(
          <div key={b.id} className="pair" style={{ gridTemplateColumns: `repeat(${b.children?.length || 2},minmax(0,1fr))` }}>
            {(b.children ?? []).map((c) => <div key={c.id} className="cell"><Blocks blocks={c.children ?? []} /></div>)}
          </div>
        ); break;
      case 'bulleted_list_item': case 'numbered_list_item': {
        const items: Block[] = [];
        while (i < blocks.length && blocks[i].type === b.type) items.push(blocks[i++]);
        i--;
        const List = b.type === 'bulleted_list_item' ? 'ul' : 'ol';
        out.push(
          <List key={b.id}>
            {items.map((it) => (
              <li key={it.id}><Text rt={it[it.type].rich_text} />{it.children && <Blocks blocks={it.children} />}</li>
            ))}
          </List>
        ); break;
      }
      case 'toggle':
        out.push(<details key={b.id}><summary><Text rt={v.rich_text} /></summary><Blocks blocks={b.children ?? []} /></details>); break;
      default: break; // other block types are skipped
    }
  }
  return <>{out}</>;
}
