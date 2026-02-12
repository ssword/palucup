export default function StatsEditor({ team, game, isWin, currentMVP, onSetMVP, onStatChange }) {
  return (
    <>
      {team.map(p => {
        if (!game.stats[p.name]) game.stats[p.name] = { kda: '0/0/0', nw: '0' };
        const s = game.stats[p.name];
        const isMVP = currentMVP === p.name;
        return (
          <tr key={p.name} className="player-row">
            <td className="pl-6">
              <span className={`font-black ${isWin ? 'active-text' : 'text-gray-500'} uppercase text-sm`}>{p.name}</span>
              <button onClick={() => onSetMVP(p.name)} className={`mvp-btn ${isMVP ? 'active' : ''}`}>MVP</button>
            </td>
            <td className="text-right pr-6 space-x-2">
              <input
                className="stat-input"
                placeholder="0/0/0"
                defaultValue={s.kda}
                onBlur={e => onStatChange(p.name, 'kda', e.target.value)}
              />
              <input
                className="stat-input text-gray-500"
                placeholder="0"
                defaultValue={s.nw}
                onBlur={e => onStatChange(p.name, 'nw', e.target.value)}
              />
            </td>
          </tr>
        );
      })}
    </>
  );
}
