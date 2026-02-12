import PosNodes from './PosNodes';
import { POS_MAP, POS_LABELS } from '@/lib/constants';

export default function PlayerCard({ player, variant = 'pool', teamIdx = 0, onClick, isMuted = false }) {
  if (!player) return null;

  const titles = player.titles || 0;
  const crownStr = titles > 0 ? `👑 ${titles}` : <span className="opacity-0">-</span>;
  const mmrDisplay = (player.mmr === '/' || !player.mmr) ? '???' : player.mmr;
  const mainLabel = POS_LABELS[POS_MAP.indexOf(player.main)] || '?';
  const subLabels = player.subs ? player.subs.map(s => POS_LABELS[POS_MAP.indexOf(s)] || '?').join('/') : '';

  if (variant === 'slot') {
    return (
      <div className="bg-white/5 p-3 rounded-xl border border-white/5 mb-2 shadow-inner">
        <div className="slot-grid mb-1">
          <span className="text-xs font-black text-white id-text">{player.name}</span>
          <div className="flex items-center"><span className="stat-label">最佳</span><span className="stat-value">{player.mvps || 0}</span></div>
          <span className="text-[10px] text-yellow-500 font-black text-center">{titles > 0 ? '👑' : ''}</span>
          <div className="flex items-center justify-self-end"><span className="stat-label">KD</span><span className="stat-value">{player.kd || '1.0'}</span></div>
        </div>
        <div className="slot-grid border-t border-white/10 pt-1">
          <span className="text-[11px] font-black text-yellow-500 italic truncate">{mainLabel}{subLabels ? '/' + subLabels : ''}</span>
          <div className="flex items-center"><span className="stat-label">胜场</span><span className="stat-value">{player.wins || 0}</span></div>
          <div></div>
          <div className="flex items-center justify-self-end"><span className="stat-label">胜率</span><span className="stat-value">{player.wr || '50%'}</span></div>
        </div>
      </div>
    );
  }

  const isCap = variant === 'captain';
  const isClickable = variant === 'pool' && !isMuted;

  return (
    <div
      className={`bg-[#0f1012] border border-gray-800 p-4 rounded-[1.5rem] flex items-center ${
        isClickable ? 'cursor-pointer hover:border-yellow-500/50 transition-all' : 'opacity-80'
      } ${isMuted ? 'opacity-10 grayscale pointer-events-none' : ''}`}
      onClick={isClickable ? onClick : undefined}
    >
      <div className="stats-slot">
        <span className="text-xs text-yellow-500 font-black mb-1">{crownStr}</span>
        <span className="text-2xl font-mono font-black text-yellow-500 leading-none">{mmrDisplay}</span>
        <span className="text-[8px] font-black text-gray-600 mt-2 uppercase">{player.region || 'CN'}</span>
      </div>
      <div className="flex-grow ml-5 min-w-0">
        <div className="flex justify-between items-center mb-2">
          <h3 className={`${isCap ? 'text-lg' : 'text-2xl'} font-black text-white id-text pr-2`}>{player.name}</h3>
          <PosNodes player={player} scale={isCap ? 'scale-75' : 'scale-100'} />
        </div>
        <div className="grid grid-cols-4 gap-1 border-t border-gray-800 mt-1 pt-2 items-center">
          <div className="flex items-center whitespace-nowrap"><span className="stat-label">最佳</span><span className="stat-value text-blue-400">{player.mvps || 0}</span></div>
          <div className="flex items-center justify-self-center whitespace-nowrap"><span className="stat-label">KD</span><span className="stat-value">{player.kd || '1.0'}</span></div>
          <div className="flex items-center justify-self-center whitespace-nowrap"><span className="stat-label">胜场</span><span className="stat-value">{player.wins || 0}</span></div>
          <div className="flex items-center justify-self-end whitespace-nowrap"><span className="stat-label">胜率</span><span className="stat-value">{player.wr || '0%'}</span></div>
        </div>
      </div>
    </div>
  );
}
