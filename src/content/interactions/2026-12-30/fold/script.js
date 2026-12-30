const slider = document.querySelector('#fold');
// 模型：采样率 fs=10 Hz，信号 cos(2πft)。表观（带符号）频率
// f_alias = f - k*fs，k 取使结果落在 [-fs/2, fs/2] 的整数；
// 负号表示相位每步后退。采样点与 f_alias 的信号逐点相同。
const FS = 10;
const FREQS = [1, 4, 9, 10, 11, 19, 21];

function aliasOf(f) {
  return f - Math.round(f / FS) * FS;
}

function points(freq) {
  const pts = [];
  for (let i = 0; i <= 300; i++) {
    const t = i / 300;
    const x = 8 + t * 304;
    const y = 70 - Math.cos(2 * Math.PI * freq * t) * 52;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function render() {
  const f = FREQS[Number(slider.value)];
  const a = aliasOf(f);
  document.querySelector('#fold-label').textContent = `${f} 赫兹`;
  document.querySelector('#fold-true').setAttribute('points', points(f));
  document.querySelector('#fold-alias').setAttribute('points', points(a));
  const dots = document.querySelector('#fold-dots');
  dots.innerHTML = '';
  for (let n = 0; n <= FS; n++) {
    const t = n / FS;
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', (8 + t * 304).toFixed(1));
    c.setAttribute('cy', (70 - Math.cos(2 * Math.PI * f * t) * 52).toFixed(1));
    c.setAttribute('r', '3.5');
    dots.appendChild(c);
  }
  const verdict = document.querySelector('#fold-verdict');
  if (a === f) {
    verdict.textContent = `真实 ${f} 赫兹，不超过采样率的一半（5 赫兹）：虚线与真实波形重合，采样点呈现的正是它本身。`;
  } else if (a === 0) {
    verdict.textContent = `真实 ${f} 赫兹：每个采样点都落在同一相位，采样点连成一条平线——看起来静止（0 赫兹）。`;
  } else if (a < 0) {
    verdict.textContent = `真实 ${f} 赫兹：${f} − ${Math.round(f / FS)}×10 = −${-a}，采样点呈现为反向 ${-a} 赫兹。虚线逐点穿过采样点，与真实波形在采样时刻完全一致。`;
  } else {
    verdict.textContent = `真实 ${f} 赫兹：${f} − ${Math.round(f / FS)}×10 = ${a}，采样点呈现为正向 ${a} 赫兹。虚线逐点穿过采样点，与真实波形在采样时刻完全一致。`;
  }
}

slider.addEventListener('input', render);
render();
