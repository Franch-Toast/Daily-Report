// 仅识别 Markdown 文档顶层的独立段落，代码示例和引用中的同样文字照常显示。
export function rehypeInlineBlocks() {
  return (tree) => {
    tree.children = tree.children.map((node) => {
      if (node.type !== 'element' || node.tagName !== 'p' || node.children.length !== 1) return node;
      const [child] = node.children;
      const match = child.type === 'text' && /^\[\[block:([a-z0-9]+(?:-[a-z0-9]+)*)\]\]$/.exec(child.value);
      return match ? { type: 'comment', value: `boundary-block:${match[1]}` } : node;
    });
  };
}

/**
 * @param {string} html
 * @param {string[]} declaredIds
 * @param {string} date
 * @returns {Array<{ kind: 'body', html: string } | { kind: 'block', id: string }>}
 */
export function splitIssueBody(html, declaredIds, date) {
  const remaining = new Set(declaredIds);
  const fragments = html.split(/<!--boundary-block:([a-z0-9]+(?:-[a-z0-9]+)*)-->/g);
  const parts = fragments.map((value, index) => {
    if (index % 2 === 0) return { kind: 'body', html: value };
    if (!remaining.delete(value)) throw new Error(`${date} 的内容块未声明或已插入：${value}`);
    return { kind: 'block', id: value };
  });
  if (remaining.size) throw new Error(`${date} 的内容块未插入正文：${[...remaining].join('、')}`);
  return parts;
}
