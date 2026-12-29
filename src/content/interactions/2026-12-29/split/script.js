const slider = document.querySelector('#split');
// 模型：总体积固定 1000 cm³。拆成 n 个等大立方体，每块边长 10/n^(1/3) cm，
// 总表面积 = n × 6 × 边长²。n=1 -> 600，8 -> 1200，64 -> 2400，1000 -> 6000 cm²。
const STATES = [
  { n: 1, side: 10, area: 600, grid: 1 },
  { n: 8, side: 5, area: 1200, grid: 4 },
  { n: 64, side: 2.5, area: 2400, grid: 16 },
  { n: 1000, side: 1, area: 6000, grid: 64 },
];

function render() {
  const s = STATES[Number(slider.value)];
  document.querySelector('#split-label').textContent = `${s.n} 块`;
  const grid = document.querySelector('#split-grid');
  grid.innerHTML = '';
  const cols = Math.sqrt(s.grid);
  grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  for (let i = 0; i < s.grid; i += 1) {
    const cell = document.createElement('span');
    grid.appendChild(cell);
  }
  const w = 8 + (s.area / 6000) * 170;
  document.querySelector('#bar-split').setAttribute('width', w.toFixed(1));
  const t = document.querySelector('#val-split');
  t.setAttribute('x', (62 + w).toFixed(1));
  t.textContent = `${s.area} cm²`;
  const ratio = (s.area / 600).toFixed(0);
  document.querySelector('#split-verdict').textContent =
    `拆成 ${s.n} 块（每块边长 ${s.side} 厘米）：总体积仍是 1000 立方厘米，总表面积 ${s.area} 平方厘米，是整块的 ${ratio} 倍。体积没变，表面靠拆分涨了上来。`;
}

slider.addEventListener('input', render);
render();
