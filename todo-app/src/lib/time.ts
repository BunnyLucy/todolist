//时间管理函数

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function startOfLocalDay(ts: number) {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function formatHHMM(ts: number) {
  const d = new Date(ts);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

//日历日期优化
function dayDiffFromToday(ts: number) {
  const today0 = startOfLocalDay(Date.now());
  const that0 = startOfLocalDay(ts);
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round((that0 - today0) / oneDay);
}

// 同一年不显示年份
function formatDateNoYearIfSameYear(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  const sameYear = d.getFullYear() === now.getFullYear();

  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();

  if (sameYear) {
    return `${m}月${day}日`;
  }
  return `${y}年${m}月${day}日`;
}

export function formatDueAt(ts: number) {
  const diff = dayDiffFromToday(ts);
  const time = formatHHMM(ts);

  if (diff === 0) return `今天 ${time}`;
  if (diff === 1) return `明天 ${time}`;
  if (diff === 2) return `后天 ${time}`;

  return `${formatDateNoYearIfSameYear(ts)} ${time}`;
}
