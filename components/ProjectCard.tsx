import Link from 'next/link';
import type { Project } from '@/lib/notion';

export function Cover({ p }: { p: Project }) {
  return (
    <div className="media">
      <div className="art" style={{ background: p.coverShadow ? 'none' : p.coverBg }}>
        {p.cover && <img src={p.cover} alt={p.alt} className={p.coverShadow ? 'shadow' : undefined} />}
      </div>
    </div>
  );
}

export default function ProjectCard({ p }: { p: Project }) {
  const empty = p.status !== 'Published';
  return (
    <div className={`card${empty ? ' empty' : ''}${p.coverShadow ? ' lift' : ''}`} id={`work-${p.slug}`}>
      <Cover p={p} />
      <h2>{p.title}</h2>
      {!empty && <Link className="cover" href={`/${p.slug}`} aria-label={p.title} />}
    </div>
  );
}
