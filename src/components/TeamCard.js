import { POS_MAP, POS_LABELS } from '@/lib/constants';
import PlayerCard from './PlayerCard';

export default function TeamCard({ team, teamConf, idx, isActive }) {
  return (
    <div
      id={`team-${idx}`}
      className={`team-card bg-gray-900/40 border border-gray-800 p-6 rounded-[2.5rem] transition-all duration-500 ${isActive ? 'active' : ''}`}
    >
      <div className="flex justify-between items-center mb-5">
        <h2 className={`font-black ${teamConf.cls} text-lg tracking-tight id-text uppercase pr-4`}>{teamConf.name}</h2>
        <span className="text-2xl font-mono font-black text-white shrink-0">{getAvgMMR(team)}</span>
      </div>
      <div className="space-y-1.5 mb-6 min-h-[220px]">
        {team.slice(1).map((p, i) => (
          <PlayerCard key={p.name + i} player={p} variant="slot" teamIdx={idx} />
        ))}
      </div>
      <div className="flex justify-between bg-black/40 p-2.5 rounded-2xl border border-gray-800">
        {POS_LABELS.map((label, i) => {
          const val = POS_MAP[i];
          let cls = 'pos-off';
          if (team.some(x => x.main === val)) cls = 'pos-main';
          else if (team.some(x => x.subs && x.subs.includes(val))) cls = 'pos-sub';
          return (
            <span key={val} className={`pos-node ${cls} scale-110`}>
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function getAvgMMR(team) {
  const validMMRs = team.map(p => parseInt(p.mmr)).filter(m => !isNaN(m));
  return validMMRs.length ? Math.round(validMMRs.reduce((a, b) => a + b, 0) / validMMRs.length) : 0;
}
