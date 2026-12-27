const slider = document.querySelector('#rate');
// 模型：每 10 万个事件，检出率 99%、误报率 1% 固定，只变发生率。
const RATES = [0.001, 0.005, 0.01, 0.02, 0.05, 0.10, 0.20];
const LABELS = ['0.1%', '0.5%', '1%', '2%', '5%', '10%', '20%'];

function render() {
  const i = Number(slider.value);
  const p = RATES[i];
  const cases = 100000 * p;
  const tp = Math.round(cases * 0.99);
  const fp = Math.round((100000 - cases) * 0.01);
  const ppv = tp / (tp + fp) * 100;
  document.querySelector('#rate-label').textContent = LABELS[i];
  // 柱长按报警队列内部占比缩放，便于在同一量程比较构成
  document.querySelector('#bar-true').style.width = `${ppv}%`;
  document.querySelector('#bar-false').style.width = `${100 - ppv}%`;
  document.querySelector('#value-true').textContent = `${tp} 个`;
  document.querySelector('#value-false').textContent = `${fp} 个`;
  const verdict = document.querySelector('#verdict');
  if (ppv < 20) {
    verdict.textContent = `报警可信度约 ${ppv.toFixed(1)}%：报警队列 ${tp + fp} 个里只有 ${tp} 个是真的。检测器没坏，是问题太罕见，误报警的人流淹没了真信号。`;
  } else if (ppv < 80) {
    verdict.textContent = `报警可信度约 ${ppv.toFixed(1)}%：真报警 ${tp} 个、误报警 ${fp} 个。同一台检测器，基率涨上来，可信度跟着涨。`;
  } else {
    verdict.textContent = `报警可信度约 ${ppv.toFixed(1)}%：真报警 ${tp} 个、误报警 ${fp} 个。问题足够常见时，「99% 准的检测器响了多半是真的」才基本成立。`;
  }
}

slider.addEventListener('input', render);
render();
