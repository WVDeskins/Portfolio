import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getBlocks, getProjects } from '@/lib/notion';
import type { Block } from '@/lib/notion';
import { Cover } from '@/components/ProjectCard';
import Blocks, { Row } from '@/components/Blocks';
import { site } from '@/lib/site';
import ProjectBar from '@/components/ProjectBar';
import RoleModal from '@/components/RoleModal';

export const revalidate = 300;
export const dynamicParams = true; // new projects published in Notion get a page without a redeploy

const published = async () => (await getProjects()).filter((p) => p.status === 'Published');

export async function generateStaticParams() {
  return (await published()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = (await published()).find((x) => x.slug === params.slug);
  return p ? { title: p.title, description: `${p.title} · ${p.company}` } : {};
}

const isEmpty = (b: Block) => b.type === 'paragraph' && !b.paragraph.rich_text.length;
const isSpacer = (b: Block) => b.type === 'divider' || isEmpty(b);

/**
 * Splits a Notion page into the intro (everything before the first set of columns)
 * and the rest, where each set of columns is a section, an image or video on its own fills the
 * page width, a divider adds space, and other blocks are grouped as text.
 */
function layout(blocks: Block[]) {
  const first = blocks.findIndex((b) => b.type === 'column_list');
  let split = first < 0 ? blocks.length : first;
  while (split > 0 && isSpacer(blocks[split - 1])) split--; // dividers after the intro go below the cover
  const intro = blocks.slice(0, split);
  const rest = blocks.slice(split);
  const groups: ({ row: Block } | { wide: Block } | { space: Block } | { text: Block[] })[] = [];
  for (const b of rest) {
    if (b.type === 'column_list') groups.push({ row: b });
    else if (b.type === 'image' || b.type === 'video') groups.push({ wide: b });
    else if (b.type === 'divider') groups.push({ space: b });
    else if (isEmpty(b)) continue;
    else {
      const last = groups[groups.length - 1];
      if (last && 'text' in last) last.text.push(b);
      else groups.push({ text: [b] });
    }
  }
  return { intro, groups };
}

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const list = await published();
  const i = list.findIndex((x) => x.slug === params.slug);
  if (i < 0) notFound();
  const p = list[i];
  const next = list[(i + 1) % list.length];
  const { intro, groups } = layout(await getBlocks(p.id));
  const co = site.companies[p.company];

  return (
    <div className="detail">
      <ProjectBar title={p.title} backHref={`/#work-${p.slug}`} />
      <div className="page">
        <header className="head">
          <h1 id="project-title">{p.title}</h1>
          <div className="meta">
            {co ? <a href={co.url} target="_blank" rel="noopener noreferrer">{co.label}</a> : <span>{p.company}</span>}
            {p.industry && <span>{p.industry}</span>}
            <RoleModal p={p} />
          </div>
        </header>

        {intro.length > 0 && <div className="text prose"><Blocks blocks={intro} /></div>}

        <div className={`hero${p.coverShadow ? ' lift' : ''}`}><Cover p={p} /></div>

        {groups.map((g, k) =>
          'row' in g
            ? <Row key={g.row.id} b={g.row} />
            : 'space' in g
            ? <div key={g.space.id} className="space" aria-hidden="true" />
            : 'wide' in g
            ? <div key={g.wide.id}><Blocks blocks={[g.wide]} /></div>
            : <div key={k} className="text prose"><Blocks blocks={g.text} /></div>
        )}

        {list.length > 1 && (
          <nav className="next" aria-label="Next project">
            <Link href={`/${next.slug}`} aria-label={`Next project: ${next.title}`}>
              {next.title}
              <span className="chev" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14"><path d="M5.5 2.5 10 7l-4.5 4.5" fill="none" stroke="#000" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}
