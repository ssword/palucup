import { POS_MAP, POS_LABELS } from '@/lib/constants';

export default function PosNodes({ player, scale = '' }) {
  return (
    <div className={`flex space-x-1 shrink-0 ${scale} origin-right`}>
      {POS_LABELS.map((label, i) => {
        const val = POS_MAP[i];
        let cls = 'pos-off';
        if (player.main === val) cls = 'pos-main';
        else if (player.subs && player.subs.includes(val)) cls = 'pos-sub';
        return (
          <span key={val} className={`pos-node ${cls}`}>
            {label}
          </span>
        );
      })}
    </div>
  );
}
