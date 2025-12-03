import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { EndNodeData } from '../../types/workflow';
import './NodeStyles.css';

export function EndNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as EndNodeData;
  return (
    <div className={`custom-node end-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <div className="node-icon">■</div>
        <div className="node-title">{nodeData.title || 'End'}</div>
      </div>
      {nodeData.endMessage && (
        <div className="node-content">
          <div className="node-meta">{nodeData.endMessage}</div>
        </div>
      )}
    </div>
  );
}

