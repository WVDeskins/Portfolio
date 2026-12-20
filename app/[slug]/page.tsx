import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getBlocks, getProjects } from '@/lib/notion';
import { Cover } from '@/components/ProjectCard';
import Blocks from '@/components/Blocks';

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
      <div className="bar">
        <Link className="back" href={`/#work-${p.slug}`}>← All work</Link>
        <span>{p.company}</span>
      </div>
      <header className="head">
        <h1>{p.title}</h1>
        <div className="meta">
          <span><b>{p.company}</b></span>
          {p.role && <span>{p.role}</span>}
          {p.year && <span>{p.year}</span>}
        </div>
      </header>
      <div className={`hero${p.coverShadow ? ' lift' : ''}`}><Cover p={p} /></div>
      <article className="col prose">
        <Blocks blocks={blocks} />
        {list.length > 1 && (
          <div className="next"><span>Next project</span><Link href={`/${next.slug}`}>{next.title} →</Link></div>
        )}
      </article>
    </div>
  );
}
