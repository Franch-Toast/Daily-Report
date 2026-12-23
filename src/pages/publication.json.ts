import { listIssues } from '../lib/issues';
import { issuePath } from '../lib/paths';

export async function GET() {
  const [{ data }] = await listIssues();
  return Response.json({
    revision: process.env.GITHUB_SHA ?? 'local',
    date: data.date,
    title: data.title,
    summary: data.summary,
    path: issuePath(data.date),
  });
}
