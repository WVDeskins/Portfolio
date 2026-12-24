'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { site } from '@/lib/site';
import Logo from './Logo';

const Close = () => (
  <button className="x" data-close aria-label="Close" onClick={(e) => (e.currentTarget.closest('dialog') as HTMLDialogElement)?.close()}>
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="#000" strokeWidth="1.8" strokeLinecap="round" /></svg>
  </button>
);

// Clicking the dimmed backdrop closes a dialog
const backdropClose = (e: React.MouseEvent<HTMLDialogElement>) => { if (e.target === e.currentTarget) e.currentTarget.close(); };

/** Logo, name and the About / Contact / Linkedin links, with their modals. */
export default function Header() {
  const about = useRef<HTMLDialogElement>(null);
  const contact = useRef<HTMLDialogElement>(null);
  const addr = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);

  async function copy() {
    try { await navigator.clipboard.writeText(site.email); setMsg('Copied to your clipboard.'); setCopied(true); }
    catch { addr.current?.select(); setMsg('Selected. Press Ctrl+C or ⌘C to copy.'); }
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <>
      <Link href="/" aria-label={`${site.name}, home`}><Logo /></Link>
      <h1 className="name">{site.name}</h1>
      <nav className="links">
        <button type="button" onClick={() => about.current?.showModal()}>About</button>
        <button type="button" onClick={() => { setMsg(''); contact.current?.showModal(); }}>Contact</button>
        <a href={site.linkedin} target="_blank" rel="noopener noreferrer">Linkedin</a>
      </nav>

      <dialog ref={contact} aria-labelledby="eh" onClick={backdropClose}>
        <Close />
        <h2 id="eh">Say hello</h2>
        <div className="mail">
          <input ref={addr} readOnly value={site.email} aria-label="Email address" />
          <button className="cp" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
        </div>
        <div className="msg" role="status">{msg}</div>
      </dialog>

      <dialog ref={about} className="about" aria-labelledby="ah" onClick={backdropClose}>
        <Close />
        <h2 id="ah">About me</h2>
        <img className="ph" src={site.aboutPhoto.src} alt={site.aboutPhoto.alt} width={1400} height={788} />
        {site.about.map((p) => <p key={p}>{p}</p>)}
        <p><a className="ul" href={site.aboutLink.url} target="_blank" rel="noopener noreferrer">{site.aboutLink.label}</a></p>
        <dl>{site.details.map(([k, v]) => <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </dialog>
    </>
  );
}
