import { mkdir, readFile, writeFile } from 'node:fs/promises';

const [date] = process.argv.slice(2);
const parsed = new Date(`${date}T00:00:00Z`);
if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date ?? '') ||
    Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) {
  console.error('用法：npm run new:issue -- YYYY-MM-DD');
  process.exit(1);
}

const draft = await readFile(new URL('../docs/issue-template.md', import.meta.url), 'utf8');
const article = new URL(`../src/content/issues/${date}.md`, import.meta.url);
try {
  await writeFile(article, draft.replace('YYYY-MM-DD', date), { flag: 'wx' });
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.error(`这一期已经存在：src/content/issues/${date}.md`);
  process.exit(1);
}
await mkdir(new URL(`../public/images/${date}/`, import.meta.url), { recursive: true });
console.log(`已创建 src/content/issues/${date}.md，请补正文、来源和自测，另写 src/content/interactions/${date}.html，并提供 public/images/${date}/cover.webp`);
