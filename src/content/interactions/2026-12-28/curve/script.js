const slider = document.querySelector('#util');
// 模型：单服务器、随机到达与随机服务时长（变异因子=1），每件平均服务 10 分钟。
// 平均等待倍数 = ρ/(1−ρ)，ρ 为利用率。
const UTILS = [0.5, 0.7, 0.8, 0.85, 0.9, 0.95, 0.99];
const SERVICE_MIN = 10;

// 坐标映射：横轴利用率 40%–100%，纵轴等待倍数 0.5–100（对数刻度）
function x(rho) { return 38 + (rho - 0.4) / 0.6 * 270; }
function y(factor) { return 160 - (Math.log10(factor) + 0.301) / 2.301 * 146; }

const points = [];
for (let rho = 0.4; rho <= 0.991; rho += 0.01) {
  points.push(`${x(rho).toFixed(1)},${y(rho / (1 - rho)).toFixed(1)}`);
}
document.querySelector('#curve-line').setAttribute('points', points.join(' '));

function fmtFactor(f) { return f >= 10 ? String(Math.round(f)) : f.toFixed(1).replace(/\.0$/, ''); }

function render() {
  const rho = UTILS[Number(slider.value)];
  const factor = rho / (1 - rho);
  const wait = factor * SERVICE_MIN;
  document.querySelector('#util-label').textContent = `${Math.round(rho * 100)}%`;
  const marker = document.querySelector('#curve-marker');
  marker.setAttribute('cx', x(rho).toFixed(1));
  marker.setAttribute('cy', y(factor).toFixed(1));
  const verdict = document.querySelector('#curve-verdict');
  const waitText = wait >= 120 ? `约 ${Math.round(wait)} 分钟（${(wait / 60).toFixed(1)} 小时）` : `约 ${Math.round(wait)} 分钟`;
  if (rho <= 0.7) {
    verdict.textContent = `利用率 ${Math.round(rho * 100)}%：忙闲比 ${fmtFactor(factor)} 倍，平均等待${waitText}。余量还厚，扎堆的积压很快被消化。`;
  } else if (rho <= 0.9) {
    verdict.textContent = `利用率 ${Math.round(rho * 100)}%：忙闲比 ${fmtFactor(factor)} 倍，平均等待${waitText}，而活本身只做 10 分钟。余量每缩一半，等待就翻一倍。`;
  } else {
    verdict.textContent = `利用率 ${Math.round(rho * 100)}%：忙闲比 ${fmtFactor(factor)} 倍，平均等待${waitText}。系统还没满载，等待已经先爆炸了。`;
  }
}

slider.addEventListener('input', render);
render();
