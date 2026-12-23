import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getBlocks, getProjects } from '@/lib/notion';
import { Cover } from '@/components/ProjectCard';
import Blocks from '@/components/Blocks';
import { site } from '@/lib/site';
import ProjectBar from '@/components/ProjectBar';

const Chevron = ({ dir }: { dir: 'left' | 'right' }) => (
  <span className="chev" aria-hidden="true">
    <svg width="14" height="14" viewBox="0 0 14 14"><path d={dir === 'left' ? 'M8.5 2.5 4 7l4.5 4.5' : 'M5.5 2.5 10 7l-4.5 4.5'} fill="none" stroke="#000" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </span>
);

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

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const list = await published();
  const i = list.findIndex((x) => x.slug === params.slug);
  if (i < 0) notFound();
  const p = list[i];
  const next = list[(i + 1) % list.length];
  const blocks = await getBlocks(p.id);

  return (
    <div className="detail">
      <ProjectBar title={p.title} backHref={`/#work-${p.slug}`} />
      <header className="head">
        <h1 id="project-title">{p.title}</h1>
        <div className="meta">
          {site.companyLinks[p.company]
            ? <a className="co-link" href={site.companyLinks[p.company]} target="_blank" rel="noopener noreferrer">{p.company}</a>
            : <span className="co-link">{p.company}</span>}
          {p.role && <span>{p.role}</span>}
        </div>
      </header>
      <div className={`hero${p.coverShadow ? ' lift' : ''}`}><Cover p={p} /></div>
      <article className="col prose">
        <Blocks blocks={blocks} />
        {list.length > 1 && (
          <nav className="next" aria-label="Next project"><Link href={`/${next.slug}`}>{next.title}<Chevron dir="right" /></Link></nav>
        )}
      </article>
    </div>
  );
}
