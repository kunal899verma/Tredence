import { useCallback } from 'react';
import type { Node } from '@xyflow/react';
import type { WorkflowNodeData } from '../types/workflow';
import {
  StartNodeForm,
  TaskNodeForm,
  ApprovalNodeForm,
  AutomatedStepNodeForm,
  EndNodeForm,
} from './forms';
import './NodeFormPanel.css';

interface NodeFormPanelProps {
  selectedNode: Node<WorkflowNodeData> | null;
  onUpdateNode: (nodeId: string, data: WorkflowNodeData) => void;
  onClose: () => void;
}

export function NodeFormPanel({ selectedNode, onUpdateNode, onClose }: NodeFormPanelProps) {
  const handleChange = useCallback(
    (data: WorkflowNodeData) => {
      if (selectedNode) {
        onUpdateNode(selectedNode.id, data);
      }
    },
    [selectedNode, onUpdateNode]
  );

  if (!selectedNode) {
    return (
      <div className="node-form-panel empty">
        <p>Select a node to configure</p>
      </div>
    );
  }

  const renderForm = () => {
    switch (selectedNode.data.type) {
      case 'start':
        return <StartNodeForm data={selectedNode.data} onChange={handleChange} />;
      case 'task':
        return <TaskNodeForm data={selectedNode.data} onChange={handleChange} />;
      case 'approval':
        return <ApprovalNodeForm data={selectedNode.data} onChange={handleChange} />;
      case 'automated':
        return <AutomatedStepNodeForm data={selectedNode.data} onChange={handleChange} />;
      case 'end':
        return <EndNodeForm data={selectedNode.data} onChange={handleChange} />;
      default:
        return <div>Unknown node type</div>;
    }
  };

  return (
    <div className="node-form-panel">
      <div className="panel-header">
        <h3>Node Configuration</h3>
        <button onClick={onClose} className="close-btn">
          ×
        </button>
      </div>
      <div className="panel-content">{renderForm()}</div>
    </div>
  );
}

