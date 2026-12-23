import { setTimeout as delay } from 'node:timers/promises';

const { PUBLISHED_PAGE_URL, GITHUB_SHA = 'local', ISSUE_DATE } = process.env;
if (!PUBLISHED_PAGE_URL) throw new Error('请设置 PUBLISHED_PAGE_URL');
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
if (ISSUE_DATE && !datePattern.test(ISSUE_DATE)) throw new Error('ISSUE_DATE 必须为 YYYY-MM-DD');

const base = new URL(PUBLISHED_PAGE_URL);
if (base.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(base.hostname)) {
  throw new Error('生产站点必须使用 HTTPS');
}
if (!base.pathname.endsWith('/')) base.pathname += '/';

async function read(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    redirect: 'error',
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`${url.pathname} 返回 ${response.status}`);
  return response.text();
}

async function verify() {
  const manifestUrl = new URL('publication.json', base);
  manifestUrl.searchParams.set('revision', GITHUB_SHA);
  const issue = JSON.parse(await read(manifestUrl));
  if (issue.revision !== GITHUB_SHA) throw new Error('线上发布索引仍指向其他提交');

  if (!datePattern.test(issue.date)) throw new Error('线上文章日期无效');
  const latest = new URL(`issues/${issue.date}/`, base);
  if (issue.path !== latest.pathname) throw new Error('线上索引和文章路径不一致');

  const article = ISSUE_DATE ? new URL(`issues/${ISSUE_DATE}/`, base) : latest;
  article.searchParams.set('revision', GITHUB_SHA);
  const html = await read(article);
  const revisionMeta = `name="publication-revision" content="${GITHUB_SHA}"`;
  if (!html.includes(revisionMeta)) throw new Error('文章页尚未更新到本次提交');
  article.search = '';
  return article.href;
}

let lastError;
for (let attempt = 0; attempt < 12; attempt += 1) {
  try {
    const url = await verify();
    console.log(`已确认上线 ${url} (${GITHUB_SHA})`);
    lastError = undefined;
    break;
  } catch (error) {
    lastError = error;
    if (attempt < 11) await delay(5000);
  }
}
if (lastError) throw lastError;
