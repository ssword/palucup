'use client';

import { useState } from 'react';
import { TEAM_CONF } from '@/lib/constants';

export default function DraftSequenceModal({ pickOrder, onApply, onClose }) {
  const [tempOrder, setTempOrder] = useState([...pickOrder]);

  function pushSeq(id) {
    setTempOrder(prev => {
      const next = prev.length >= 16 ? [] : [...prev];
      next.push(id);
      return next;
    });
  }

  function clearSeq() {
    setTempOrder([]);
  }

  function applySeq() {
    onApply([...tempOrder]);
    onClose();
  }

  const teamButtons = [
    { id: 0, bg: 'bg-blue-900/20', border: 'border-blue-500/30', text: 'text-blue-400', label: '1队' },
    { id: 1, bg: 'bg-green-900/20', border: 'border-green-500/30', text: 'text-green-400', label: '2队' },
    { id: 2, bg: 'bg-purple-900/20', border: 'border-purple-500/30', text: 'text-purple-400', label: '3队' },
    { id: 3, bg: 'bg-red-900/20', border: 'border-red-500/30', text: 'text-red-400', label: '4队' },
  ];

  return (
    <div className="fixed inset-0 z-100 bg-black/95 backdrop-blur-[10px] flex items-center justify-center p-6">
      <div className="bg-gray-900 border border-blue-500 p-10 rounded-[2.5rem] max-w-xl w-full">
        <h2 className="text-xl font-black mb-8 text-center text-white italic">选人顺序设定</h2>
        <div className="grid grid-cols-8 gap-2 mb-10 bg-black/50 p-4 rounded-xl border border-gray-800">
          {tempOrder.map((id, i) => (
            <div key={i} className={`p-2.5 rounded bg-gray-800 ${TEAM_CONF[id].cls} text-[10px] font-black text-center border border-gray-700`}>
              {i + 1}:{TEAM_CONF[id].name[0]}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-4 mb-10">
          {teamButtons.map(t => (
            <button key={t.id} onClick={() => pushSeq(t.id)} className={`py-3 ${t.bg} border ${t.border} rounded-xl font-black ${t.text}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex justify-between items-center">
          <button onClick={clearSeq} className="text-gray-400 hover:text-white underline text-sm">清除</button>
          <button onClick={applySeq} className="px-12 py-3 bg-blue-600 rounded-xl font-black">确认应用</button>
        </div>
      </div>
    </div>
  );
}
