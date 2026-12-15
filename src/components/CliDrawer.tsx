'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { projects } from '@/data/projects';
import { useSite } from './SiteContext';
import { Terminal, CornerDownLeft } from 'lucide-react';
import { CloseIcon } from './SiteIcons';

interface LogLine {
  type: 'input' | 'output' | 'info' | 'error' | 'success';
  text: string;
}

const SHORTCUT_CHIPS = [
  'projects',
  'skills',
  'education',
  'contact',
  'blog',
  'links',
  'resume',
  'activity',
  'help',
  'clear',
];

export function CliDrawer() {
  const router = useRouter();
  const { isCliOpen, closeCli } = useSite();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [inputVal, setInputVal] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [history, setHistory] = useState<LogLine[]>([]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (isCliOpen) {
      if (!dlg.open) dlg.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dlg.open) {
      dlg.close();
    }
  }, [isCliOpen]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [history]);

  const executeCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    setCommandHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').trim();

    const next: LogLine[] = [
      ...history,
      { type: 'input', text: `$ ${trimmed}` },
    ];

    switch (cmd) {
      case 'help':
        next.push({
          type: 'output',
          text: `AVAILABLE COMMANDS:
  whoami          - Developer profile & location
  bio             - Engineering philosophy & learning quote
  education       - Academic background
  skills          - Languages, frameworks & tooling stack
  projects        - List all 7 projects
  open <1-7>      - Open live demo of project 1..7
  dossier <1-7>   - Open dossier view for project 1..7
  blog [slug]     - Open engineering blog (or specific post slug)
  links           - Open links & endpoint directory (/links)
  resume          - Open structured CV & print export (/resume)
  activity        - GitHub activity
  linkedin        - Open LinkedIn profile
  github          - Open GitHub profile
  contact         - Display email & social handles
  clear | cls     - Clear terminal buffer`,
        });
        break;

      case 'whoami':
        next.push({
          type: 'success',
          text: `SAYAN DEB // Software Developer
Focus: Full-Stack Web, Systems Tooling, Computer Vision & Quant Modeling
Location: Kolkata, West Bengal, India`,
        });
        break;

      case 'bio':
        next.push({
          type: 'output',
          text: `"It's mostly Python, C++ and DSA, a lot of figuring things out, breaking stuff, and slowly getting it. I keep reading about Web3, blockchain, finance (quant), AI/ML and want to get into someday. Still pretty early on all of them. Hoping to contribute to open source and find people and projects I can actually learn from."`,
        });
        break;

      case 'education':
        next.push({
          type: 'output',
          text: `1. Heritage Institute of Technology, Kolkata — B.Tech ECE (2025–2029)
2. Purba Barasat Adarsha Bidyapeeth — Higher Secondary (Science PCMB)`,
        });
        break;

      case 'skills':
        next.push({
          type: 'output',
          text: `LANGUAGES: TypeScript, JavaScript, C++, C, Python, Kotlin, SQL
FRAMEWORKS: Next.js, React, Tailwind CSS, Framer Motion, TensorFlow.js, MediaPipe, WebGL
TOOLING: CodeMirror, TeX Live, Web Crypto, HTML5 Canvas, BLE GATT, Git
CORE: Data Structures & Algorithms, Local-First Tooling, Quantitative Finance`,
        });
        break;

      case 'projects':
        next.push({
          type: 'output',
          text: projects
            .map(
              (p) =>
                `  [0${p.id}] ${p.title} -> ${p.demoUrl || p.githubUrl || 'Private'}`,
            )
            .join('\n'),
        });
        break;

      case 'open': {
        const id = /^\d+$/.test(arg) ? parseInt(arg, 10) : NaN;
        const proj = projects.find((p) => p.id === id);
        if (proj?.demoUrl) {
          window.open(proj.demoUrl, '_blank', 'noopener,noreferrer');

          next.push({
            type: 'success',
            text: `Opened [${proj.id}] ${proj.title} -> ${proj.demoUrl}`,
          });
        } else {
          next.push({
            type: 'error',
            text: proj?.isPrivate
              ? 'Private project. Use dossier 4 for details.'
              : `Invalid project id "${arg}". Use 1 through 7.`,
          });
        }
        break;
      }

      case 'dossier': {
        const id = /^\d+$/.test(arg) ? parseInt(arg, 10) : NaN;
        const proj = projects.find((p) => p.id === id);
        if (proj) {
          next.push({
            type: 'success',
            text: `Opening dossier [${proj.id}] ${proj.title}...`,
          });
          setHistory(next);
          setInputVal('');
          closeCli();
          router.push(`/project/${proj.id}`);
          return;
        }
        next.push({
          type: 'error',
          text: `Invalid project id "${arg}". Use 1 through 7.`,
        });
        break;
      }

      case 'blog': {
        const cleanSlug = arg
          .trim()
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9-]/g, '');
        const targetPath = cleanSlug ? `/blog/${cleanSlug}` : '/blog';
        next.push({
          type: 'success',
          text: `Navigating to ${targetPath}...`,
        });
        setHistory(next);
        setInputVal('');
        closeCli();
        router.push(targetPath);
        return;
      }

      case 'activity':
        closeCli();
        router.push('/activity');
        return;
      case 'links': {
        next.push({
          type: 'success',
          text: 'Navigating to /links...',
        });
        setHistory(next);
        setInputVal('');
        closeCli();
        router.push('/links');
        return;
      }

      case 'resume': {
        next.push({
          type: 'success',
          text: 'Navigating to /resume...',
        });
        setHistory(next);
        setInputVal('');
        closeCli();
        router.push('/resume');
        return;
      }

      case 'linkedin':
        window.open(
          'https://www.linkedin.com/in/hellosayandeb',
          '_blank',
          'noopener,noreferrer',
        );
        next.push({
          type: 'success',
          text: 'Opened https://www.linkedin.com/in/hellosayandeb',
        });
        break;

      case 'github':
        window.open(
          'https://github.com/helloSayanDeb',
          '_blank',
          'noopener,noreferrer',
        );
        next.push({
          type: 'success',
          text: 'Opened https://github.com/helloSayanDeb',
        });
        break;

      case 'contact':
        next.push({
          type: 'output',
          text: `Email: sayandeb2006@gmail.com
GitHub: https://github.com/helloSayanDeb
X: https://x.com/helloSayanDeb
LinkedIn: https://www.linkedin.com/in/hellosayandeb
Telegram: https://t.me/helloSayanDeb`,
        });
        break;

      case 'clear':
      case 'cls':
        setHistory([]);
        setInputVal('');
        return;

      default:
        next.push({
          type: 'error',
          text: `Unknown command "${cmd}". Type "help" for valid commands.`,
        });
        break;
    }

    setHistory(next);
    setInputVal('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!commandHistory.length) return;
      const nextIdx =
        historyIndex === -1
          ? commandHistory.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInputVal(commandHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!commandHistory.length || historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= commandHistory.length) {
        setHistoryIndex(-1);
        setInputVal('');
      } else {
        setHistoryIndex(nextIdx);
        setInputVal(commandHistory[nextIdx]);
      }
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="console frost"
      aria-labelledby="console-title"
      onCancel={(e) => {
        e.preventDefault();
        closeCli();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) closeCli();
      }}
    >
      <div>
        <header>
          <Terminal size={19} />
          <h2 id="console-title">Command line</h2>
          <button aria-label="Close CLI" onClick={closeCli}>
            <CloseIcon />
          </button>
        </header>
        <div className="output" ref={logRef} role="log" aria-live="polite">
          {history.length === 0 && (
            <p>
              Choose a command or type <code>help</code> to see all options.
            </p>
          )}
          {history.map((line, i) => (
            <p data-line={line.type} key={i}>
              {line.text}
            </p>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeCommand(inputVal);
          }}
        >
          <span aria-hidden="true">›</span>
          <input
            ref={inputRef}
            aria-label="CLI command input"
            autoComplete="off"
            spellCheck={false}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command…"
          />
          <button aria-label="Run command">
            <CornerDownLeft size={16} />
          </button>
        </form>
        <nav aria-label="CLI command shortcuts">
          {SHORTCUT_CHIPS.filter((c) =>
            c.startsWith(inputVal.toLowerCase()),
          ).map((c) => (
            <button
              key={c}
              onClick={() => {
                executeCommand(c);
                inputRef.current?.focus();
              }}
            >
              {c}
            </button>
          ))}
        </nav>
      </div>
    </dialog>
  );
}
