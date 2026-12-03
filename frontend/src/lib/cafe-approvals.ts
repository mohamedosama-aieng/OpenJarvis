const consoleUrl = import.meta.env.VITE_CAFE_CONSOLE_URL
  || (typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://' + window.location.hostname + ':3001/' : '');

export function cafeConsoleUrl(): string | undefined {
  if (!consoleUrl || typeof window === 'undefined') return;
  return new URL(consoleUrl, window.location.origin).href;
}

export function cafeApprovalsUrl(proposalId?: string): string | undefined {
  const base = cafeConsoleUrl();
  if (!base) return;
  const url = new URL(base);
  url.hash = proposalId ? 'approval-' + proposalId : 'approvals';
  return url.href;
}

export const cafeWorkflowEnabled = !!consoleUrl && (import.meta.env.DEV || !!import.meta.env.VITE_CAFE_CONSOLE_URL);
