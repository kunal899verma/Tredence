import { useCallback } from 'react';
import type { NodeType } from '../../types/workflow';
import './SidebarStyles.css';

interface NodeSidebarProps {
  onAddNode?: (type: NodeType, position: { x: number; y: number }) => void;
}

const nodeTypes: Array<{ type: NodeType; label: string; icon: string; color: string }> = [
  { type: 'start', label: 'Start', icon: '▶', color: '#10b981' },
  { type: 'task', label: 'Task', icon: '📋', color: '#3b82f6' },
  { type: 'approval', label: 'Approval', icon: '✓', color: '#f59e0b' },
  { type: 'automated', label: 'Automated', icon: '⚙️', color: '#8b5cf6' },
  { type: 'end', label: 'End', icon: '■', color: '#ef4444' },
];

export function NodeSidebar(_props: NodeSidebarProps) {
  const handleDragStart = useCallback(
    (event: React.DragEvent, type: NodeType) => {
      event.dataTransfer.setData('application/reactflow', type);
      event.dataTransfer.effectAllowed = 'move';
    },
    []
  );

  return (
    <div className="node-sidebar">
      <h3>Node Types</h3>
      <p className="sidebar-subtitle">Drag to canvas</p>
      <div className="node-type-list">
        {nodeTypes.map((nodeType) => (
          <div
            key={nodeType.type}
            className="node-type-item"
            draggable
            onDragStart={(e) => handleDragStart(e, nodeType.type)}
            style={{ borderLeftColor: nodeType.color }}
          >
            <span className="node-type-icon">{nodeType.icon}</span>
            <span className="node-type-label">{nodeType.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

