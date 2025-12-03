import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { AutomatedStepNodeData } from '../../types/workflow';
import './NodeStyles.css';

export function AutomatedStepNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as AutomatedStepNodeData;
  return (
    <div className={`custom-node automated-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <div className="node-icon">⚙️</div>
        <div className="node-title">{nodeData.title || 'Automated Step'}</div>
      </div>
      {nodeData.actionId && (
        <div className="node-content">
          <div className="node-meta">🔧 {nodeData.actionId}</div>
        </div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

