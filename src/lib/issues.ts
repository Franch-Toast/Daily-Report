import { access, readFile } from 'node:fs/promises';
import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { splitIssueBody } from './inline-blocks.mjs';

export function composeIssue(issue: CollectionEntry<'issues'>, html = issue.rendered?.html ?? '') {
  const blocks = issue.data.blocks ?? {};
  const parts = splitIssueBody(html, Object.keys(blocks), issue.data.date).map((part) =>
    part.kind === 'body' ? part : { ...part, block: blocks[part.id] },
  );
  const firstExperiment = parts.find((part) =>
    part.kind === 'block' && part.block.kind !== 'figure' && part.block.kind !== 'note',
  );
  return { parts, firstExperiment };
}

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
    const blocks = data.blocks ? Object.entries(data.blocks) : [];
    for (const [blockId, block] of blocks) {
      if (block.kind === 'figure') {
        pictures.push(block.image);
      } else if (block.kind !== 'note') {
        pictures.push(...await experimentPictures(data.date, block, blockId));
      }
    }
    if (data.experiment) pictures.push(...await experimentPictures(data.date, data.experiment));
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

type Experiment = NonNullable<CollectionEntry<'issues'>['data']['experiment']>;

async function experimentPictures(date: string, experiment: Experiment, blockId?: string) {
  if (experiment.kind === 'html') {
    await loadInteraction(date, blockId);
    return [];
  }
  return experiment.states.flatMap(({ image }) => image ? [image] : []);
}

export async function loadInteraction(date: string, blockId?: string) {
  const root = `src/content/interactions/${date}`;
  const directory = `${root}/${blockId}`;
  const path = blockId ? `${directory}/index.html` : `${root}.html`;
  let html: string;
  try {
    html = await readFile(path, 'utf8');
  } catch (error) {
    throw new Error(`无法读取本期互动：${path}`, { cause: error });
  }
  if (!html.trim()) throw new Error(`本期互动为空：${path}`);
  if (!blockId) return { html, css: '', js: '', data: '' };

  const [css, js, data] = await Promise.all(['style.css', 'script.js', 'data.json'].map(async (name) => {
    try {
      return await readFile(`${directory}/${name}`, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return '';
      throw error;
    }
  }));
  try {
    return {
      html,
      css,
      js,
      data: data ? JSON.stringify(JSON.parse(data)).replaceAll('<', '\\u003c') : '',
    };
  } catch (error) {
    throw new Error(`互动数据不是有效 JSON：${directory}/data.json`, { cause: error });
  }
}
