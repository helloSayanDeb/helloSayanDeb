'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ArrowUpRight } from 'lucide-react';
import { socials } from '@/data/profile';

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

export function TelemetrySection() {
  const [activeCell, setActiveCell] = useState<{
    date: string;
    count: number;
  } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [latestPush, setLatestPush] = useState<PushEventInfo | null>(null);
  const [contributions, setContributions] = useState<ContributionDay[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  const fetchAllTelemetry = useCallback(async () => {
    try {
      const res = await fetch(
        'https://api.github.com/users/helloSayanDeb/events/public',
        {
          signal: AbortSignal.timeout(8000),
          headers: { Accept: 'application/vnd.github.v3+json' },
        },
      );
      if (res.ok) {
        const events = await res.json();
        const push = events.find(
          (e: { type: string }) => e.type === 'PushEvent',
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
                { signal: AbortSignal.timeout(2500) },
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
            Math.round((now.getTime() - date.getTime()) / (1000 * 60 * 60)),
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
      // Leave the last successful result in place.
    }

    try {
      const res = await fetch(
        'https://github-contributions-api.jogruber.de/v4/helloSayanDeb?y=last',
        { signal: AbortSignal.timeout(8000) },
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.contributions && Array.isArray(data.contributions)) {
          const days: ContributionDay[] = data.contributions.map(
            (c: { date: string; count: number; level: number }) => ({
              date: c.date,
              count: c.count,
              level: c.level,
            }),
          );
          const rawSlice = days.slice(-168);
          setContributions(alignToWeeks(rawSlice));
          if (data.total && typeof data.total.lastYear === 'number') {
            setTotalCount(data.total.lastYear);
          }
        }
      }
    } catch {
      // Leave the last successful result in place.
    }
    setLoaded(true);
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

  const periods = contributions.filter((d) => !d.isPad);
  const count = periods.reduce((sum, d) => sum + d.count, 0);
  return (
    <section className="activity">
      <div className="activity-heading">
        <h1>GitHub activity</h1>
        <button
          className="frost"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw size={15} />
          {isRefreshing ? 'Updating…' : 'Refresh'}
        </button>
      </div>
      <h2>Contributions</h2>
      <div className="frost">
        {periods.length ? (
          <>
            <div className="pulse-info">
              <strong>{count} in the last 24 weeks</strong>
              <span aria-live="polite">
                {activeCell
                  ? activeCell.date +
                    ' · ' +
                    activeCell.count +
                    ' contributions'
                  : periods[0].date + ' – ' + periods[periods.length - 1].date}
              </span>
            </div>
            <div className="heat" role="group" aria-label="Daily contributions">
              {contributions.map((day) =>
                day.isPad ? (
                  <i key={day.date} />
                ) : (
                  <button
                    key={day.date}
                    className={'lv' + Math.min(4, day.level)}
                    aria-label={day.date + ' · ' + day.count + ' contributions'}
                    onFocus={() => setActiveCell(day)}
                    onBlur={() => setActiveCell(null)}
                    onMouseEnter={() => setActiveCell(day)}
                    onMouseLeave={() => setActiveCell(null)}
                    onClick={() => setActiveCell(day)}
                  />
                ),
              )}
            </div>
          </>
        ) : (
          <p role="status">
            {loaded
              ? 'Contribution history is unavailable right now.'
              : 'Loading contributions…'}
          </p>
        )}
        <footer>
          <a href={socials.GitHub}>
            @helloSayanDeb <ArrowUpRight size={14} />
          </a>
          {totalCount !== null && <span>{totalCount} over the last year</span>}
        </footer>
      </div>
      <h2>Latest public push</h2>
      <div className="frost commit">
        {latestPush ? (
          <>
            <div className="commit-title">
              <a href={latestPush.repoUrl}>
                {latestPush.repo.split('/').pop()} ↗
              </a>
              <small>{latestPush.timeAgo}</small>
            </div>
            <p>{latestPush.message}</p>
            <footer>
              <span>{latestPush.branch}</span>
              <a href={latestPush.commitUrl}>{latestPush.commitHash} ↗</a>
            </footer>
          </>
        ) : (
          <p>
            {loaded ? 'No recent public push available.' : 'Checking GitHub…'}
          </p>
        )}
      </div>
      <footer>
        <a href={socials.GitHub + '?tab=repositories'}>
          Browse all repositories ↗
        </a>
      </footer>
    </section>
  );
}
