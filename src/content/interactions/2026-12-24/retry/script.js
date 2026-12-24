const faultSelect = document.querySelector('#fault');
const strategySelect = document.querySelector('#strategy');
const runButton = document.querySelector('#run');
const log = document.querySelector('#log');

function simulate() {
  const fault = faultSelect.value;
  const strategy = strategySelect.value;
  const lines = [];
  let attempts = 1;
  let effects = 0;
  let clientState = '';

  lines.push('第 1 次尝试：发送端发出请求，带幂等键 K。');
  if (fault === 'request-lost') {
    lines.push('请求在路上丢失，接收端什么都没做。');
  } else {
    effects += 1;
    lines.push('接收端执行成功（副作用 1 次），记下键 K 与结果，但回执在回程丢失。');
  }
  lines.push('发送端等不到回执：超时。此时它分不清上面两种情形。');

  if (strategy === 'no-retry') {
    clientState = '结果未知';
    lines.push('策略是不重试：发送端只能把结果记为「未知」。');
  } else {
    attempts += 1;
    if (strategy === 'same-key') {
      lines.push('第 2 次尝试：带同一个键 K 重试。');
      if (fault === 'ack-lost') {
        lines.push('接收端认出键 K，返回第一次的结果，不再执行。');
      } else {
        effects += 1;
        lines.push('接收端第一次见到键 K，正常执行（副作用 1 次）。');
      }
    } else {
      lines.push('第 2 次尝试：换了一个新键 K2 重试。');
      effects += 1;
      lines.push(
        fault === 'ack-lost'
          ? '接收端把 K2 当成新操作，再执行一次（副作用变成 2 次）。'
          : '接收端执行这次操作（副作用 1 次）。',
      );
    }
    clientState = '确认成功';
    lines.push('回执返回，发送端确认成功。');
  }

  log.replaceChildren(
    ...lines.map((line) => {
      const item = document.createElement('li');
      item.textContent = line;
      return item;
    }),
  );
  document.querySelector('#attempts').textContent = `${attempts} 次`;
  document.querySelector('#effects').textContent = `${effects} 次`;
  document.querySelector('#client-state').textContent = clientState;
}

runButton.addEventListener('click', simulate);
faultSelect.addEventListener('change', simulate);
strategySelect.addEventListener('change', simulate);
simulate();
