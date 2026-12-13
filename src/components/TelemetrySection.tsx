'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useSite } from './SiteContext';
import { ArrowUpRightIcon } from './SiteIcons';

interface ContributionDay {
  date: string;
  count: number;
  level: number;
  isPad?: boolean;
}

interface PushEventInfo {
  repo: string;
  repoUrl: string;
  commitHash: string;
  commitUrl: string;
  message: string;
  branch: string;
  timeAgo: string;
}

function alignToWeeks(data: ContributionDay[]): ContributionDay[] {
  if (data.length === 0) return [];
  const first = new Date(`${data[0].date}T00:00:00Z`);
  const startDay = first.getUTCDay();
  const result: ContributionDay[] = [];

  for (let i = startDay - 1; i >= 0; i--) {
    const d = new Date(first);
    d.setUTCDate(d.getUTCDate() - (i + 1));
    result.push({
      date: d.toISOString().split('T')[0],
      count: 0,
      level: 0,
      isPad: true,
    });
  }

  result.push(...data);
  return result;
}

function getFallbackContributions(anchorIso = '2026-12-13'): ContributionDay[] {
  const days: ContributionDay[] = [];
  const anchor = new Date(`${anchorIso}T00:00:00Z`);
  for (let i = 167; i >= 0; i--) {
    const d = new Date(anchor);
    d.setUTCDate(d.getUTCDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayOfWeek = d.getUTCDay();
    const rand = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const absRand = Math.abs(rand);

    let count = 0;
    let level = 0;
    if (dayOfWeek !== 0 && absRand > 0.86) {
      count = Math.floor(absRand * 4) + 1;
      level = count >= 4 ? 4 : count >= 3 ? 3 : count >= 2 ? 2 : 1;
    }

    days.push({ date: dateStr, count, level });
  }
  return alignToWeeks(days);
}

const INITIAL_FALLBACK_MATRIX = getFallbackContributions('2026-12-13');

export function TelemetrySection() {
  const { openCli } = useSite();
  const [activeCell, setActiveCell] = useState<{
    date: string;
    count: number;
  } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [latestPush, setLatestPush] = useState<PushEventInfo>({
    repo: 'helloSayanDeb/latex-editor',
    repoUrl: 'https://github.com/helloSayanDeb/latex-editor',
    commitHash: '7bec197',
    commitUrl:
      'https://github.com/helloSayanDeb/latex-editor/commit/7bec19742e6b5569c16711055d55ceaeead3207a',
    message: 'feat: update Vezquill local TeX compilation and vector PDF viewer',
    branch: 'main',
    timeAgo: 'recently',
  });
  const [contributions, setContributions] = useState<ContributionDay[]>(
    INITIAL_FALLBACK_MATRIX
  );
  const [totalCount, setTotalCount] = useState<number>(29);

  const fetchAllTelemetry = useCallback(async () => {
    try {
      const res = await fetch(
        'https://api.github.com/users/helloSayanDeb/events/public',
        {
          headers: { Accept: 'application/vnd.github.v3+json' },
        }
      );
      if (res.ok) {
        const events = await res.json();
        const push = events.find(
          (e: { type: string }) => e.type === 'PushEvent'
        );
        if (push) {
          const repoName = push.repo.name;
          const branchName = push.payload?.ref
            ? push.payload.ref.replace('refs/heads/', '')
            : 'main';
          const headSha = push.payload?.head || '';
          const shortSha = headSha ? headSha.slice(0, 7) : 'head';
          let commitMsg = push.payload?.commits?.[0]?.message?.split('\n')[0];

          if (!commitMsg && headSha && repoName) {
            try {
              const commitRes = await fetch(
                `https://api.github.com/repos/${repoName}/commits/${headSha}`,
                { signal: AbortSignal.timeout(2500) }
              );
              if (commitRes.ok) {
                const commitData = await commitRes.json();
                commitMsg = commitData.commit?.message?.split('\n')[0];
              }
            } catch {
              // ignore timeout
            }
          }

          if (!commitMsg) {
            commitMsg = `Dispatched push to ${branchName} (${shortSha})`;
          }

          const date = new Date(push.created_at);
          const now = new Date();
          const diffHours = Math.max(
            0,
            Math.round((now.getTime() - date.getTime()) / (1000 * 60 * 60))
          );
          const timeAgo =
            diffHours <= 1
              ? 'just now'
              : diffHours < 24
              ? `${diffHours}h ago`
              : `${Math.round(diffHours / 24)}d ago`;

          setLatestPush({
            repo: repoName,
            repoUrl: `https://github.com/${repoName}`,
            commitHash: shortSha,
            commitUrl: headSha
              ? `https://github.com/${repoName}/commit/${headSha}`
              : `https://github.com/${repoName}`,
            message: commitMsg,
            branch: branchName,
            timeAgo,
          });
        }
      }
    } catch {
      // keep fallback push
    }

    try {
      const res = await fetch(
        'https://github-contributions-api.jogruber.de/v4/helloSayanDeb?y=last'
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.contributions && Array.isArray(data.contributions)) {
          const days: ContributionDay[] = data.contributions.map(
            (c: { date: string; count: number; level: number }) => ({
              date: c.date,
              count: c.count,
              level: c.level,
            })
          );
          const rawSlice = days.slice(-168);
          setContributions(alignToWeeks(rawSlice));
          if (data.total && typeof data.total.lastYear === 'number') {
            setTotalCount(data.total.lastYear);
          }
        }
      }
    } catch {
      // keep fallback matrix
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const run = async () => {
      if (!ignore) {
        await fetchAllTelemetry();
      }
    };
    run();
    return () => {
      ignore = true;
    };
  }, [fetchAllTelemetry]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchAllTelemetry();
    setTimeout(() => setIsRefreshing(false), 450);
  };

  return (
    <section
      id="telemetry"
      className="sd-section"
      aria-labelledby="telemetry-title"
    >
      <div className="sd-tel-panel">
        <div className="sd-tel-head">
          <div>
            <p className="sd-eyebrow">03 // Live Telemetry · @helloSayanDeb</p>
            <h2 id="telemetry-title" className="sd-h2">
              Commit radar &amp; push log
            </h2>
          </div>

          <div className="sd-tel-controls">
            <span className="sd-count-pill">{totalCount}+ commits logged</span>
            <button
              type="button"
              className="sd-btn sd-btn-ghost sd-btn-sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label="Refresh live GitHub telemetry"
            >
              {isRefreshing ? 'Refreshing...' : 'Refresh ↻'}
            </button>
            <button
              type="button"
              className="sd-btn sd-btn-ghost sd-btn-sm"
              onClick={openCli}
            >
              &gt;_ CLI
            </button>
          </div>
        </div>

        <div
          className="sd-push-card"
          role="region"
          aria-label="Latest GitHub push"
        >
          <div className="sd-push-top">
            <span className="sd-push-branch">
              <i className="sd-live-dot" aria-hidden="true" />
              Latest Push · {latestPush.branch}
            </span>
            <span className="sd-push-time">{latestPush.timeAgo}</span>
          </div>
          <div className="sd-push-repo">
            <a
              href={latestPush.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {latestPush.repo} ↗
            </a>
            <a
              href={latestPush.commitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sd-push-sha"
            >
              #{latestPush.commitHash}
            </a>
          </div>
          <p className="sd-push-msg">&ldquo;{latestPush.message}&rdquo;</p>
        </div>

        <div className="sd-probe" aria-live="polite">
          <b>&gt; PROBE:</b>
          {activeCell ? (
            <span>
              {activeCell.date} — {activeCell.count}{' '}
              {activeCell.count === 1 ? 'commit' : 'commits'} recorded
            </span>
          ) : (
            <span>
              Hover or focus any cell below to inspect daily commit telemetry.
            </span>
          )}
        </div>

        <div className="sd-matrix-scroll">
          <div className="sd-matrix-wrap">
            <div className="sd-matrix-days" aria-hidden="true">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            <div
              className="sd-matrix-grid"
              role="group"
              aria-label="24-week commit activity matrix"
            >
              {contributions.map((day, idx) =>
                day.isPad ? (
                  <span
                    key={`pad-${day.date}-${idx}`}
                    className="sd-mcell sd-mcell-pad"
                    aria-hidden="true"
                  />
                ) : (
                  <button
                    key={`${day.date}-${idx}`}
                    type="button"
                    className={`sd-mcell lv-${Math.min(4, Math.max(0, day.level))}`}
                    onMouseEnter={() =>
                      setActiveCell({ date: day.date, count: day.count })
                    }
                    onMouseLeave={() => setActiveCell(null)}
                    onFocus={() =>
                      setActiveCell({ date: day.date, count: day.count })
                    }
                    onBlur={() => setActiveCell(null)}
                    onClick={() =>
                      setActiveCell({ date: day.date, count: day.count })
                    }
                    aria-label={`${day.date}: ${day.count} contributions`}
                  />
                )
              )}
            </div>
          </div>
        </div>

        <div className="sd-tel-foot">
          <div className="sd-legend">
            <span>Idle</span>
            <div className="sd-legend-boxes" aria-hidden="true">
              <span className="lv-0" />
              <span className="lv-1" />
              <span className="lv-2" />
              <span className="lv-3" />
              <span className="lv-4" />
            </div>
            <span>Active push</span>
          </div>

          <div className="sd-tel-links">
            <a
              href="https://github.com/helloSayanDeb"
              target="_blank"
              rel="noopener noreferrer"
              className="sd-text-link"
            >
              GitHub profile
              <ArrowUpRightIcon />
            </a>
            <a
              href="https://github.com/helloSayanDeb?tab=repositories"
              target="_blank"
              rel="noopener noreferrer"
              className="sd-text-link"
            >
              All repositories
              <ArrowUpRightIcon />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
