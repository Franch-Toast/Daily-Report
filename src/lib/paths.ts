const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function sitePath(path = '') {
  return `${base}/${path}`;
}

export function issuePath(date: string) {
  return sitePath(`issues/${date}/`);
}

export function imagePath(date: string, file: string) {
  return sitePath(`images/${date}/${file}`);
}

export function formatDate(date: string) {
  const [, month, day] = date.split('-');
  return `${Number(month)} 月 ${Number(day)} 日`;
}

export function formatFullDate(date: string) {
  return `${date.slice(0, 4)} 年 ${formatDate(date)}`;
}
