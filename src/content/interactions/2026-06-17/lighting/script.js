const buttons = [...document.querySelectorAll('[data-light]')];
const background = document.querySelector('#background');
const result = document.querySelector('#lighting-result');
const colors = { haze: '#aaada1', sunset: '#ffda94' };
const observations = {
  haze: '浅灰天空和山体色调相近，轮廓比较柔和。',
  sunset: '背景变亮，山体颜色未变，轮廓却更容易辨认。',
};

function show(choice) {
  const name = choice.dataset.light;
  background.setAttribute('fill', colors[name]);
  result.textContent = observations[name];
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === choice));
}
for (const button of buttons) button.addEventListener('click', () => show(button));
show(buttons[0]);
