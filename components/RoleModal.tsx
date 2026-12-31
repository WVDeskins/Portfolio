'use client';
import { useRef } from 'react';
import type { Project } from '@/lib/notion';

/** The job title under a project's name. When Notion has "My role" text, it opens a modal about the role and the team. */
export default function RoleModal({ p }: { p: Pick<Project, 'title' | 'role' | 'myRole' | 'team' | 'teamSize'> }) {
  const box = useRef<HTMLDialogElement>(null);
  if (!p.role) return null;
  if (!p.myRole.length) return <span>{p.role}</span>;
  return (
    <>
      <button type="button" className="role" aria-haspopup="dialog" onClick={() => box.current?.showModal()}>
        <span>{p.role}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5v9M1.5 6h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
      </button>
      <dialog ref={box} className="rolebox" aria-labelledby="rh" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <button className="x" type="button" aria-label="Close" onClick={() => box.current?.close()}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="#000" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
        <h2 id="rh">{p.role}</h2>
        <div className="on">{p.title}</div>
        {p.myRole.map((t) => <p key={t}>{t}</p>)}
        {(p.teamSize || p.team.length > 0) && (
          <dl>
            {p.teamSize && <><dt>Team size</dt><dd>{p.teamSize}</dd></>}
            {p.team.length > 0 && <><dt>The team</dt><dd><ul>{p.team.map((t) => <li key={t}>{t}</li>)}</ul></dd></>}
          </dl>
        )}
      </dialog>
    </>
  );
}
