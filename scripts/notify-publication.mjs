import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

const { SERVERCHAN_SENDKEY, BEFORE_SHA, GITHUB_SHA, NOTIFY_DATE } = process.env;
if (!SERVERCHAN_SENDKEY) {
  console.log('尚未配置 SERVERCHAN_SENDKEY，跳过微信通知');
  process.exit(0);
}
const issue = JSON.parse(await readFile('.verified-publication.json', 'utf8'));
if (!/^[a-f0-9]{40}$/.test(GITHUB_SHA ?? '') || issue.revision !== GITHUB_SHA || !/^\d{4}-\d{2}-\d{2}$/.test(issue.date)) {
  throw new Error('没有本次部署的验收结果');
}
if (NOTIFY_DATE) {
  if (NOTIFY_DATE !== issue.date) throw new Error('补发日期必须与已验收的最新一期一致');
} else {
  if (!/^[a-f0-9]{40}$/.test(BEFORE_SHA ?? '')) {
    throw new Error('自动推送需要一次 main 分支 push 的提交范围');
  }
  // 仓库首推的旧提交为全零，此时最新一期本身就是新增内容。
  if (!/^0+$/.test(BEFORE_SHA)) {
    const file = `src/content/issues/${issue.date}.md`;
    const added = execFileSync('git', ['diff', '--diff-filter=A', '--name-only', BEFORE_SHA, GITHUB_SHA, '--', file], {
      encoding: 'utf8',
    }).trim();
    if (added !== file) {
      console.log('本次推送没有新增最新一期，跳过重复通知');
      process.exit(0);
    }
  }
}

const regularKey = /^SCT[a-zA-Z0-9]+$/.test(SERVERCHAN_SENDKEY);
const accountKey = /^sctp(\d+)t[a-zA-Z0-9]+$/.exec(SERVERCHAN_SENDKEY);
if (!regularKey && !accountKey) throw new Error('不支持的 Server 酱 Turbo SendKey 格式');
const endpoint = accountKey
  ? `https://${accountKey[1]}.push.ft07.com/send/${SERVERCHAN_SENDKEY}.send`
  : `https://sctapi.ftqq.com/${SERVERCHAN_SENDKEY}.send`;
const body = new URLSearchParams({
  title: `边界手记 · ${issue.title}`,
  desp: `${issue.summary}\n\n[打开 ${issue.date} 这一期](${issue.url})`,
});

let response;
try {
  response = await fetch(endpoint, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(10000),
    redirect: 'error',
  });
} catch {
  throw new Error('微信通知请求失败，先确认手机是否已收到，再决定是否重跑');
}
const result = await response.json().catch(() => ({}));
if (!response.ok || result.code !== 0) {
  const code = Number.isInteger(result.code) ? `，服务码 ${result.code}` : '';
  throw new Error(`微信通知服务未确认受理（HTTP ${response.status}${code}）`);
}
console.log(`微信通知已受理：${issue.date}`);
