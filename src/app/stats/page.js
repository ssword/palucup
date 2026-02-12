'use client';

import { useState, useRef, useCallback, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { loadGlobalData, saveGlobalData } from '@/lib/data-hub';
import BracketView from '@/components/BracketView';
import StatsEditor from '@/components/StatsEditor';
import GameSwitcher from '@/components/GameSwitcher';
import SetupModal from '@/components/SetupModal';

function StatsContent() {
  const searchParams = useSearchParams();
  const matchDate = searchParams.get('date') || new Date().toISOString().split('T')[0];

  const [globalDB, setGlobalDB] = useState(null);
  const dayDataRef = useRef(null);
  const [ver, setVer] = useState(0);
  const bump = () => setVer(v => v + 1);

  const [activeKey, setActiveKey] = useState(null);
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [showSetup, setShowSetup] = useState(false);
  const [tourneyStatus, setTourneyStatus] = useState('进行中');

  useEffect(() => {
    async function init() {
      const db = await loadGlobalData();
      if (!db) return;
      setGlobalDB(db);

      const dd = db.daily?.[matchDate];
      if (!dd) { alert('未找到选人数据。'); return; }

      if (!dd.results) {
        dd.results = { matches: {} };
        ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].forEach(k => {
          dd.results.matches[k] = {
            t: [null, null], winner: null, mvp: null, score: [0, 0],
            games: [
              { winner: null, stats: {} },
              { winner: null, stats: {} },
              { winner: null, stats: {} },
            ],
          };
        });
      }

      dayDataRef.current = dd;
      bump();

      if (dd.results.matches.m1.t[0] === null) {
        setShowSetup(true);
      } else {
        setActiveKey('m1');
      }
    }
    init();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchDate]);

  const dayData = dayDataRef.current;

  function applySetup(m1, m2) {
    dayData.results.matches.m1.t = m1;
    dayData.results.matches.m2.t = m2;
    saveGlobalData(globalDB);
    setShowSetup(false);
    setActiveKey('m1');
    bump();
  }

  function selectMatch(key) {
    const m = dayData.results.matches[key];
    if (!m || m.t[0] === null) return;
    setActiveKey(key);
    setActiveGameIdx(0);
  }

  function changeGame(idx) {
    setActiveGameIdx(idx);
  }

  function handleSetMVP(playerName) {
    dayData.results.matches[activeKey].mvp = playerName;
    saveGlobalData(globalDB);
    bump();
  }

  function handleStatChange(playerName, field, value) {
    const m = dayData.results.matches[activeKey];
    const game = activeKey === 'm6' ? m.games[activeGameIdx] : m.games[0];
    if (!game.stats[playerName]) game.stats[playerName] = { kda: '0/0/0', nw: '0' };
    game.stats[playerName][field] = value;
  }

  const recordGameWin = useCallback((side) => {
    const m = dayData.results.matches[activeKey];
    const game = activeKey === 'm6' ? m.games[activeGameIdx] : m.games[0];
    game.winner = side;

    if (activeKey !== 'm6') {
      m.winner = m.t[side];
      updateProgression(activeKey, m.winner, m.t[side === 0 ? 1 : 0]);
    } else {
      m.score[0] = m.games.filter(g => g.winner === 0).length;
      m.score[1] = m.games.filter(g => g.winner === 1).length;
      if (m.score[0] >= 2) m.winner = m.t[0];
      if (m.score[1] >= 2) m.winner = m.t[1];
    }

    saveGlobalData(globalDB);
    checkTourneyDone();
    bump();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, activeGameIdx, globalDB]);

  function updateProgression(key, winIdx, loseIdx) {
    const ms = dayData.results.matches;
    if (key === 'm1') { ms.m3.t[0] = winIdx; ms.m4.t[0] = loseIdx; }
    else if (key === 'm2') { ms.m3.t[1] = winIdx; ms.m4.t[1] = loseIdx; }
    else if (key === 'm3') { ms.m6.t[0] = winIdx; ms.m5.t[1] = loseIdx; }
    else if (key === 'm4') { ms.m5.t[0] = winIdx; }
    else if (key === 'm5') { ms.m6.t[1] = winIdx; }
  }

  function checkTourneyDone() {
    if (dayData.results.matches.m6.winner !== null) {
      setTourneyStatus('等待同步');
    }
  }

  async function doSync() {
    if (!confirm('确定同步今日数据到全员生涯吗？')) return;

    const ps = globalDB.players;
    Object.values(dayData.results.matches).forEach(m => {
      if (m.winner === null) return;
      dayData.teams[m.winner].forEach(p => { if (ps[p.name]) ps[p.name].wins++; });
      [...dayData.teams[m.t[0]], ...dayData.teams[m.t[1]]].forEach(p => {
        if (ps[p.name]) ps[p.name].totalGames = (ps[p.name].totalGames || 0) + 1;
      });
      if (m.mvp && ps[m.mvp]) ps[m.mvp].mvps++;

      m.games.forEach(g => {
        Object.keys(g.stats).forEach(name => {
          const kdaStr = g.stats[name].kda;
          if (kdaStr.includes('/') && ps[name]) {
            const [k, d] = kdaStr.split('/').map(Number);
            const thisKD = k / Math.max(1, d);
            ps[name].kd = parseFloat((((ps[name].kd || 0) + thisKD) / 2).toFixed(2));
          }
        });
      });
    });

    setTourneyStatus('完赛');
    saveGlobalData(globalDB);
    alert('同步完成！生涯数据已更新。');
    bump();
  }

  if (!dayData) {
    return <div className="flex items-center justify-center h-screen text-gray-500 font-bold">载入中...</div>;
  }

  const matches = dayData.results.matches;
  const teams = dayData.teams;
  const activeMatch = activeKey ? matches[activeKey] : null;
  const activeGame = activeMatch
    ? (activeKey === 'm6' ? activeMatch.games[activeGameIdx] : activeMatch.games[0])
    : null;
  const showG3 = activeKey === 'm6' && matches.m6.score[0] === 1 && matches.m6.score[1] === 1;

  return (
    <div className="p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <p className="text-yellow-500 font-black text-xs tracking-widest uppercase italic mb-1">DATE: {matchDate}</p>
          <h1 className="text-4xl font-[900] italic tracking-tighter uppercase text-white">帕鲁杯战绩统计</h1>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex gap-2">
            <Link href="/" className="px-6 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase transition-all">
              返回主页
            </Link>
            {tourneyStatus === '等待同步' && (
              <button onClick={doSync} className="px-6 py-2 bg-yellow-500 text-black font-black rounded-xl text-[10px] animate-pulse">
                确认同步
              </button>
            )}
          </div>
          <div className="text-[10px] font-black italic text-gray-500 uppercase px-4 py-1 bg-white/5 rounded-full border border-white/5">
            {tourneyStatus}
          </div>
        </div>
      </div>

      <BracketView matches={matches} teams={teams} onSelectMatch={selectMatch} />

      {activeMatch && activeMatch.t[0] !== null && (
        <div className="flex gap-6 h-[45vh]">
          {/* Left team */}
          <div className="flex-1 bg-[#0c0d0f] rounded-3xl border border-white/5 flex flex-col overflow-hidden">
            <div className="px-6 py-3 bg-white/5 border-b border-white/5 flex justify-between items-center">
              <span className="text-xs font-black italic text-gray-500 uppercase tracking-widest">
                {teams[activeMatch.t[0]][0].name}
              </span>
              <button onClick={() => recordGameWin(0)} className="px-4 py-1 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-black rounded-lg text-[10px] font-black transition-all">
                设为胜方
              </button>
            </div>
            <div className="grid grid-cols-2 px-6 py-2 bg-black/20 text-[9px] font-bold text-gray-600 uppercase">
              <div>选手 ID</div>
              <div className="text-right pr-4">击败 / 阵亡 / 助攻 &nbsp;&nbsp;&nbsp;&nbsp; 经济</div>
            </div>
            <div className="flex-grow">
              <table className="w-full border-collapse">
                <tbody>
                  <StatsEditor
                    key={`l-${activeKey}-${activeGameIdx}-${ver}`}
                    team={teams[activeMatch.t[0]]}
                    game={activeGame}
                    isWin={activeGame.winner === 0}
                    currentMVP={activeMatch.mvp}
                    onSetMVP={handleSetMVP}
                    onStatChange={handleStatChange}
                  />
                </tbody>
              </table>
            </div>
          </div>

          {/* Game switcher */}
          <GameSwitcher
            activeIdx={activeGameIdx}
            onChange={changeGame}
            showG3={showG3}
            visible={activeKey === 'm6'}
          />

          {/* Right team */}
          <div className="flex-1 bg-[#0c0d0f] rounded-3xl border border-white/5 flex flex-col overflow-hidden">
            <div className="px-6 py-3 bg-white/5 border-b border-white/5 flex justify-between items-center">
              <span className="text-xs font-black italic text-gray-500 uppercase tracking-widest">
                {teams[activeMatch.t[1]][0].name}
              </span>
              <button onClick={() => recordGameWin(1)} className="px-4 py-1 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-black rounded-lg text-[10px] font-black transition-all">
                设为胜方
              </button>
            </div>
            <div className="grid grid-cols-2 px-6 py-2 bg-black/20 text-[9px] font-bold text-gray-600 uppercase">
              <div>选手 ID</div>
              <div className="text-right pr-4">击败 / 阵亡 / 助攻 &nbsp;&nbsp;&nbsp;&nbsp; 经济</div>
            </div>
            <div className="flex-grow">
              <table className="w-full border-collapse">
                <tbody>
                  <StatsEditor
                    key={`r-${activeKey}-${activeGameIdx}-${ver}`}
                    team={teams[activeMatch.t[1]]}
                    game={activeGame}
                    isWin={activeGame.winner === 1}
                    currentMVP={activeMatch.mvp}
                    onSetMVP={handleSetMVP}
                    onStatChange={handleStatChange}
                  />
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {showSetup && <SetupModal teams={teams} onApply={applySetup} />}
    </div>
  );
}

export default function StatsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen text-gray-500 font-bold">载入中...</div>}>
      <StatsContent />
    </Suspense>
  );
}
