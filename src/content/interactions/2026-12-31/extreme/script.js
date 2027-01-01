const slider = document.querySelector('#extreme');
// 模型：平均 mu=100，两次测量相关系数 r=0.5，均值与标准差相同。
// 下一次期望值 E = mu + r * (x - mu)，即偏离平均的部分预期留下一半。
const MU = 100;
const R = 0.5;

function xPos(v) { return 20 + ((v - 50) / 100) * 280; }

function render() {
  const x = Number(slider.value);
  const expected = MU + R * (x - MU);
  document.querySelector('#extreme-label').textContent = String(x);
  const first = document.querySelector('#extreme-first');
  const next = document.querySelector('#extreme-next');
  first.setAttribute('cx', xPos(x).toFixed(1));
  next.setAttribute('cx', xPos(expected).toFixed(1));
  const dev = document.querySelector('#extreme-dev');
  dev.setAttribute('x1', xPos(x).toFixed(1));
  dev.setAttribute('x2', xPos(MU).toFixed(1));
  const kept = document.querySelector('#extreme-kept');
  kept.setAttribute('x1', xPos(expected).toFixed(1));
  kept.setAttribute('x2', xPos(MU).toFixed(1));
  const fl = document.querySelector('#extreme-first-label');
  fl.setAttribute('x', xPos(x).toFixed(1));
  fl.textContent = `第一次 ${x}`;
  const nl = document.querySelector('#extreme-next-label');
  nl.setAttribute('x', xPos(expected).toFixed(1));
  nl.textContent = `下一次预期 ${expected}`;
  const verdict = document.querySelector('#extreme-verdict');
  if (x === MU) {
    verdict.textContent = '第一次正好是平均 100：没有偏离，也就没有可回归的部分，预期下一次仍是 100。';
  } else {
    const devAmt = Math.abs(x - MU);
    const keptAmt = Math.abs(expected - MU);
    verdict.textContent = `第一次 ${x}，偏离平均 ${devAmt} 分；相关系数 0.5 时预期只留下一半（${keptAmt} 分），下一次期望值是 ${expected}。上方的红线是第一次的偏离，下方的绿线是预期留下的部分，正好短一半。`;
  }
}

slider.addEventListener('input', render);
render();
