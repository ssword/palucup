'use client';

import { useState } from 'react';

export default function SetupModal({ teams, onApply }) {
  const [m1s1, setM1s1] = useState(0);
  const [m1s2, setM1s2] = useState(1);
  const [m2s1, setM2s1] = useState(2);
  const [m2s2, setM2s2] = useState(3);

  function handleApply() {
    const all = [m1s1, m1s2, m2s1, m2s2];
    if (new Set(all).size < 4) {
      alert('队伍不能重复！');
      return;
    }
    onApply([m1s1, m1s2], [m2s1, m2s2]);
  }

  const options = teams.map((t, idx) => (
    <option key={idx} value={idx}>Team {idx + 1} ({t[0].name})</option>
  ));

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 className="text-2xl font-black italic text-yellow-500 mb-6 uppercase text-center">初始化对阵</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] text-gray-500 font-bold mb-1 block">MATCH 01</label>
              <select className="setup-select" value={m1s1} onChange={e => setM1s1(Number(e.target.value))}>{options}</select>
              <select className="setup-select" value={m1s2} onChange={e => setM1s2(Number(e.target.value))}>{options}</select>
            </div>
            <div>
              <label className="text-[10px] text-gray-500 font-bold mb-1 block">MATCH 02</label>
              <select className="setup-select" value={m2s1} onChange={e => setM2s1(Number(e.target.value))}>{options}</select>
              <select className="setup-select" value={m2s2} onChange={e => setM2s2(Number(e.target.value))}>{options}</select>
            </div>
          </div>
          <button onClick={handleApply} className="w-full py-4 bg-yellow-500 text-black font-black rounded-xl uppercase text-sm mt-4">
            确认并开赛
          </button>
        </div>
      </div>
    </div>
  );
}
