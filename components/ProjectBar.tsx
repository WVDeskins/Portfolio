'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

/**
 * Sticky top bar on project pages: a round back button, plus a small copy of the
 * page title that fades in once the big title scrolls under the bar.
 */
export default function ProjectBar({ title, backHref }: { title: string; backHref: string }) {
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const h1 = document.getElementById('project-title');
    if (!h1) return;
    const io = new IntersectionObserver(
      ([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 80),
      { rootMargin: '-64px 0px 0px 0px' }
    );
    io.observe(h1);
    return () => io.disconnect();
  }, []);

  useEffect(() => { document.querySelector('.detail')?.classList.toggle('shrunk', stuck); }, [stuck]);

  return (
    <div className={`bar${stuck ? ' stuck' : ''}`}>
      <div className="bar-in">
      <Link className="back" href={backHref} aria-label="All work">
        <span className="chev" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 14 14"><path d="M8.5 2.5 4 7l4.5 4.5" fill="none" stroke="#000" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </Link>
      <span className="bar-title" aria-hidden="true">{title}</span>
      </div>
    </div>
  );
}
