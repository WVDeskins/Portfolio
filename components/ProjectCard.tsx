import Link from 'next/link';
import type { Project } from '@/lib/notion';
import { site } from '@/lib/site';

export function Cover({ p }: { p: Project }) {
  return (
    <div className="media">
      <div className="art" style={{ background: p.coverShadow ? 'none' : p.coverBg }}>
        {p.cover && <img src={p.cover} alt={p.alt} className={p.coverShadow ? 'shadow' : undefined}
          style={{ objectPosition: site.coverKeep[p.slug] }} />}
      </div>
    </div>
  );
}

const Lock = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
    <rect x="2.5" y="6.5" width="9" height="6" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <path d="M4.5 6.5V4.5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export default function ProjectCard({ p }: { p: Project }) {
  const soon = p.status !== 'Published';
  return (
    <div className={`card${soon ? ' soon' : ''}${p.coverShadow ? ' lift' : ''}`} id={`work-${p.slug}`} aria-disabled={soon || undefined}>
      <Cover p={p} />
      <div className="card-foot">
        <h2>{p.title}</h2>
        {soon && <span className="lock"><Lock />Coming soon</span>}
      </div>
      {!soon && <Link className="cover" href={`/${p.slug}`} aria-label={p.title} />}
    </div>
  );
}
