const slider = document.querySelector('#flow');

// 模型：上下两条路各含一段拥堵路（用时 = 车数/100 分钟）与一段固定 45 分钟的路；
// 捷径把上拥堵段末端连到下拥堵段起点，用时约 0。
// 无捷径均衡：车流平分，用时 N/200 + 45。
// 有捷径均衡（Wardrop）：N<=4500 时全部走捷径路线，用时 N/50；
// 4500<N<9000 时捷径路线流量 9000-N、三条路用时同为 90；N>=9000 时捷径闲置，用时 N/200+45。
function simulate(n) {
  const plain = n / 200 + 45;
  let withShortcut, zigzag;
  if (n <= 4500) { withShortcut = n / 50; zigzag = n; }
  else if (n < 9000) { withShortcut = 90; zigzag = 9000 - n; }
  else { withShortcut = plain; zigzag = 0; }
  return { plain, withShortcut, zigzag };
}

function render() {
  const n = Number(slider.value);
  const { plain, withShortcut, zigzag } = simulate(n);
  document.querySelector('#flow-label').textContent = `${n} 辆`;
  document.querySelector('#bar-plain').style.width = `${plain}%`;
  document.querySelector('#bar-shortcut').style.width = `${withShortcut}%`;
  document.querySelector('#value-plain').textContent = `${plain} 分钟`;
  document.querySelector('#value-shortcut').textContent = `${withShortcut} 分钟`;
  const diff = withShortcut - plain;
  const verdict = document.querySelector('#verdict');
  if (diff < 0) {
    verdict.textContent = `捷径帮忙：${zigzag} 辆全走捷径路线，每人省 ${-diff} 分钟。车还不够多，拥堵段没被叠满。`;
  } else if (diff > 0) {
    verdict.textContent = `悖论窗口：${zigzag} 辆走捷径路线，每人反而多花 ${diff} 分钟。单独改走旧路更慢，所以均衡锁死在这里。`;
  } else {
    verdict.textContent = n >= 9000
      ? `打平：车太多，捷径路线自己把均衡顶到与旧路一样高，捷径近乎闲置（走捷径 ${zigzag} 辆）。`
      : `打平：这正是捷径由帮忙转帮倒忙的临界点（${n} 辆）。再多一点车，符号就翻转。`;
  }
}

slider.addEventListener('input', render);
render();
