const scene = document.querySelector('.landscape');
const paint = scene.getContext('2d');
const sky = [224, 233, 228];
const ridges = [
  {
    color: [98, 123, 132], distance: 3,
    points: [[0, 256], [83, 203], [173, 154], [216, 170], [311, 101], [364, 123],
      [441, 160], [548, 69], [604, 105], [656, 141], [735, 161], [820, 232]],
  },
  {
    color: [77, 108, 96], distance: 1.8,
    points: [[0, 294], [116, 208], [230, 249], [282, 205], [351, 218], [456, 271],
      [518, 247], [608, 273], [680, 212], [744, 234], [820, 229]],
  },
  {
    color: [48, 77, 62], distance: .65,
    points: [[0, 331], [110, 298], [193, 319], [284, 270], [370, 310], [476, 294],
      [555, 317], [656, 300], [729, 322], [820, 289]],
  },
];
const slider = document.querySelector('#haze');
function draw() {
  const density = Number(slider.value) / 100;
  const retained = (distance) => Math.exp(-density * distance);
  paint.fillStyle = `rgb(${sky.join(',')})`;
  paint.fillRect(0, 0, scene.width, scene.height);
  for (const ridge of ridges) {
    const amount = retained(ridge.distance);
    const color = ridge.color.map((tone, i) => Math.round(sky[i] + (tone - sky[i]) * amount));
    paint.fillStyle = `rgb(${color.join(',')})`;
    paint.beginPath();
    paint.moveTo(0, scene.height);
    for (const [x, y] of ridge.points) paint.lineTo(x, y);
    paint.lineTo(scene.width, scene.height);
    paint.fill();
  }
  const percent = (n) => `${Math.round(n * 100)}%`;
  document.querySelector('#haze-level').value = percent(density);
  document.querySelector('#near-contrast').textContent = percent(retained(ridges[2].distance));
  document.querySelector('#far-contrast').textContent = percent(retained(ridges[0].distance));
}
slider.addEventListener('input', draw);
draw();
