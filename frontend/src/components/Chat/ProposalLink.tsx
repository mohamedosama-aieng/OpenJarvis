import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { cafeApprovalsUrl } from '../../lib/cafe-approvals';
import type { ProposalReceipt } from '../../types';

const states: Record<string, string> = {
  pending: 'في انتظار قرار المدير', approved: 'تمت الموافقة · في انتظار التنفيذ',
  rejected: 'الاقتراح مرفوض', expired: 'انتهت صلاحية الاقتراح', executed: 'تم تنفيذ الاقتراح',
};

export function ProposalLink({ receipt, onStatus }: {
  receipt: ProposalReceipt;
  onStatus: (status: string) => void;
}) {
  const [status, setStatus] = useState(receipt.status);
  const id = receipt.proposal_id;
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const controller = new AbortController();
    const refresh = async () => {
      try {
        const response = await fetch('/assistant/proposals/' + encodeURIComponent(id), { signal: controller.signal, cache: 'no-store' });
        if (response.ok && response.headers.get('Content-Type')?.includes('application/json')) {
          const data = await response.json();
          if (active && typeof data.status === 'string' && Object.prototype.hasOwnProperty.call(states, data.status)) {
            setStatus(data.status);
          }
        }
      } catch {
        // Keep the last confirmed state while the review API is unavailable.
      } finally {
        if (active) timer = setTimeout(refresh, 4000);
      }
    };
    if (receipt.status === 'pending' || receipt.status === 'approved') void refresh();
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [id, receipt.status]);
  useEffect(() => { onStatus(status); }, [status, onStatus]);
  const href = cafeApprovalsUrl(id);
  return href && <div className="workflow-proposal" dir="rtl">
    <a href={href} target="_blank" rel="noopener noreferrer"><ShieldCheck size={16} /> مراجعة الاقتراح</a>
    <span role="status">{states[status] ?? status}</span>
  </div>;
}
