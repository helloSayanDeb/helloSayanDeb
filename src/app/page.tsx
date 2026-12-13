import React from 'react';
import { projects } from '@/data/projects';
import { getAllPosts, getSiteFocus } from '@/lib/blog/repository';
import { SiteShell } from '@/components/SiteShell';
import { BlueprintDivider } from '@/components/BlueprintDivider';
import { HeroSection } from '@/components/HeroSection';
import { CapabilitiesSection } from '@/components/CapabilitiesSection';
import { ProjectsSection } from '@/components/ProjectsSection';
import { TelemetrySection } from '@/components/TelemetrySection';
import { JourneySection } from '@/components/JourneySection';
import { LatestPostsSection } from '@/components/LatestPostsSection';

export const revalidate = 3600;

export default async function HomePage() {
  const [allPosts, siteFocus] = await Promise.all([
    getAllPosts(),
    getSiteFocus(),
  ]);

  return (
    <SiteShell>
      <HeroSection />
      <BlueprintDivider fig="FIG. 01" label="CAPABILITIES // ARCH" />
      <CapabilitiesSection />
      <BlueprintDivider fig="FIG. 02" label="WORK // 07 SYSTEMS" />
      <ProjectsSection projects={projects} />
      <BlueprintDivider fig="FIG. 03" label="TELEMETRY // GIT RADAR" />
      <TelemetrySection />
      <BlueprintDivider fig="FIG. 04" label="JOURNEY // NOTES" />
      <JourneySection focus={siteFocus} />
      <BlueprintDivider fig="FIG. 05" label="JOURNAL // LATEST 03" />
      <LatestPostsSection
        posts={allPosts.slice(0, 3)}
        totalCount={allPosts.length}
      />
      <BlueprintDivider fig="FIG. 06" label="COLOPHON // CONTACT" />
    </SiteShell>
  );
}
