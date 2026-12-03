import { CheckCircle2, ChevronDown, CircleAlert, GitBranch, Hourglass, LoaderCircle } from 'lucide-react';
import type { WorkflowNode } from '../../types';
import './workflow-tree.css';

const states = {
  running: { label: 'قيد التنفيذ', icon: LoaderCircle },
  waiting: { label: 'في الانتظار', icon: Hourglass },
  done: { label: 'تمت', icon: CheckCircle2 },
  failed: { label: 'تعذّرت', icon: CircleAlert },
};

function Branch({ node, nodes }: { node: WorkflowNode; nodes: WorkflowNode[] }) {
  const { icon: StatusIcon, label } = states[node.status];
  const children = nodes.filter(({ parent }) => parent === node.id);
  return <li className="workflow-branch" data-state={node.status}>
    <div className="workflow-node">
      <StatusIcon size={16} aria-hidden="true" />
      <div>
        <strong>{node.title}</strong>
        <p dir="auto">{node.task}</p>
        {node.result && <p className="workflow-result" dir="auto">{node.result}</p>}
      </div>
      <span>{label}</span>
    </div>
    {children.length > 0 && <ul>{children.map((child) =>
      <Branch key={child.id} node={child} nodes={nodes} />)}</ul>}
  </li>;
}

export function WorkflowTree({ nodes, isLive }: { nodes: WorkflowNode[]; isLive: boolean }) {
  const roots = nodes.filter(({ parent }) => !parent);
  return <details className="workflow-tree" dir="rtl" open>
    <summary><GitBranch size={16} aria-hidden="true" /><strong>شجرة التنفيذ</strong>
      <span>{isLive ? "متابعة مباشرة" : `${nodes.length} خطوات`}</span><ChevronDown size={16} aria-hidden="true" /></summary>
    {roots.length ? <ul>{roots.map((node) => <Branch key={node.id} node={node} nodes={nodes} />)}</ul>
      : <p className="workflow-connecting" role="status">جارٍ الاتصال بالمنسّق الرئيسي…</p>}
  </details>;
}
