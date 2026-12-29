const slider = document.querySelector('#scale');
// 模型：形状相似、密度不变。边长 ×k，表面积 ×k²，体积与重量 ×k³，
// 表面与体积之比 ×(1/k)，单位承重截面的重量 ×k。
const KS = [1, 2, 3, 5, 10];

function barWidth(mult) {
  // 对数刻度：倍数 1 -> 6px，1000 -> 190px
  return 6 + (Math.log10(mult) / 3) * 184;
}

function setBar(id, valId, mult) {
  const w = barWidth(mult);
  document.querySelector(id).setAttribute('width', w.toFixed(1));
  const t = document.querySelector(valId);
  t.setAttribute('x', (56 + w).toFixed(1));
  t.textContent = `×${mult}`;
}

function render() {
  const k = KS[Number(slider.value)];
  document.querySelector('#scale-label').textContent = `${k} 倍`;
  setBar('#bar-side', '#val-side', k);
  setBar('#bar-area', '#val-area', k * k);
  setBar('#bar-vol', '#val-vol', k * k * k);
  const verdict = document.querySelector('#cube-verdict');
  if (k === 1) {
    verdict.textContent = '边长 1 倍（原样）：表面积 ×1，体积 ×1，表面与体积之比不变。往右拖，看三条赛道怎样分叉。';
  } else {
    verdict.textContent = `边长放大 ${k} 倍：表面积 ×${k * k}，体积与重量 ×${k * k * k}。每单位体积对应的表面只剩原来的 1/${k}，单位承重截面要扛的重量变成 ${k} 倍。`;
  }
}

slider.addEventListener('input', render);
render();
