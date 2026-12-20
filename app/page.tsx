import { getProjects } from '@/lib/notion';
import Header from '@/components/Header';
import CompanyNav from '@/components/CompanyNav';
import ProjectCard from '@/components/ProjectCard';

// Re-check Notion at most every 5 minutes (or instantly via /api/revalidate)
export const revalidate = 300;

export default async function Home() {
  const projects = await getProjects();

  // Companies in the order of their first card
  const companies: { name: string; slug: string }[] = [];
  for (const p of projects) if (!companies.some((c) => c.name === p.company)) companies.push({ name: p.company, slug: p.slug });

  return (
    <div className="wrap">
      <aside className="side">
        <Header />
        {companies.length > 0 && <CompanyNav companies={companies} />}
      </aside>
      <main className="main">
        {projects.map((p) => <ProjectCard key={p.id} p={p} />)}
      </main>
    </div>
  );
}
