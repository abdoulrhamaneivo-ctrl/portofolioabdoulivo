import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProjectsContent from '@/components/ProjectsContent';
import { portfolioCssVariables, readPortfolio } from '@/lib/portfolio';

export const metadata = { title: 'Projets — Ivo Abdoulrhamane Nestor', description: 'Études de cas : problématique, contribution et impact de chaque réalisation.' };

export const dynamic = 'force-dynamic';

export default async function Projects() {
  const data = await readPortfolio();
  return (
    <main className="min-h-screen flex flex-col" style={portfolioCssVariables(data.settings, data)}>
      <Navbar />
      <ProjectsContent projects={data.projects.filter((project) => project.published)} journey={data.journey.filter((item) => item.published)} />
      <Footer />
    </main>
  );
}
