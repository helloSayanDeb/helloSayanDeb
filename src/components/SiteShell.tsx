import Link from 'next/link';
import { Footer, Theme } from './Controls';

export function SiteShell({
  children,
  mainClassName,
}: {
  children: React.ReactNode;
  mainClassName?: string;
}) {
  return (
    <div id="top" className="secondary">
      <header className="identity sd-print-hide">
        <Link href="/">
          <svg
            className="home-cursor"
            width="19"
            height="19"
            aria-hidden="true"
            viewBox="4 4 16 16"
          >
            <path
              d="M7.236 14.1235L10.1904 7.84548C10.9109 6.31427 13.0891 6.31427 13.8096 7.84548L16.764 14.1235C17.6393 15.9835 15.4758 17.7954 13.7983 16.6071L13.156 16.1522C12.4634 15.6616 11.5366 15.6616 10.844 16.1522L10.2017 16.6072C8.52417 17.7954 6.36069 15.9835 7.236 14.1235Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M10.7797 17.4231C8.26348 19.2055 5.01827 16.4877 6.33123 13.6977L9.28559 7.41965C10.3664 5.12284 13.6337 5.12285 14.7145 7.41966L17.6689 13.6977C18.9818 16.4877 15.7366 19.2055 13.2204 17.4231L12.5781 16.9682C12.2318 16.7229 11.7683 16.7229 11.422 16.9682L10.7797 17.4231Z"
              fill="currentColor"
            />
          </svg>
          Sayan Deb
        </Link>
        <Theme />
      </header>
      <main className={mainClassName}>{children}</main>
      <Footer />
    </div>
  );
}
