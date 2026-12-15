import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { projects, getProjectById } from '@/data/projects';
import { SiteShell } from '@/components/SiteShell';
import { ProjectStory } from '@/components/ProjectStory';

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return projects.map((p) => ({
    id: p.id.toString(),
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { id } = await params;
  const project = getProjectById(id);

  if (!project) {
    return {
      title: 'Project Not Found | Sayan Deb',
    };
  }

  return {
    title: `${project.title} (${project.version}) — Sayan Deb`,
    description: project.fullDescription,
    keywords: [
      project.title,
      ...project.techStack,
      'Sayan Deb',
      'Software Developer',
    ],
    openGraph: {
      title: `${project.title} — ${project.shortDescription}`,
      description: project.fullDescription,
      type: 'article',
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const project = getProjectById(id);

  if (!project) {
    notFound();
  }

  return (
    <SiteShell>
      <ProjectStory project={project} />
    </SiteShell>
  );
}
