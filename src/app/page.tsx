import { Actions, Footer, Socials, Theme } from '@/components/Controls';
import { Work, Skills, ProjectMention } from '@/components/Showcase';
import { getSiteFocus } from '@/lib/blog/repository';

export const revalidate = 3600;

export default async function HomePage() {
  const focus = await getSiteFocus();
  return (
    <div className="portfolio" id="top">
      <main>
        <header className="identity">
          <svg
            className="rosette"
            viewBox="-32 -32 64 64"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          >
            {Array.from({ length: 15 }, (_, i) => (
              <ellipse
                key={i}
                rx="29"
                ry="10"
                transform={'rotate(' + i * 12 + ')'}
              />
            ))}
          </svg>
          <div>
            <h1>Sayan Deb</h1>
            <p>Software developer · Kolkata, India</p>
          </div>
          <Theme />
        </header>
        <div className="intro">
          <p>
            I study electronics and communication engineering at Heritage
            Institute of Technology. I build web apps and tools for writing,
            computer vision and finance.
          </p>
          <p>
            My latest work includes <ProjectMention id={1} />, a local LaTeX
            editor with a live PDF preview, and <ProjectMention id={2} />, a
            lamp you control with hand gestures.
          </p>
          {focus.source === 'sanity' && (
            <p>
              {focus.currentlyExploring} {focus.recentlyShipped}
            </p>
          )}
        </div>
        <Skills />
        <div className="connect">
          <Actions />
          <Socials compact />
        </div>
        <Work />
      </main>
      <Footer />
    </div>
  );
}
