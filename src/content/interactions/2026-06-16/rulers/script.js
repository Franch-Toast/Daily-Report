const shore = document.querySelector('.shore-canvas');
const pen = shore.getContext('2d');
const { lengths } = JSON.parse(document.querySelector('#block-data').textContent);
const endpoints = [[70, 280], [750, 280]];
function subdivide(points) {
  return points.slice(1).flatMap(([x, y], i) => {
    const [ax, ay] = points[i];
    const dx = (x - ax) / 3;
    const dy = (y - ay) / 3;
    return [[ax, ay], [ax + dx, ay + dy],
      [ax + 1.5 * dx + Math.sqrt(3) * dy / 2, ay + 1.5 * dy - Math.sqrt(3) * dx / 2],
      [ax + 2 * dx, ay + 2 * dy], ...(i === points.length - 2 ? [[x, y]] : [])];
  });
}
const paths = [endpoints, subdivide(endpoints)];
paths.push(subdivide(paths[1]));
function trace(points) {
  pen.beginPath();
  points.forEach(([x, y], i) => i === 0 ? pen.moveTo(x, y) : pen.lineTo(x, y));
}
function draw(depth) {
  pen.fillStyle = '#d7e7e6';
  pen.fillRect(0, 0, shore.width, shore.height);
  trace(paths[2]);
  pen.lineTo(820, 280);
  pen.lineTo(820, 410);
  pen.lineTo(0, 410);
  pen.lineTo(0, 280);
  pen.lineTo(70, 280);
  pen.fillStyle = '#dce0c6';
  pen.fill();
  trace(paths[2]);
  pen.strokeStyle = '#617968';
  pen.lineWidth = 3;
  pen.stroke();
  const path = paths[depth];
  trace(path);
  pen.strokeStyle = '#96482f';
  pen.lineWidth = 6;
  pen.stroke();
  for (const [x, y] of path) {
    pen.beginPath();
    pen.arc(x, y, 4, 0, 2 * Math.PI);
    pen.fillStyle = '#96482f';
    pen.fill();
  }
  const count = path.length - 1;
  document.querySelector('#shore-result').textContent =
    `${count} 段 × ${lengths[depth]} 千米 = ${count * lengths[depth]} 千米`;
}
const choices = document.querySelectorAll('[data-depth]');
for (const choice of choices) {
  choice.addEventListener('click', () => {
    for (const button of choices) button.setAttribute('aria-pressed', String(button === choice));
    draw(Number(choice.dataset.depth));
  });
}
draw(0);
