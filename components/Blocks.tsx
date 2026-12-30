import type { Block, RichText } from '@/lib/notion';
import { Fragment } from 'react';
import Video from './Video';
import { site } from '@/lib/site';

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
 * A Notion video. When its file name matches one in site.videos, the copy in public/videos plays
 * (season-boundary.mp4 in Notion → /videos/season-boundary.webm). Otherwise the Notion upload plays.
 */
function VideoFigure({ b }: { b: Block }) {
  const v = b.video;
  const url: string = v.type === 'external' ? v.external.url : v.file.url;
  const file = decodeURIComponent(url.split(/[?#]/)[0].split('/').pop() ?? '');
  // Downloads often gain a number (name_1.webm, name (1).webm), so that is ignored when the exact name is unknown
  const exact = file.replace(/\.[^.]+$/, '');
  const name = site.videos[exact] ? exact : exact.replace(/(?:[_-]\d+|[\s_]*\(\d+\)|_\d+_)$/, '');
  const local = site.videos[name];
  if (!local && v.type === 'external' && !/\.(mp4|webm|mov|m4v)$/i.test(file)) return null; // e.g. a YouTube link
  const caption = v.caption?.map((t: RichText) => t.plain_text).join('');
  return (
    <figure className="frame">
      {local
        ? <Video name={name} label={caption || local} />
        : <Video src={v.type === 'external' ? url : `/api/img/video/${b.id}`} label={caption} />}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

const isMedia = (col?: Block) => !!col?.children?.length
  // Notion often leaves an empty line under an upload, so ignore those
  && col.children.some((c) => c.type === 'image' || c.type === 'video')
  && col.children.every((c) => c.type === 'image' || c.type === 'video'
    || (c.type === 'paragraph' && !c.paragraph.rich_text.length));

/**
 * A set of Notion columns. Text in one column and images or videos in the other becomes a section:
 * text on the left, a 509px media column on the right. Anything else shows side by side.
 */
export function Row({ b }: { b: Block }) {
  const cols = b.children ?? [];
  const media = cols.find(isMedia);
  const text = cols.find((c) => c !== media);
  if (cols.length === 2 && media && text) {
    return (
      <section className="row">
        <div className="row-text prose"><Blocks blocks={text.children ?? []} /></div>
        <div className="row-media"><Blocks blocks={media.children ?? []} /></div>
      </section>
    );
  }
  return (
    <div className="pair prose" style={{ gridTemplateColumns: `repeat(${cols.length || 1},minmax(0,1fr))` }}>
      {cols.map((c) => <div key={c.id}><Blocks blocks={c.children ?? []} /></div>)}
    </div>
  );
}

/**
 * Renders case-study text written in Notion.
 * Heading → section title, paragraph → body, callout → grey box (🎉 …),
 * image and video → full width, lists, quotes, dividers and toggles.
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
      case 'callout': {
        const icon = v.icon?.type === 'emoji' ? v.icon.emoji : v.icon ? '🎉' : null;
        out.push(
          <div key={b.id} className="callout">
            {icon && <span aria-hidden="true">{icon} </span>}<Text rt={v.rich_text} />
            {b.children && <Blocks blocks={b.children} />}
          </div>
        );
        break;
      }
      case 'divider':
        out.push(<div key={b.id} className="space" aria-hidden="true" />); break; // adds space, no line
      case 'image':
        out.push(<Image key={b.id} b={b} />); break;
      case 'video':
        out.push(<VideoFigure key={b.id} b={b} />); break;
      case 'column_list':
        out.push(<Row key={b.id} b={b} />); break;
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
