// 期望值模型：两组第一次平均都是 70（平均水平 100，相关系数 0.5），
// 未干预组下一次期望 85；干预组 = 85 + 真实效果。
const BASELINE = 70;
const CONTROL_NEXT = 85;
const CENTERS = [66, 160, 254];

function y(v) { return 138 - (v / 100) * 108; }

function render(effect) {
  const treated = CONTROL_NEXT + effect;
  const values = [BASELINE, CONTROL_NEXT, treated];
  const classes = ['base', 'control', 'treated'];
  const bars = document.querySelector('#control-bars');
  bars.innerHTML = '';
  values.forEach((v, i) => {
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', String(CENTERS[i] - 30));
    rect.setAttribute('y', y(v).toFixed(1));
    rect.setAttribute('width', '60');
    rect.setAttribute('height', (138 - y(v)).toFixed(1));
    rect.setAttribute('class', classes[i]);
    bars.appendChild(rect);
    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    label.setAttribute('x', String(CENTERS[i]));
    label.setAttribute('y', (y(v) - 6).toFixed(1));
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('class', 'value');
    label.textContent = String(v);
    bars.appendChild(label);
  });
  const apparent = treated - BASELINE;
  document.querySelector('#control-verdict').textContent =
    effect === 0
      ? `干预真实效果为 0：干预组从 70 升到 ${treated}，只看它自己像改善了 ${apparent} 分；但未干预组同样升到 ${CONTROL_NEXT}，扣掉回归后净效果是 0。这 ${apparent} 分全是本来就会发生的回落。`
      : `干预真实效果为 +${effect}：干预组从 70 升到 ${treated}，表面改善 ${apparent} 分；未干预组靠回归升到 ${CONTROL_NEXT}，所以净效果是 ${treated} − ${CONTROL_NEXT} = ${effect} 分，其余 ${CONTROL_NEXT - BASELINE} 分是两组都会发生的回落。`;
  document.querySelectorAll('.control-sim button').forEach((b) => {
    b.setAttribute('aria-pressed', String(Number(b.dataset.effect) === effect));
  });
}

document.querySelectorAll('.control-sim button').forEach((b) => {
  b.addEventListener('click', () => render(Number(b.dataset.effect)));
});
render(0);
