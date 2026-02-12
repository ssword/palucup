import { supabase } from './supabase';

export async function loadGlobalData() {
  try {
    const { data, error } = await supabase
      .from('palucup-stats')
      .select('*');

    if (error) throw error;
    if (!data || !data.length) throw new Error('数据库中未找到数据');

    const players = {};
    data.forEach(row => {
      players[row.Name] = {
        name: row.Name,
        type: row.Type,
        mmr: row.MMR,
        region: row.Region,
        main: String(row.MainPos),
        subs: row.SubPos ? row.SubPos.split('/') : [],
        titles: parseInt(row.Titles) || 0,
        mvps: parseInt(row.MVPs) || 0,
        kd: parseFloat(row.KD) || 0,
        wins: parseInt(row.Wins) || 0,
        wr: row.WR ? row.WR + '%' : '0%',
        totalGames: 0,
      };
    });

    return { daily: {}, players };
  } catch (e) {
    console.error('加载失败:', e);
    return null;
  }
}

export async function saveGlobalData(db) {
  try {
    const { error } = await supabase
      .from('palucup-stats')
      .update({ content: db, updated_at: new Date().toISOString() })
      .neq('id', 0); // update all rows

    if (error) throw error;
    console.log('云端保存成功');
  } catch (e) {
    console.error('保存失败:', e);
  }
}
