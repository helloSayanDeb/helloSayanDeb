import { SiteShell } from '@/components/SiteShell';
import { TelemetrySection } from '@/components/TelemetrySection';
export const metadata = { title: 'GitHub activity — Sayan Deb' };
export default function Activity() {
  return (
    <SiteShell>
      <TelemetrySection />
    </SiteShell>
  );
}
