import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { ApprovalNodeData } from '../../types/workflow';
import './NodeStyles.css';

export function ApprovalNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as ApprovalNodeData;
  return (
    <div className={`custom-node approval-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <div className="node-icon">✓</div>
        <div className="node-title">{nodeData.title || 'Approval'}</div>
      </div>
      {nodeData.approverRole && (
        <div className="node-content">
          <div className="node-meta">👔 {nodeData.approverRole}</div>
        </div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

