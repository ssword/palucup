export default function BracketCard({ matchKey, match, teams, isGrandFinal, onClick }) {
  const t1Name = match.t[0] !== null ? teams[match.t[0]][0].name : '?';
  const t2Name = match.t[1] !== null ? teams[match.t[1]][0].name : '?';

  let t1Cls = 'italic font-black';
  let t2Cls = 'italic font-black';

  if (match.winner !== null) {
    t1Cls += ' finished-text';
    t2Cls += ' finished-text';
  } else if (match.t[0] !== null && match.t[1] !== null) {
    t1Cls += ' active-text';
    t2Cls += ' active-text';
  }

  const labels = {
    m1: 'Match 01', m2: 'Match 02', m3: "Winners' Semi",
    m4: "Losers' Semi", m5: "Losers' Final", m6: 'Grand Final (BO3)',
  };

  if (isGrandFinal) {
    return (
      <div onClick={onClick} className="bracket-card !w-[260px] bg-yellow-500/5">
        <p className="text-[8px] font-black text-yellow-500/40 uppercase tracking-[0.2em] mb-2 text-center">
          {labels[matchKey]}
        </p>
        <div className="flex justify-between items-center px-2">
          <span className={`font-black italic text-lg text-gray-500 uppercase`}>{t1Name}</span>
          <div className="flex flex-col items-center">
            <span className="text-4xl font-[900] text-yellow-500 italic">{match.score[0]}:{match.score[1]}</span>
            <span className="text-[8px] text-gray-700 font-bold uppercase tracking-widest">Score</span>
          </div>
          <span className={`font-black italic text-lg text-gray-500 uppercase text-right`}>{t2Name}</span>
        </div>
      </div>
    );
  }

  return (
    <div onClick={onClick} className="bracket-card">
      <div className="text-[8px] text-gray-700 mb-2 font-bold uppercase tracking-tighter">{labels[matchKey]}</div>
      <div className="italic font-black text-sm flex justify-between">
        <span className={t1Cls}>{t1Name}</span>
        <span className={t2Cls}>{t2Name}</span>
      </div>
    </div>
  );
}
