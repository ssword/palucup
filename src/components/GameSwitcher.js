export default function GameSwitcher({ activeIdx, onChange, showG3, visible }) {
  if (!visible) return null;

  return (
    <div className="game-switcher">
      {['G1', 'G2', 'G3'].map((label, i) => {
        if (i === 2 && !showG3) return null;
        return (
          <button
            key={label}
            onClick={() => onChange(i)}
            className={`game-btn ${i === activeIdx ? 'active-game' : ''}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
