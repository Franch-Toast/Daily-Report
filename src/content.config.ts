import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const line = text.regex(/^[^\r\n]+$/, '请填写单行文字');
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, '请使用小写英文、数字和短横线');
const date = z.iso.date().refine((value) => Number(value.slice(0, 4)) > 0);
const asset = z.string().regex(
  /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:avif|webp|png|jpe?g)$/,
  '请填写本期图片目录下的文件名，例如 cover.webp',
);
const httpsUrl = z.url({ protocol: /^https$/ });

const picture = z.object({
  file: asset,
  alt: line,
  credit: line,
  url: httpsUrl.optional(),
}).strict();

const question = z.object({
  prompt: line,
  options: z.array(line).min(2).max(5),
  answer: line,
  explanation: text,
}).strict().superRefine((value, ctx) => {
  if (new Set(value.options).size !== value.options.length) {
    ctx.addIssue({ code: 'custom', path: ['options'], message: '选项不能重复' });
  }
  if (!value.options.includes(value.answer)) {
    ctx.addIssue({ code: 'custom', path: ['answer'], message: '答案必须是一个完整选项' });
  }
});

const panel = z.object({
  label: line,
  observation: text,
  image: picture.optional(),
}).strict();

const comparison = z.object({
  kind: z.literal('compare'),
  title: line,
  prompt: text,
  states: z.array(panel).min(2).max(4),
  explanation: text,
}).strict();

const bars = z.object({
  kind: z.literal('bars'),
  title: line,
  prompt: text,
  unit: line,
  categories: z.array(line).min(2).max(5),
  max: z.number().positive(),
  states: z.array(panel.extend({
    values: z.array(z.number().nonnegative()),
  })).min(2).max(4),
  explanation: text,
}).strict();

const html = z.object({
  kind: z.literal('html'),
  title: line,
  prompt: text,
  fallback: text,
  explanation: text,
}).strict();

const experiment = z.discriminatedUnion('kind', [comparison, bars, html]).superRefine((value, ctx) => {
  if (value.kind === 'html') return;
  const labels = value.states.map((state) => state.label);
  if (new Set(labels).size !== labels.length) {
    ctx.addIssue({ code: 'custom', path: ['states'], message: '实验条件名称不能重复' });
  }
  if (value.kind === 'bars') {
    if (new Set(value.categories).size !== value.categories.length) {
      ctx.addIssue({ code: 'custom', path: ['categories'], message: '指标名称不能重复' });
    }
    value.states.forEach((state, index) => {
      if (state.values.length !== value.categories.length || state.values.some((n) => n > value.max)) {
        ctx.addIssue({ code: 'custom', path: ['states', index, 'values'], message: '数值必须与指标一一对应，且不超过共同上限' });
      }
    });
  }
});

const issues = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/issues' }),
  schema: z.object({
    date,
    title: line,
    summary: line,
    subject: line,
    concept: line,
    conceptId: id,
    cover: picture,
    sources: z.array(z.object({ title: line, url: httpsUrl }).strict()).min(1),
    experiment,
    quiz: z.tuple([question, question, question]),
  }).strict(),
});

export const collections = { issues };
