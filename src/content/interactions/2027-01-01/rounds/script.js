const slider = document.querySelector('#rounds');
// 模型：起始 100 元，每轮正面乘 1.5、反面乘 0.6，各以 1/2 概率出现，全额投入。
// 系综平均 = 100 * 1.05^n；典型路径（正反各半）= 100 * 0.9^(n/2)。
// 高于起始金额的概率由二项分布精确求和。
const ROUND_CHOICES = [2, 10, 20, 50, 100];

function probAboveStart(n) {
  // 递推二项概率，避免大组合数溢出
  let p = Math.pow(0.5, n); // k = 0 次正面的概率
  let total = 0;
  for (let k = 0; k <= n; k++) {
    if (k > 0) p = p * ((n - k + 1) / k);
    const wealth = 100 * Math.pow(1.5, k) * Math.pow(0.6, n - k);
    if (wealth > 100) total += p;
  }
  return total;
}

// 对数刻度：0.1 元在 x=62，100000 元在 x=306，每 10 倍占 (306-62)/6 ≈ 40.67
function xPos(v) {
  const x = 62 + ((Math.log10(Math.max(v, 0.1)) + 1) / 6) * 244;
  return Math.min(Math.max(x, 62), 306);
}

function fmt(v) {
  if (v >= 1000) return String(Math.round(v));
  if (v >= 10) return v.toFixed(1);
  return v.toFixed(2);
}

function render() {
  const n = ROUND_CHOICES[Number(slider.value)];
  const mean = 100 * Math.pow(1.05, n);
  const typical = 100 * Math.pow(0.9, n / 2);
  const pAbove = probAboveStart(n) * 100;
  document.querySelector('#rounds-label').textContent = String(n);
  const meanBar = document.querySelector('#rounds-mean-bar');
  const typicalBar = document.querySelector('#rounds-typical-bar');
  meanBar.setAttribute('width', (xPos(mean) - 62).toFixed(1));
  typicalBar.setAttribute('width', Math.max(xPos(typical) - 62, 2).toFixed(1));
  const meanLabel = document.querySelector('#rounds-mean-label');
  meanLabel.setAttribute('x', (xPos(mean) + 6).toFixed(1));
  meanLabel.textContent = `约 ${fmt(mean)} 元`;
  const typicalLabel = document.querySelector('#rounds-typical-label');
  typicalLabel.setAttribute('x', (Math.max(xPos(typical), 62) + 6).toFixed(1));
  typicalLabel.textContent = `约 ${fmt(typical)} 元`;
  document.querySelector('#rounds-verdict').textContent =
    `玩 ${n} 轮：许多人并行玩的系综平均约 ${fmt(mean)} 元（每轮乘 1.05）；` +
    `正反各半的典型路径约 ${fmt(typical)} 元（每轮约乘 0.949）；` +
    `高于起始 100 元的概率约 ${pAbove.toFixed(1)}%。` +
    (n >= 50 ? '平均被极少数连涨的路径撑起，典型的人已经所剩无几。' : '轮数越长，平均涨得越高，典型路径却越低。');
}

slider.addEventListener('input', render);
render();
