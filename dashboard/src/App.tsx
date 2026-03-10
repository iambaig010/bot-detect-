import { useEffect, useState, useCallback } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { fetchSignals, fetchActions, fetchScores, fetchTopIps } from './api';

const ACTION_COLORS: Record<string, string> = {
  allow:     '#22c55e',
  challenge: '#f59e0b',
  block:     '#ef4444',
};

const SCORE_COLORS = ['#22c55e','#84cc16','#f59e0b','#f97316','#ef4444'];

type Signal = {
  id: number;
  ip: string;
  verdict: string;
  score: number;
  action: string;
  flags: string[];
  created_at: string;
};

type ActionRow  = { action: string; count: string };
type ScoreRow   = { bucket: string; count: string };
type IpRow      = { ip: string; hits: string; max_score: string; blocks: string };

export default function App() {
  const [signals,  setSignals]  = useState<Signal[]>([]);
  const [actions,  setActions]  = useState<ActionRow[]>([]);
  const [scores,   setScores]   = useState<ScoreRow[]>([]);
  const [topIps,   setTopIps]   = useState<IpRow[]>([]);
  const [lastSync, setLastSync] = useState<string>('—');

  const refresh = useCallback(async () => {
    const [s, a, sc, t] = await Promise.all([
      fetchSignals(), fetchActions(), fetchScores(), fetchTopIps()
    ]);
    setSignals(s);
    setActions(a);
    setScores(sc);
    setTopIps(t);
    setLastSync(new Date().toLocaleTimeString());
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [refresh]);

  const totalSignals = signals.length;
  const botCount     = signals.filter(s => s.verdict === 'bot').length;
  const blockCount   = actions.find(a => a.action === 'block')?.count || '0';

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff' }}>🛡️ ATIG Dashboard</h1>
          <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>Automated Threat Intelligence Gateway</p>
        </div>
        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
          Auto-refresh every 5s · Last sync: <span style={{ color: '#94a3b8' }}>{lastSync}</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Signals',  value: totalSignals, color: '#6366f1' },
          { label: 'Bots Detected',  value: botCount,     color: '#ef4444' },
          { label: 'IPs Blocked',    value: blockCount,   color: '#f59e0b' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: '#1a1d27', border: '1px solid #2d3148', borderRadius: '10px', padding: '20px' }}>
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '6px' }}>{label}</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>

        {/* Action Breakdown Pie */}
        <div style={{ background: '#1a1d27', border: '1px solid #2d3148', borderRadius: '10px', padding: '20px' }}>
          <h2 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px', color: '#94a3b8' }}>Action Breakdown</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={actions} dataKey="count" nameKey="action" cx="50%" cy="50%" outerRadius={80} label={({ action }) => action}>
                {actions.map((entry) => (
                  <Cell key={entry.action} fill={ACTION_COLORS[entry.action] || '#6366f1'} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Score Distribution Bar */}
        <div style={{ background: '#1a1d27', border: '1px solid #2d3148', borderRadius: '10px', padding: '20px' }}>
          <h2 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px', color: '#94a3b8' }}>Score Distribution</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={scores}>
              <XAxis dataKey="bucket" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #2d3148', borderRadius: '6px' }} />
              <Bar dataKey="count" radius={[4,4,0,0]}>
                {scores.map((_entry, i) => (
                  <Cell key={i} fill={SCORE_COLORS[i % SCORE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top IPs Table */}
      <div style={{ background: '#1a1d27', border: '1px solid #2d3148', borderRadius: '10px', padding: '20px', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px', color: '#94a3b8' }}>Top Flagged IPs</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #2d3148', color: '#64748b' }}>
              {['IP', 'Hits', 'Max Score', 'Blocks'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 12px', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {topIps.map((row, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #1e2235' }}>
                <td style={{ padding: '10px 12px', fontFamily: 'monospace', color: '#a5b4fc' }}>{row.ip}</td>
                <td style={{ padding: '10px 12px' }}>{row.hits}</td>
                <td style={{ padding: '10px 12px', color: Number(row.max_score) >= 80 ? '#ef4444' : Number(row.max_score) >= 50 ? '#f59e0b' : '#22c55e' }}>
                  {row.max_score}
                </td>
                <td style={{ padding: '10px 12px', color: Number(row.blocks) > 0 ? '#ef4444' : '#64748b' }}>{row.blocks}</td>
              </tr>
            ))}
            {topIps.length === 0 && (
              <tr><td colSpan={4} style={{ padding: '16px 12px', color: '#64748b', textAlign: 'center' }}>No data yet</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Live Signal Feed */}
      <div style={{ background: '#1a1d27', border: '1px solid #2d3148', borderRadius: '10px', padding: '20px' }}>
        <h2 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px', color: '#94a3b8' }}>Live Signal Feed <span style={{ fontSize: '0.72rem', color: '#64748b' }}>(latest 20)</span></h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {signals.map((s) => (
            <div key={s.id} style={{
              display: 'grid', gridTemplateColumns: '1fr auto auto auto',
              alignItems: 'center', gap: '12px',
              padding: '10px 14px', borderRadius: '8px',
              background: '#0f1117', border: `1px solid ${ACTION_COLORS[s.action] || '#2d3148'}22`
            }}>
              <div>
                <span style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: '#a5b4fc' }}>{s.ip}</span>
                <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '10px' }}>
                  {s.flags?.length ? s.flags.slice(0,3).join(', ') + (s.flags.length > 3 ? ` +${s.flags.length - 3}` : '') : 'no flags'}
                </span>
              </div>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>score: <strong>{s.score}</strong></span>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(s.created_at).toLocaleTimeString()}</span>
              <span style={{
                fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px',
                borderRadius: '4px', textTransform: 'uppercase',
                background: `${ACTION_COLORS[s.action]}22`,
                color: ACTION_COLORS[s.action] || '#94a3b8'
              }}>{s.action}</span>
            </div>
          ))}
          {signals.length === 0 && (
            <div style={{ color: '#64748b', fontSize: '0.85rem', textAlign: 'center', padding: '16px' }}>
              No signals yet — run a scan from the demo page
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
