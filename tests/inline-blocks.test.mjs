import assert from 'node:assert/strict';
import test from 'node:test';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import rehypeSanitize from 'rehype-sanitize';
import { rehypeInlineBlocks, splitIssueBody } from '../src/lib/inline-blocks.mjs';

const markdown = await createMarkdownProcessor({ rehypePlugins: [rehypeSanitize, rehypeInlineBlocks] });
const date = '2026-06-17';

test('按正文顺序放置多个块，保留被引用的标记样例和普通 Markdown', async () => {
  const { code } = await markdown.render([
    '## 现象', '', '[[block:input]]', '',
    '> [[block:quoted]]', '',
    '`[[block:code]]`', '',
    '```text', '[[block:fenced]]', '```', '',
    '## 反例', '', '[[block:result]]', '',
    '阅读[来源](https://example.org)。',
  ].join('\n'));
  const [intro, first, explanation, second, references] = splitIssueBody(code, ['result', 'input'], date);
  assert.match(intro.html, /现象/);
  assert.equal(first.id, 'input');
  assert.match(explanation.html, /\[\[block:quoted\]\]/);
  assert.match(explanation.html, /\[\[block:code\]\]/);
  assert.match(explanation.html, /\[\[block:fenced\]\]/);
  assert.match(explanation.html, /反例/);
  assert.equal(second.id, 'result');
  assert.match(references.html, /href="https:\/\/example\.org"/);
});

test('拒绝未声明、重复和未使用的块', () => {
  const marker = '<!--boundary-block:plot-->';
  assert.throws(() => splitIssueBody(marker, [], date), /未声明或已插入：plot/);
  assert.throws(() => splitIssueBody(marker.repeat(2), ['plot'], date), /未声明或已插入：plot/);
  assert.throws(() => splitIssueBody('<p>正文</p>', ['plot'], date), /未插入正文：plot/);
});

test('正文 HTML 继续清洗，标记只来自独立段落', async () => {
  const { code } = await markdown.render([
    '<!--boundary-block:forged-->', '',
    '<script>console.log("unexpected")</script>', '',
    '<img src="local.png" onerror="console.log(123)">', '',
    '[[block:valid]]',
  ].join('\n'));
  assert.doesNotMatch(code, /boundary-block:forged|<script|onerror/);
  assert.equal(splitIssueBody(code, ['valid'], date)[1].id, 'valid');
});
