import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { TaskNodeData } from '../../types/workflow';
import './NodeStyles.css';

export function TaskNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as TaskNodeData;
  return (
    <div className={`custom-node task-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <div className="node-icon">📋</div>
        <div className="node-title">{nodeData.title || 'Task'}</div>
      </div>
      {nodeData.assignee && (
        <div className="node-content">
          <div className="node-meta">👤 {nodeData.assignee}</div>
        </div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

