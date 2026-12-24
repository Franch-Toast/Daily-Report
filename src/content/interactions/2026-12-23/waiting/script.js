const canvas = document.querySelector('.timeline');
const paint = canvas.getContext('2d');
const slider = document.querySelector('#spread');
// Fixed illustrative arrival moments (minutes within a 60-minute window).
const arrivals = [3.1, 7.4, 11.8, 15.2, 19.6, 24.3, 28.9, 33.5, 37.1, 41.7, 46.2, 50.8, 54.4, 58.3];
const TOTAL = 60; // three 20-minute cycles

function draw() {
  const d = Number(slider.value);
  const shortGap = 10 - d;
  const longGap = 10 + d;
  const W = canvas.width;
  const H = canvas.height;
  const x = (minute) => (minute / TOTAL) * W;

  paint.fillStyle = '#f4efe4';
  paint.fillRect(0, 0, W, H);

  // Interval bands: short (teal) then long (rust), repeating every 20 minutes.
  const bandY = 70;
  const bandH = 110;
  for (let cycle = 0; cycle < 3; cycle += 1) {
    const start = cycle * 20;
    paint.fillStyle = '#5b8a7a';
    paint.fillRect(x(start), bandY, x(shortGap), bandH);
    paint.fillStyle = '#c96f4a';
    paint.fillRect(x(start + shortGap), bandY, x(longGap), bandH);
  }
  // Bus markers at each boundary.
  paint.fillStyle = '#2b2b26';
  for (let cycle = 0; cycle <= 3; cycle += 1) {
    for (const boundary of [cycle * 20, cycle * 20 + shortGap]) {
      if (boundary > TOTAL) continue;
      paint.fillRect(x(boundary) - 2, bandY - 14, 4, bandH + 28);
    }
  }
  // Random arrival dots: colour by which interval they land in.
  for (const minute of arrivals) {
    const within = minute % 20;
    const inLong = within >= shortGap;
    paint.fillStyle = inLong ? '#7a2e14' : '#173f33';
    paint.beginPath();
    paint.arc(x(minute), bandY + bandH + 52, 9, 0, Math.PI * 2);
    paint.fill();
    paint.strokeStyle = 'rgba(43,43,38,.45)';
    paint.lineWidth = 1.5;
    paint.beginPath();
    paint.moveTo(x(minute), bandY + bandH + 8);
    paint.lineTo(x(minute), bandY + bandH + 40);
    paint.stroke();
  }
  paint.fillStyle = '#2b2b26';
  paint.font = '600 24px sans-serif';
  paint.fillText('发车时刻', 8, 40);
  paint.font = '22px sans-serif';
  paint.fillText('随机到达', 8, bandY + bandH + 92);

  const longShare = longGap / 20;
  const seenGap = (shortGap * shortGap + longGap * longGap) / 20;
  const meanWait = seenGap / 2;
  const fmt = (n) => `${n.toFixed(1)} 分钟`;
  document.querySelector('#spread-label').value =
    d === 0 ? '完全均匀，10 分钟' : `${shortGap.toFixed(1).replace(/\.0$/, '')} 与 ${longGap.toFixed(1).replace(/\.0$/, '')} 分钟交替`;
  document.querySelector('#long-share').textContent = `${Math.round(longShare * 100)}%`;
  document.querySelector('#seen-gap').textContent = fmt(seenGap);
  document.querySelector('#mean-wait').textContent = fmt(meanWait);
}
slider.addEventListener('input', draw);
draw();
