const slider = document.querySelector('#weight');

// 模型：100 份精力在做产品（q）与刷指标（g）之间分配，q + g = 100。
// 真实价值 V = 10√q；指标 M = 6√q + 10√g（刷指标推高指标更高效，但不产生真实价值）。
// 团队最大化奖励 (1-w)·V + w·M，w 为滑块给出的指标权重。
function simulate(weightPercent) {
  const w = weightPercent / 100;
  let best = null;
  for (let g = 0; g <= 100; g += 1) {
    const q = 100 - g;
    const value = 10 * Math.sqrt(q);
    const metric = 6 * Math.sqrt(q) + 10 * Math.sqrt(g);
    const reward = (1 - w) * value + w * metric;
    if (!best || reward > best.reward) best = { g, q, value, metric, reward };
  }
  return best;
}

function render() {
  const weight = Number(slider.value);
  const { g, q, value, metric } = simulate(weight);
  document.querySelector('#weight-label').textContent = `${weight}%`;
  document.querySelector('#split-product').style.width = `${q}%`;
  document.querySelector('#split-gaming').style.width = `${g}%`;
  document.querySelector('#effort-product').textContent = q;
  document.querySelector('#effort-gaming').textContent = g;
  document.querySelector('#bar-metric').style.width = `${(metric / 120) * 100}%`;
  document.querySelector('#bar-value').style.width = `${(value / 120) * 100}%`;
  document.querySelector('#value-metric').textContent = Math.round(metric);
  document.querySelector('#value-true').textContent = Math.round(value);
  const gap = Math.round(metric - value);
  document.querySelector('#verdict').textContent =
    g === 0
      ? `没人刷指标：指标 ${Math.round(metric)} 低估了真实价值 ${Math.round(value)}，但方向诚实。`
      : `${g} 份精力在刷指标。指标比真实价值高出 ${gap} 分——这 ${gap} 分就是被压力灌满的缺口。`;
}

slider.addEventListener('input', render);
render();
