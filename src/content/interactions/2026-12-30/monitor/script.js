// 模拟数据：60 分钟逐分钟负载，基线 20，第 23–27 分钟（共 5 分钟）为 90。
const MINUTES = Array.from({ length: 60 }, (_, m) => (m >= 23 && m <= 27 ? 90 : 20));

function buckets(fn) {
  const out = [];
  for (let b = 0; b < 6; b++) out.push(fn(MINUTES.slice(b * 10, b * 10 + 10)));
  return out;
}

const METHODS = {
  instant: {
    values: () => [0, 10, 20, 30, 40, 50].map((m) => MINUTES[m]),
    bucketed: true,
    verdict: '每 10 分钟取瞬时值：六个采样点全是 20，看到的峰值是 20。持续 5 分钟、冲到 90 的尖峰整段落在采样点之间，记录里像什么都没发生。',
  },
  max: {
    values: () => buckets((xs) => Math.max(...xs)),
    bucketed: true,
    verdict: '每 10 分钟记录区间最大值：六个区间依次是 20、20、90、20、20、20。峰值 90 保住了，但看不出它在区间内持续了 5 分钟还是 1 分钟。',
  },
  mean: {
    values: () => buckets((xs) => xs.reduce((s, x) => s + x, 0) / xs.length),
    bucketed: true,
    verdict: '每 10 分钟记录区间平均值：尖峰所在区间是 55，其余是 20。总量保住了，峰值却被摊薄——拿 55 去判断有没有超标，会得出错误结论。',
  },
  minute: {
    values: () => MINUTES.slice(),
    bucketed: false,
    verdict: '每 1 分钟取瞬时值：峰值 90 和持续 5 分钟都看得见。代价是数据量变成每 10 分钟记录的十倍。',
  },
};

function x(m) { return 8 + (m / 60) * 304; }
function y(v) { return 122 - (v / 100) * 104; }

const trueLine = document.querySelector('#monitor-true');
trueLine.setAttribute('points', MINUTES.map((v, m) => `${x(m).toFixed(1)},${y(v).toFixed(1)}`).join(' '));

function render(name) {
  const method = METHODS[name];
  const values = method.values();
  const bars = document.querySelector('#monitor-bars');
  bars.innerHTML = '';
  values.forEach((v, i) => {
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    const start = method.bucketed ? i * 10 : i;
    const width = method.bucketed ? (10 / 60) * 304 - 2 : (1 / 60) * 304 - 0.5;
    rect.setAttribute('x', x(start).toFixed(1));
    rect.setAttribute('y', y(v).toFixed(1));
    rect.setAttribute('width', width.toFixed(1));
    rect.setAttribute('height', (122 - y(v)).toFixed(1));
    if (v > 20) rect.setAttribute('class', 'hot');
    bars.appendChild(rect);
  });
  document.querySelector('#monitor-verdict').textContent = method.verdict;
  document.querySelectorAll('.monitor-sim button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.method === name));
  });
}

document.querySelectorAll('.monitor-sim button').forEach((b) => {
  b.addEventListener('click', () => render(b.dataset.method));
});
render('instant');
