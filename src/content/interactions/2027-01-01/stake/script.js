const slider = document.querySelector('#stake');
// 模型：每轮投入当前财富的比例 f，其余闲置；正面投入部分涨 50%，反面投入部分跌 40%。
// 系综平均每轮乘数 = 1 + 0.05f；典型乘数 = sqrt((1 + 0.5f)(1 - 0.4f))。
// 典型增长在 f = 0.25 处最大（凯利最优点），f = 0.5 处为零，之后为负。
function typicalGrowth(f) {
  return Math.sqrt((1 + 0.5 * f) * (1 - 0.4 * f)) - 1;
}

// 绘图区：x 从 36（f=0）到 306（f=1）；y 以 0% 增长为 78，每 1% 占 9 个单位
function xPos(f) { return 36 + f * 270; }
function yPos(g) { return 78 - g * 900; }

const points = [];
for (let i = 0; i <= 100; i += 2) {
  const f = i / 100;
  points.push(`${xPos(f).toFixed(1)},${yPos(typicalGrowth(f)).toFixed(1)}`);
}
document.querySelector('#stake-curve').setAttribute('points', points.join(' '));
const peak = document.querySelector('#stake-peak');
peak.setAttribute('x', xPos(0.25).toFixed(1));
peak.setAttribute('y', (yPos(typicalGrowth(0.25)) - 10).toFixed(1));

function pct(v) {
  const s = (v * 100).toFixed(2);
  return (v > 0 ? `加 ${s}%` : v < 0 ? `减 ${Math.abs(v * 100).toFixed(2)}%` : '0.00%');
}

function render() {
  const f = Number(slider.value) / 100;
  const ensemble = 0.05 * f;
  const typical = typicalGrowth(f);
  document.querySelector('#stake-label').textContent = `${slider.value}%`;
  const dot = document.querySelector('#stake-dot');
  dot.setAttribute('cx', xPos(f).toFixed(1));
  dot.setAttribute('cy', yPos(typical).toFixed(1));
  let note;
  if (f === 0) note = '不投入就没有增长，也没有风险。';
  else if (Math.abs(f - 0.25) < 0.001) note = '这是典型增长的最高点——凯利公式在本模型中的最优投入比例。';
  else if (Math.abs(f - 0.5) < 0.001) note = '投入一半时典型增长恰好为零：再多投，典型路径就开始缩水。';
  else if (typical > 0) note = '典型路径为正增长，但投入再重就会越过最高点往下走。';
  else note = '系综平均还在涨，典型路径却在缩水——投入过重把正期望的机会拖成了负增长。';
  document.querySelector('#stake-verdict').textContent =
    `投入 ${slider.value}%：系综平均每轮${pct(ensemble)}，典型路径每轮${pct(typical)}。${note}`;
}

slider.addEventListener('input', render);
render();
