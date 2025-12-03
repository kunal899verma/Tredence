import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { StartNodeData } from '../../types/workflow';
import './NodeStyles.css';

export function StartNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as StartNodeData;
  return (
    <div className={`custom-node start-node ${selected ? 'selected' : ''}`}>
      <div className="node-header">
        <div className="node-icon">▶</div>
        <div className="node-title">{nodeData.title || 'Start'}</div>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

