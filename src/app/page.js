'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { loadGlobalData } from '@/lib/data-hub';

export default function HomePage() {
  const router = useRouter();
  const [date, setDate] = useState('');
  const [visible, setVisible] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
    setVisible(true);
    loadGlobalData();
  }, []);

  function jumpTo(type) {
    setVisible(false);
    setTimeout(() => {
      router.push(`/${type}?date=${date}`);
    }, 400);
  }

  function exportDatabase() {
    const raw = localStorage.getItem('PALU_CUP_DATABASE');
    if (!raw) { alert('本地无备份数据'); return; }
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `palucup-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.players) {
          localStorage.setItem('PALU_CUP_DATABASE', ev.target.result);
          alert('数据导入成功！');
          location.reload();
        }
      } catch {
        alert('读取失败，请检查文件。');
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className={`transition-opacity duration-700 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      <div className="header-bar">
        <div className="flex items-center gap-10">
          <div className="event-name">帕鲁杯管理中心</div>
          <div className="flex items-center bg-white/5 border border-white/10 rounded-lg px-4 py-1.5">
            <span className="text-[11px] font-black text-gray-500 mr-4 tracking-widest">比赛日期</span>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="bg-transparent border-none text-white font-bold text-sm focus:outline-none"
            />
          </div>
        </div>
        <div className="data-tools">
          <div className="text-[10px] font-black text-green-500/60 mr-4 tracking-widest">● 数据同步已就绪</div>
          <button className="btn-data" onClick={exportDatabase}>导出备份</button>
          <button className="btn-data" onClick={() => fileInputRef.current?.click()}>导入备份</button>
          <input ref={fileInputRef} type="file" className="hidden" accept=".json" onChange={importData} />
        </div>
      </div>

      <div className="portal-container">
        <div className="portal-card group" onClick={() => jumpTo('draft')}>
          <div className="portal-bg-text" style={{ left: '-2vw' }}>DRAFT</div>
          <div className="portal-content">
            <h2 className="portal-title italic uppercase">选人看板</h2>
            <div className="h-1.5 w-16 bg-yellow-500 mx-auto mt-8 transition-all group-hover:w-32" />
          </div>
          <div className="portal-line bg-yellow-500" />
        </div>

        <div className="portal-card group" onClick={() => jumpTo('stats')}>
          <div className="portal-bg-text" style={{ right: '-2vw' }}>STATS</div>
          <div className="portal-content">
            <h2 className="portal-title italic uppercase">战绩结算</h2>
            <div className="h-1.5 w-16 bg-blue-500 mx-auto mt-8 transition-all group-hover:w-32" />
          </div>
          <div className="portal-line bg-blue-500" />
        </div>
      </div>
    </div>
  );
}
