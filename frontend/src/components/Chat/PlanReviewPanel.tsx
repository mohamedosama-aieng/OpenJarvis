import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { cafeApprovalsUrl } from '../../lib/cafe-approvals';
import { proposalStates } from './ProposalLink';
import './plan-review.css';

type Review = {
  status: string;
  expires_at?: string;
  executed_at?: string;
  plan: {
    title: string;
    scope: string;
    target: { title: string; lines: string[] }[];
    steps: string[];
    summary: string[];
    sections: { title: string; items: { title: string; lines: string[] }[] }[];
  };
};

export function PlanReviewPanel({ id, onClose, onStatus }: {
  id: string;
  onClose: () => void;
  onStatus: (status: string) => void;
}) {
  const [review, setReview] = useState<Review>();
  const [readError, setReadError] = useState('');
  const [decision, setDecision] = useState<'confirm' | 'reject'>();
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const endpoint = '/assistant/proposals/' + encodeURIComponent(id);
  const approvalsUrl = cafeApprovalsUrl(id);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const response = await fetch(endpoint, { cache: 'no-store', signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !data.plan) throw new Error(data.error || 'تعذّر تحميل الخطة.');
        if (controller.signal.aborted) return;
        setReview(data);
        setReadError('');
      } catch (error) {
        if (!controller.signal.aborted) setReadError((error as Error).message);
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(refresh, 3500);
      }
    }
    if (!decision) void refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [endpoint, decision, revision]);

  const status = review?.status;
  useEffect(() => { if (status) onStatus(status); }, [status, onStatus]);
  const mayConfirm = status === 'pending' || status === 'approved';

  async function decide(action: 'confirm' | 'reject') {
    setDecision(action);
    setError('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'تعذّر استكمال الخطة.');
      setReview((current) => current && { ...current, status: data.status });
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setDecision(undefined);
    }
  }

  return <aside className="chat-plan-panel" dir="rtl" aria-label="مراجعة الخطة">
    <header className="chat-plan-header">
      <h2>مراجعة الخطة</h2>
      <button type="button" aria-label="إغلاق الخطة" onClick={onClose}><X size={18} /></button>
    </header>
    <div className="chat-plan-body">
      {!review && !readError && <p role="status">جاري تحميل الخطة…</p>}
      {readError && <div role="alert">
        <p>{readError}</p>
        {approvalsUrl && <a href={approvalsUrl} target="_blank" rel="noreferrer">فتح موافقات المنصة</a>}
        <button type="button" onClick={() => setRevision((value) => value + 1)}>تحديث</button>
      </div>}
      {review && <>
        <h3>{review.plan.title}</h3>
        <p className="chat-plan-meta">{review.plan.scope}</p>
        {review.plan.target.map((item) => <p className="chat-plan-meta" key={item.title}>{item.title} · <bdi>{item.lines.join(' · ')}</bdi></p>)}
        <p className="chat-plan-state" role="status" data-status={status}>
          {decision === 'confirm' ? 'جاري تنفيذ الخطة…' : decision === 'reject' ? 'جاري تسجيل الرفض…' : proposalStates[review.status]}
        </p>
        {review.expires_at && mayConfirm && <p className="chat-plan-meta">آخر موعد للتنفيذ {new Date(review.expires_at).toLocaleString('ar-AE', { timeZone: 'Asia/Dubai', dateStyle: 'medium', timeStyle: 'short' })} بتوقيت دبي</p>}
        {review.executed_at && status === 'executed' && <p className="chat-plan-meta">تم التنفيذ {new Date(review.executed_at).toLocaleString('ar-AE', { timeZone: 'Asia/Dubai', dateStyle: 'medium', timeStyle: 'short' })} بتوقيت دبي</p>}
        {review.plan.summary.length > 0 && <ul className="chat-plan-summary">{review.plan.summary.map((item) => <li key={item}>{item}</li>)}</ul>}
        <h4>خطوات التنفيذ</h4>
        <ol>{review.plan.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        {review.plan.sections.map((section, index) => <details key={index} className="chat-plan-section">
          <summary>{section.title}</summary>
          <dl>{section.items.map((item, index) => <div key={index}>
            <dt dir="auto">{item.title}</dt>
            {item.lines.map((line, index) => <dd key={index} dir="auto">{line}</dd>)}
          </div>)}</dl>
        </details>)}
      </>}
    </div>
    {review && <footer className="chat-plan-footer">
      {error && status !== 'executed' && <p role="alert">{error}</p>}
      {mayConfirm && <>
        <button type="button" className="chat-plan-confirm" disabled={!!decision || !!readError} onClick={() => void decide('confirm')}>
          {decision === 'confirm' ? 'جاري التنفيذ…' : status === 'approved' ? 'استكمال التنفيذ' : 'تأكيد الخطة والتنفيذ'}
        </button>
        {status === 'pending' && <button type="button" disabled={!!decision || !!readError} onClick={() => void decide('reject')}>رفض</button>}
      </>}
      {approvalsUrl && <a href={approvalsUrl} target="_blank" rel="noreferrer">عرض في لوحة الأدمن</a>}
    </footer>}
  </aside>;
}
