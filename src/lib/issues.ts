import { access, readFile } from 'node:fs/promises';
import { getCollection } from 'astro:content';

export async function listIssues() {
  const issues = await getCollection('issues');
  if (!issues.length) {
    throw new Error('请在 src/content/issues/ 添加至少一篇文章');
  }

  const concepts = new Set<string>();
  for (const { id, data } of issues) {
    if (id !== data.date) {
      throw new Error(`文章文件名必须与 date 一致：${id}.md，date 为 ${data.date}`);
    }
    if (concepts.has(data.conceptId)) {
      throw new Error(`核心概念重复：${data.conceptId}`);
    }
    concepts.add(data.conceptId);

    const pictures = [data.cover];
    if (data.experiment.kind === 'html') {
      await loadInteraction(data.date);
    } else {
      pictures.push(...data.experiment.states.flatMap(({ image }) => image ? [image] : []));
    }
    for (const picture of pictures) {
      const path = `public/images/${data.date}/${picture.file}`;
      try {
        await access(path);
      } catch {
        throw new Error(`文章图片缺失：${path}`);
      }
    }
  }
  return issues.sort((a, b) => b.data.date.localeCompare(a.data.date));
}

export async function loadInteraction(date: string) {
  const path = `src/content/interactions/${date}.html`;
  let fragment: string;
  try {
    fragment = await readFile(path, 'utf8');
  } catch (error) {
    throw new Error(`无法读取本期互动：${path}`, { cause: error });
  }

  if (!fragment.trim()) throw new Error(`本期互动为空：${path}`);
  return fragment;
}
