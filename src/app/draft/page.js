'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { loadGlobalData, saveGlobalData } from '@/lib/data-hub';
import { TEAM_CONF as BASE_TEAM_CONF, DEFAULT_PICK_ORDER, POS_MAP, POS_LABELS } from '@/lib/constants';
import PlayerCard from '@/components/PlayerCard';
import TeamCard from '@/components/TeamCard';
import DraftSequenceModal from '@/components/DraftSequenceModal';

function DraftContent() {
  const searchParams = useSearchParams();
  const matchDate = searchParams.get('date') || new Date().toISOString().split('T')[0];

  const [globalDB, setGlobalDB] = useState(null);
  const [playersPool, setPlayersPool] = useState([]);
  const [draftData, setDraftData] = useState([[], [], [], []]);
  const [pickOrder, setPickOrder] = useState([...DEFAULT_PICK_ORDER]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isHistoryMode, setIsHistoryMode] = useState(false);
  const [teamConf, setTeamConf] = useState(BASE_TEAM_CONF.map(t => ({ ...t })));
  const [pickedNames, setPickedNames] = useState(new Set());
  const [showSeqModal, setShowSeqModal] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function init() {
      const db = await loadGlobalData();
      if (!db) { alert('云端数据为空，请先在主页导入数据！'); return; }
      setGlobalDB(db);

      if (db.daily && db.daily[matchDate]) {
        loadHistory(db, db.daily[matchDate]);
      } else if (db.players) {
        startNewDraft(db);
      } else {
        alert('云端数据为空，请先在主页导入数据！');
      }
    }
    init();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchDate]);

  function startNewDraft(db) {
    const allPlayers = Object.values(db.players);
    const caps = allPlayers.filter(p => p.type === 'C').sort((a, b) => (parseInt(b.mmr) || 0) - (parseInt(a.mmr) || 0)).slice(0, 4);
    const pool = allPlayers.filter(p => p.type !== 'C').sort((a, b) => (parseInt(b.mmr) || 0) - (parseInt(a.mmr) || 0));

    const newConf = BASE_TEAM_CONF.map((t, i) => ({
      ...t,
      name: caps[i] ? `${caps[i].name} 小队` : t.name,
    }));

    const newDraft = [[], [], [], []];
    caps.forEach((cap, i) => { newDraft[i] = [cap]; });

    setTeamConf(newConf);
    setDraftData(newDraft);
    setPlayersPool(pool);
    setCurrentIdx(0);
    setIsHistoryMode(false);
  }

  function loadHistory(db, history) {
    setIsHistoryMode(true);
    const newDraft = history.teams;
    const newConf = BASE_TEAM_CONF.map((t, i) => ({
      ...t,
      name: newDraft[i] && newDraft[i][0] ? `${newDraft[i][0].name} 小队` : t.name,
    }));
    setTeamConf(newConf);
    setDraftData(newDraft);
    setPlayersPool([]);
    setCurrentIdx(16);
  }

  const pickPlayer = useCallback((name) => {
    if (currentIdx >= 16 || isHistoryMode || !globalDB) return;

    const p = globalDB.players[name];
    if (!p) return;

    const tIdx = pickOrder[currentIdx];
    setDraftData(prev => {
      const next = prev.map(team => [...team]);
      next[tIdx] = [...next[tIdx], p];
      return next;
    });
    setPickedNames(prev => new Set([...prev, name]));
    setCurrentIdx(prev => prev + 1);
  }, [currentIdx, isHistoryMode, globalDB, pickOrder]);

  async function saveDraftResults() {
    if (currentIdx < 16) {
      if (!confirm('选人尚未结束，确定要保存当前阵容吗？')) return;
    }

    setSaving(true);
    const updatedDB = { ...globalDB };
    if (!updatedDB.daily) updatedDB.daily = {};
    updatedDB.daily[matchDate] = { teams: draftData, results: null };

    await saveGlobalData(updatedDB);
    setGlobalDB(updatedDB);
    setSaving(false);
    alert('阵容已成功同步至 Supabase 云端数据库！');
    window.location.href = '/';
  }

  const nextTeamIdx = currentIdx < 16 ? pickOrder[currentIdx] : -1;
  const statusText = isHistoryMode
    ? '已归档'
    : currentIdx >= 16
      ? '选人完毕'
      : `正在选择: ${teamConf[nextTeamIdx]?.name || ''}`;
  const progressText = isHistoryMode ? 'ARCHIVED' : currentIdx >= 16 ? 'DONE' : `进度 ${currentIdx + 1}/16`;

  return (
    <div className="p-8">
      {isHistoryMode && (
        <div className="history-watermark">历史记录</div>
      )}

      <div className="max-w-[1750px] mx-auto relative z-10">
        <div className="flex justify-between items-center mb-8 bg-gray-900/80 p-5 rounded-3xl border border-gray-800 shadow-2xl">
          <div className="flex items-center space-x-10">
            <Link href="/" className="text-2xl font-black text-yellow-500 italic tracking-tighter hover:opacity-80 transition-all">
              帕鲁杯管理中心
            </Link>
            <div className="flex items-center space-x-6 border-l border-gray-700 pl-6">
              <span className="text-xl font-bold text-white tracking-tight">{matchDate}</span>
              <span className="text-sm font-bold text-yellow-500 bg-yellow-500/10 px-3 py-1 rounded-full">{statusText}</span>
              <span className="px-3 py-0.5 bg-gray-800 text-gray-400 rounded-full text-[10px] font-mono font-bold">{progressText}</span>
            </div>
          </div>
          <div className="flex space-x-3">
            {!isHistoryMode ? (
              <>
                <button onClick={() => setShowSeqModal(true)} className="px-5 py-2.5 bg-blue-700 hover:bg-blue-600 rounded-xl text-xs font-black shadow-lg">
                  选人顺序
                </button>
                <button onClick={saveDraftResults} disabled={saving} className="px-5 py-2.5 bg-green-600 hover:bg-green-500 rounded-xl text-xs font-black shadow-lg disabled:opacity-50">
                  {saving ? '正在同步至云端...' : '锁定并保存阵容'}
                </button>
              </>
            ) : (
              <span className="text-gray-500 font-bold italic">历史记录锁定中</span>
            )}
          </div>
        </div>

        {/* Captain cards */}
        <div className="grid grid-cols-4 gap-6 mb-6">
          {draftData.map((team, i) => (
            <PlayerCard key={`cap-${i}`} player={team[0]} variant="captain" teamIdx={i} />
          ))}
        </div>

        {/* Team cards */}
        <div className="grid grid-cols-4 gap-6 mb-12">
          {teamConf.map((conf, i) => (
            <TeamCard
              key={`team-${i}`}
              team={draftData[i]}
              teamConf={conf}
              idx={i}
              isActive={nextTeamIdx === i}
            />
          ))}
        </div>

        {/* Player pool */}
        <div className="bg-gray-900/10 p-10 rounded-[3rem] border border-gray-800/50 relative min-h-[400px]">
          {isHistoryMode ? (
            <p className="text-gray-600 text-center col-span-3 py-20 font-bold italic">选人已完成，选手池已隐藏</p>
          ) : (
            <div className="grid grid-cols-3 gap-6 relative z-10">
              {playersPool.map(p => (
                <PlayerCard
                  key={p.name}
                  player={p}
                  variant="pool"
                  onClick={() => pickPlayer(p.name)}
                  isMuted={pickedNames.has(p.name)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {showSeqModal && (
        <DraftSequenceModal
          pickOrder={pickOrder}
          onApply={(newOrder) => setPickOrder(newOrder)}
          onClose={() => setShowSeqModal(false)}
        />
      )}
    </div>
  );
}

export default function DraftPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen text-gray-500 font-bold">载入中...</div>}>
      <DraftContent />
    </Suspense>
  );
}
