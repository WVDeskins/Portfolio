'use client';
import { useEffect, useRef, useState } from 'react';

type Company = { name: string; slug: string }; // slug of the company's first card

const ROW = 44; // px between company names
const MINOR = 3; // small ticks between companies

/**
 * Company list with tick marks. A company turns black when its first card lines up
 * with its name; the black tick moves through that company's cards as you scroll.
 * The tick column can be clicked, dragged, or driven with arrow keys.
 */
export default function CompanyNav({ companies }: { companies: Company[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [tick, setTick] = useState(0);
  const [drag, setDrag] = useState(false);

  useEffect(() => {
    const rows = () => Array.from(list.current?.querySelectorAll<HTMLElement>('.co') ?? []);
    const firsts = () => companies.map((c) => document.getElementById(`work-${c.slug}`)!).filter(Boolean);
    const cards = () => Array.from(document.querySelectorAll<HTMLElement>('.main .card'));
    const line = (k: number) => rows()[k].getBoundingClientRect().top + 11;
    const gap = (k: number) => firsts()[k].getBoundingClientRect().top - line(k);
    const end = (k: number) => { const cs = cards(); return cs[cs.length - 1].getBoundingClientRect().bottom + 48 - line(k); };
    let last = -1;

    function onScroll() {
      if (!list.current || list.current.offsetParent === null) return; // hidden on small screens
      const n = companies.length;
      let i = 0;
      for (let k = 0; k < n; k++) if (gap(k) <= 1) i = k;
      const g0 = gap(i), g1 = i + 1 < n ? gap(i + 1) : end(i);
      const f = Math.max(0, Math.min(1, -g0 / (g1 - g0)));
      const key = i * 10 + Math.round(f * MINOR);
      if (key === last) return;
      last = key;
      setActive(i);
      setTick(Math.min(i * (MINOR + 1) + Math.round(f * MINOR), (n - 1) * (MINOR + 1)));
    }
    const raf = () => requestAnimationFrame(onScroll);
    addEventListener('scroll', raf, { passive: true });
    addEventListener('resize', raf);
    onScroll();
    return () => { removeEventListener('scroll', raf); removeEventListener('resize', raf); };
  }, [companies]);

  // Scroll positions where each company's first card lines up with its name
  function stops() {
    const rows = Array.from(list.current!.querySelectorAll<HTMLElement>('.co'));
    const s = companies.map((c, k) =>
      scrollY + document.getElementById(`work-${c.slug}`)!.getBoundingClientRect().top - (rows[k].getBoundingClientRect().top + 11));
    const cs = document.querySelectorAll<HTMLElement>('.main .card');
    s.push(scrollY + cs[cs.length - 1].getBoundingClientRect().bottom + 48 - (rows[rows.length - 1].getBoundingClientRect().top + 11));
    return s;
  }
  function dragTo(y: number) {
    const rows = list.current!.querySelectorAll<HTMLElement>('.co');
    const s = stops(), t = Math.max(0, (y - (rows[0].getBoundingClientRect().top + 11)) / ROW);
    const i = Math.min(Math.floor(t), companies.length - 1);
    const fr = i === companies.length - 1 ? 0 : Math.min(1, ((t - i) * ROW) / 33);
    scrollTo({ top: s[i] + fr * (s[i + 1] - s[i]), behavior: 'instant' as ScrollBehavior });
  }
  function onKey(e: React.KeyboardEvent) {
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const n = companies.length - 1;
    const k = e.key === 'Home' ? 0 : e.key === 'End' ? n : Math.max(0, Math.min(n, active + (e.key === 'ArrowDown' ? 1 : -1)));
    scrollTo({ top: stops()[k] });
  }

  let t = -1;
  return (
    <ul className={`cos${drag ? ' drag' : ''}`} ref={list}>
      {companies.map((c, i) => (
        <li key={c.name} className={`co${i === active ? ' on' : ''}`}>
          <span className="tk">
            {Array.from({ length: i < companies.length - 1 ? MINOR + 1 : 1 }, () => { t++; return <i key={t} className={t === tick ? 'on' : undefined} />; })}
          </span>
          <a href={`#work-${c.slug}`}>{c.name}</a>
        </li>
      ))}
      <li
        className="track" tabIndex={0} role="slider" aria-label="Scroll through work"
        aria-valuemin={0} aria-valuemax={companies.length - 1} aria-valuenow={active} aria-valuetext={companies[active]?.name}
        onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setDrag(true); dragTo(e.clientY); }}
        onPointerMove={(e) => { if (drag) dragTo(e.clientY); }}
        onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)}
        onKeyDown={onKey}
      />
    </ul>
  );
}
