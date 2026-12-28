// 模型：每件固定服务 5 分钟，平均利用率固定 80%。
// 均匀到达：每 6.25 分钟来一件，上一件早已做完，等待为 0。
// 成批到达：每 50 分钟一次来 8 件，等待依次为 0、5、…、35 分钟，平均 17.5 分钟。
const JOBS = 8;
const SERVICE_MIN = 5;
const rowsEl = document.querySelector('#burst-rows');
const verdict = document.querySelector('#burst-verdict');
const evenBtn = document.querySelector('#mode-even');
const burstBtn = document.querySelector('#mode-burst');

function render(mode) {
  const waits = Array.from({ length: JOBS }, (_, i) => (mode === 'burst' ? i * SERVICE_MIN : 0));
  rowsEl.innerHTML = waits.map((wait, i) => `
    <p class="job-row"><span>第 ${i + 1} 件</span><span class="bar-track"><span class="bar-fill" style="width:${(wait / 35 * 100).toFixed(1)}%"></span></span><strong>等 ${wait} 分钟</strong></p>`).join('');
  evenBtn.setAttribute('aria-pressed', String(mode === 'even'));
  burstBtn.setAttribute('aria-pressed', String(mode === 'burst'));
  if (mode === 'even') {
    verdict.textContent = '均匀到达：每 6.25 分钟来一件、每件做 5 分钟，利用率 80%，每件都不用等。空闲被切碎垫在每件活之间，正好够用。';
  } else {
    verdict.textContent = '成批到达：每 50 分钟一次来 8 件，利用率同样是 80%，但平均等 17.5 分钟、最久等 35 分钟。空闲整块堆在批次之间，批次内部的人用不上。';
  }
}

evenBtn.addEventListener('click', () => render('even'));
burstBtn.addEventListener('click', () => render('burst'));
render('even');
