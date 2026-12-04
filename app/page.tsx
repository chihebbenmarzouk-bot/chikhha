'use client';

import { useMemo, useState, useEffect } from 'react';
import playersData from '@/data/players.json';
import { DEFAULT_WEIGHTS, Player, RankedPlayer, Weights } from '@/lib/types';
import { rankPlayers } from '@/lib/scoring';

type Filters = {
  q: string;
  position: string;
  region: string;
  status: string;
  nationality: string;
};

const STORAGE_KEY = 'pantheon-config-v1';

function loadWeights(): Weights {
  if (typeof window === 'undefined') return DEFAULT_WEIGHTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WEIGHTS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_WEIGHTS, ...parsed };
  } catch {
    return DEFAULT_WEIGHTS;
  }
}

export default function Page() {
  const allPlayers = (playersData.players as Player[]);
  const [weights, setWeights] = useState<Weights>(DEFAULT_WEIGHTS);
  const [hydrated, setHydrated] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [selected, setSelected] = useState<RankedPlayer | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [filters, setFilters] = useState<Filters>({ q: '', position: 'All', region: 'All', status: 'All', nationality: 'All' });

  useEffect(() => {
    setWeights(loadWeights());
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(weights));
  }, [weights, hydrated]);

  const ranked = useMemo(() => rankPlayers(allPlayers, weights), [allPlayers, weights]);

  const nationalities = useMemo(() => ['All', ...Array.from(new Set(allPlayers.map(p => p.nationality))).sort()], [allPlayers]);
  const regions = useMemo(() => ['All', ...Array.from(new Set(allPlayers.map(p => p.region))).sort()], [allPlayers]);

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return ranked.filter(p => {
      if (filters.position !== 'All' && p.position !== filters.position) return false;
      if (filters.region !== 'All' && p.region !== filters.region) return false;
      if (filters.status !== 'All' && p.status !== filters.status) return false;
      if (filters.nationality !== 'All' && p.nationality !== filters.nationality) return false;
      if (q && !`${p.name} ${p.nationality} ${p.clubs.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [ranked, filters]);

  const top3 = ranked.slice(0, 3);
  const comparePlayers = ranked.filter(p => compare.includes(p.id));

  function toggleCompare(id: string) {
    setCompare(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  function updateWeight<K extends keyof Weights>(key: K, value: number) {
    setWeights(w => ({ ...w, [key]: value }));
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="kicker">The Modern Era Pantheon</p>
        <h1>Football Pantheon</h1>
        <p className="subtitle">
          A minimal black-and-gold ranking of the top 500 male football players from the 2009-10 era onward, where complete
          performance stats are available. Ranking is lexicographic by tier: <strong>Stats</strong> first, then <strong>Trophies</strong>, then <strong>Crucial Moments &amp; World Impact</strong>.
        </p>
      </header>

      <section className="toolbar">
        <div className="control">
          <label>Search</label>
          <input value={filters.q} onChange={e => setFilters(f => ({ ...f, q: e.target.value }))} placeholder="Player, nation, club..." />
        </div>
        <div className="control">
          <label>Position</label>
          <select value={filters.position} onChange={e => setFilters(f => ({ ...f, position: e.target.value }))}>
            {['All','GK','DF','MF','FW'].map(v => <option key={v} value={v}>{v === 'All' ? 'All positions' : v}</option>)}
          </select>
        </div>
        <div className="control">
          <label>Region</label>
          <select value={filters.region} onChange={e => setFilters(f => ({ ...f, region: e.target.value }))}>
            {regions.map(v => <option key={v} value={v}>{v === 'All' ? 'All regions' : v}</option>)}
          </select>
        </div>
        <div className="control">
          <label>Nationality</label>
          <select value={filters.nationality} onChange={e => setFilters(f => ({ ...f, nationality: e.target.value }))}>
            {nationalities.map(v => <option key={v} value={v}>{v === 'All' ? 'All nationalities' : v}</option>)}
          </select>
        </div>
        <div className="control">
          <label>Status</label>
          <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            {['All','Active','Retired'].map(v => <option key={v} value={v}>{v === 'All' ? 'All statuses' : v}</option>)}
          </select>
        </div>
        <button className="btn" onClick={() => setShowConfig(true)}>Configure Formula</button>
      </section>

      <section className="podium">
        {top3.map(p => (
          <article key={p.id} className={`podium-card rank-${p.rank}`} onClick={() => setSelected(p)} role="button" tabIndex={0}>
            <div className="podium-rank">#{p.rank} · {p.position}</div>
            <div className="podium-name">{p.name}</div>
            <div className="podium-meta">{p.nationality} · {p.status}<br />{p.clubs.slice(0,2).join(' · ')}</div>
            <div className="podium-score">Stats {p.score.statsScore.toFixed(1)} · Trophies {p.score.trophyScore.toFixed(1)} · Impact {p.score.otherScore.toFixed(1)}</div>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">The 500</h2>
            <div className="panel-sub">Showing {filtered.length} of 500 · Click a player for full breakdown</div>
          </div>
          <div className="panel-sub">Era: 2009-10 onward · Male football · Canonical + configurable simulator</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th><th>Player</th><th>Pos</th><th>Nation</th><th>Status</th><th>Stats</th><th>Trophies</th><th>Impact</th><th>Total</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className={selected?.id === p.id ? 'selected' : ''}>
                  <td className="rank-cell">#{p.rank}</td>
                  <td>
                    <div className="name-cell">{p.name}</div>
                    <div className="muted" style={{fontSize:12}}>{p.clubs[0]}</div>
                  </td>
                  <td><span className="pill">{p.position}</span></td>
                  <td className="muted">{p.nationality}</td>
                  <td className="muted">{p.status}</td>
                  <td className="score">{p.score.statsScore.toFixed(2)}</td>
                  <td className="score">{p.score.trophyScore.toFixed(2)}</td>
                  <td className="score">{p.score.otherScore.toFixed(2)}</td>
                  <td className="score">{p.score.total.toFixed(2)}</td>
                  <td>
                    <div className="actions">
                      <button className="link-btn" onClick={() => setSelected(p)}>View</button>
                      <button className="link-btn" onClick={() => toggleCompare(p.id)}>{compare.includes(p.id) ? 'Remove' : 'Compare'}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {compare.length > 0 && (
        <div className="compare-bar">
          <div className="info"><strong>Compare:</strong> {comparePlayers.map(p => p.name).join(' vs ') || 'Select 2 players'}</div>
          <div style={{display:'flex', gap:8}}>
            <button className="btn" disabled={comparePlayers.length !== 2} onClick={() => setShowCompare(true)}>Open 1v1</button>
            <button className="btn secondary" onClick={() => { setCompare([]); setShowCompare(false); }}>Clear</button>
          </div>
        </div>
      )}

      {selected && <PlayerDrawer player={selected} onClose={() => setSelected(null)} />}
      {showConfig && <ConfigDrawer weights={weights} setWeight={updateWeight} onReset={() => setWeights(DEFAULT_WEIGHTS)} onClose={() => setShowConfig(false)} />}
      {showCompare && comparePlayers.length === 2 && <CompareDrawer a={comparePlayers[0]} b={comparePlayers[1]} onClose={() => setShowCompare(false)} />}
    </main>
  );
}

function PlayerDrawer({ player, onClose }: { player: RankedPlayer; onClose: () => void }) {
  const s = player.stats;
  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="drawer" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose}>×</button>
        <p className="kicker">#{player.rank} · {player.position} · {player.region}</p>
        <h2>{player.name}</h2>
        <div className="sub">{player.nationality} · {player.status} · Era {player.era}<br />{player.clubs.join(' · ')}</div>

        <div className="grid2">
          <Box k="Stats Score" v={player.score.statsScore.toFixed(2)} />
          <Box k="Trophy Score" v={player.score.trophyScore.toFixed(2)} />
          <Box k="Impact Score" v={player.score.otherScore.toFixed(2)} />
          <Box k="Total" v={player.score.total.toFixed(2)} />
        </div>

        <div className="section">
          <h3>Performance Stats (2009-10 onward)</h3>
          <div className="kv"><span>Appearances</span><span>{s.appearances}</span></div>
          <div className="kv"><span>Minutes</span><span>{s.minutes}</span></div>
          <div className="kv"><span>Goals</span><span>{s.goals}</span></div>
          <div className="kv"><span>Assists</span><span>{s.assists}</span></div>
          <div className="kv"><span>Successful dribbles</span><span>{s.successfulDribbles}</span></div>
          <div className="kv"><span>Key passes</span><span>{s.keyPasses}</span></div>
          <div className="kv"><span>Tackles</span><span>{s.tackles}</span></div>
          <div className="kv"><span>Interceptions</span><span>{s.interceptions}</span></div>
          <div className="kv"><span>Clean sheets</span><span>{s.cleanSheets}</span></div>
          <div className="kv"><span>Saves (GK)</span><span>{s.saves}</span></div>
        </div>

        <div className="section">
          <h3>Trophies</h3>
          <div className="kv"><span>Raw trophy count</span><span>{player.rawTrophyCount}</span></div>
          <div className="kv"><span>World Cup</span><span>{player.trophies.worldCup}</span></div>
          <div className="kv"><span>Continental cups</span><span>{player.trophies.continentalCup}</span></div>
          <div className="kv"><span>Champions League / top continental</span><span>{player.trophies.championsLeague}</span></div>
          <div className="kv"><span>Europa/secondary continental</span><span>{player.trophies.europaLeague}</span></div>
          <div className="kv"><span>League titles</span><span>{player.trophies.leagueTitles}</span></div>
          <div className="kv"><span>Domestic cups</span><span>{player.trophies.domesticCups}</span></div>
          <div className="kv"><span>Individual awards</span><span>{player.trophies.individualAwards}</span></div>
        </div>

        <div className="section">
          <h3>Crucial Moments &amp; World Impact</h3>
          <div className="kv"><span>Knockout goals</span><span>{player.impact.knockoutGoals}</span></div>
          <div className="kv"><span>Final goals</span><span>{player.impact.finalsGoals}</span></div>
          <div className="kv"><span>Semi-final goals</span><span>{player.impact.semifinalGoals}</span></div>
          <div className="kv"><span>Ballon d'Or wins</span><span>{player.impact.ballonDor}</span></div>
          <div className="kv"><span>Ballon d'Or podiums</span><span>{player.impact.ballonDorPodiums}</span></div>
          <div className="kv"><span>Major captaincy</span><span>{player.impact.captaincyMajor}/5</span></div>
          <div className="kv"><span>Cultural/tactical impact index</span><span>{player.impact.culturalImpact}/100</span></div>
        </div>

        <div className="section">
          <h3>Methodology Note</h3>
          <p>{player.bio}</p>
          <p>
            Stats are normalized by position and blended as volume + per-90 with a minimum-minutes reliability factor. Ranking uses a tiered lexicographic order: stats tier first, then trophies, then crucial moments/world impact.
          </p>
        </div>
      </aside>
    </div>
  );
}

function Box({ k, v }: { k: string; v: string }) {
  return <div className="stat-box"><div className="v">{v}</div><div className="k">{k}</div></div>;
}

function ConfigDrawer({ weights, setWeight, onReset, onClose }: {
  weights: Weights;
  setWeight: <K extends keyof Weights>(key: K, value: number) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="drawer config-drawer" onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose}>×</button>
        <p className="kicker">Simulator</p>
        <h2>Configure Formula</h2>
        <div className="sub">Adjust the ranking model. Changes apply instantly and are saved locally in your browser. The default is the canonical Pantheon formula.</div>

        <Range label="Stats weight" value={weights.stats} min={20} max={80} onChange={v => setWeight('stats', v)} />
        <Range label="Trophies weight" value={weights.trophies} min={5} max={50} onChange={v => setWeight('trophies', v)} />
        <Range label="Crucial moments & impact weight" value={weights.other} min={5} max={40} onChange={v => setWeight('other', v)} />
        <div className="divider" />
        <Range label="Stats: volume/career share" value={weights.statsVolume} min={20} max={80} onChange={v => setWeight('statsVolume', v)} />
        <Range label="Stats: per-90/efficiency share" value={weights.statsPer90} min={20} max={80} onChange={v => setWeight('statsPer90', v)} />
        <div className="divider" />
        <Range label="Stats tier size (lexicographic)" value={weights.tierSize} min={0.5} max={5} step={0.5} onChange={v => setWeight('tierSize', v)} />

        <p className="note">
          Lexicographic tiers: players are first grouped by stats score into tiers of this size. Trophies and impact break ties within the same stats tier. Smaller tier = closer to strict stats ranking; larger tier = more room for trophies/impact to decide.
        </p>
        <div style={{display:'flex', gap:8, marginTop:16}}>
          <button className="btn" onClick={onReset}>Reset canonical</button>
          <button className="btn secondary" onClick={onClose}>Close</button>
        </div>
      </aside>
    </div>
  );
}

function Range({ label, value, min, max, step=1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v:number)=>void }) {
  return (
    <div className="field">
      <div className="range-row"><span>{label}</span><span>{value}</span></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
    </div>
  );
}

function CompareDrawer({ a, b, onClose }: { a: RankedPlayer; b: RankedPlayer; onClose: () => void }) {
  const rows: Array<[string, string | number, string | number]> = [
    ['Rank', `#${a.rank}`, `#${b.rank}`],
    ['Position', a.position, b.position],
    ['Status', a.status, b.status],
    ['Stats score', a.score.statsScore.toFixed(2), b.score.statsScore.toFixed(2)],
    ['Trophy score', a.score.trophyScore.toFixed(2), b.score.trophyScore.toFixed(2)],
    ['Impact score', a.score.otherScore.toFixed(2), b.score.otherScore.toFixed(2)],
    ['Total', a.score.total.toFixed(2), b.score.total.toFixed(2)],
    ['Goals', a.stats.goals, b.stats.goals],
    ['Assists', a.stats.assists, b.stats.assists],
    ['Dribbles', a.stats.successfulDribbles, b.stats.successfulDribbles],
    ['Key passes', a.stats.keyPasses, b.stats.keyPasses],
    ['Raw trophies', a.rawTrophyCount, b.rawTrophyCount],
    ['Ballon d\'Or', a.impact.ballonDor, b.impact.ballonDor],
  ];
  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="drawer" style={{width:'min(860px,100vw)'}} onClick={e => e.stopPropagation()}>
        <button className="close" onClick={onClose}>×</button>
        <p className="kicker">1v1 Comparison</p>
        <h2>{a.name} <span style={{color:'var(--gold-soft)'}}>vs</span> {b.name}</h2>
        <div className="sub">Minimal head-to-head comparison using the current formula configuration.</div>
        <div className="compare-grid">
          {[a,b].map(p => (
            <div className="compare-col" key={p.id}>
              <h4>{p.name}</h4>
              <div className="meta">#{p.rank} · {p.nationality} · {p.position} · {p.status}</div>
              <div className="kv"><span>Stats</span><span>{p.score.statsScore.toFixed(2)}</span></div>
              <div className="kv"><span>Trophies</span><span>{p.score.trophyScore.toFixed(2)}</span></div>
              <div className="kv"><span>Impact</span><span>{p.score.otherScore.toFixed(2)}</span></div>
              <div className="kv"><span>Total</span><span>{p.score.total.toFixed(2)}</span></div>
            </div>
          ))}
        </div>
        <div className="section">
          <h3>Head-to-head</h3>
          {rows.map(([k,va,vb]) => (
            <div className="kv" key={k}><span>{k}</span><span>{va} · {vb}</span></div>
          ))}
        </div>
      </aside>
    </div>
  );
}
