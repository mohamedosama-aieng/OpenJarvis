const consoleUrl = import.meta.env.VITE_CAFE_CONSOLE_URL
  || (['localhost', '127.0.0.1'].includes(window.location.hostname) ? 'http://localhost:3001/' : '');

export function cafeApprovalsUrl(proposalId?: string): string | undefined {
  if (!consoleUrl) return;
  const url = new URL(consoleUrl, window.location.origin);
  url.hash = proposalId ? 'approval-' + proposalId : 'approvals';
  return url.href;
}

export function cafeProposalIds(content: string): string[] {
  const pattern = /(?:proposal_id|رقم الاقتراح)[\s:|،*_`—-]{0,20}([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/gi;
  return [...new Set(Array.from(content.matchAll(pattern), (match) => match[1].toLowerCase()))];
}
