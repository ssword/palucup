import BracketCard from './BracketCard';

export default function BracketView({ matches, teams, onSelectMatch }) {
  return (
    <div className="flex items-center justify-between bg-[#08090a] p-6 rounded-[2rem] border border-white/5 mb-6">
      <div className="flex flex-col gap-6">
        <BracketCard matchKey="m1" match={matches.m1} teams={teams} onClick={() => onSelectMatch('m1')} />
        <BracketCard matchKey="m2" match={matches.m2} teams={teams} onClick={() => onSelectMatch('m2')} />
      </div>
      <div className="bracket-connector" />
      <div className="flex flex-col gap-6">
        <BracketCard matchKey="m3" match={matches.m3} teams={teams} onClick={() => onSelectMatch('m3')} />
        <BracketCard matchKey="m4" match={matches.m4} teams={teams} onClick={() => onSelectMatch('m4')} />
      </div>
      <div className="bracket-connector" />
      <BracketCard matchKey="m5" match={matches.m5} teams={teams} onClick={() => onSelectMatch('m5')} />
      <div className="bracket-connector" />
      <BracketCard matchKey="m6" match={matches.m6} teams={teams} isGrandFinal onClick={() => onSelectMatch('m6')} />
    </div>
  );
}
