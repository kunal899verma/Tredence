import { useMemo } from 'react';
import type { Node, Edge } from '@xyflow/react';
import type { WorkflowNodeData } from '../types/workflow';
import { validateWorkflow } from '../utils/validation';
import './ValidationPanel.css';

interface ValidationPanelProps {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
}

export function ValidationPanel({ nodes, edges }: ValidationPanelProps) {
  const validationErrors = useMemo(() => {
    if (nodes.length === 0) return [];
    return validateWorkflow(nodes, edges);
  }, [nodes, edges]);

  if (nodes.length === 0) {
    return null;
  }

  const errors = validationErrors.filter(e => e.type === 'error');
  const warnings = validationErrors.filter(e => e.type === 'warning');

  if (validationErrors.length === 0) {
    return (
      <div className="validation-panel success">
        <div className="validation-icon">✓</div>
        <span>Workflow is valid</span>
      </div>
    );
  }

  return (
    <div className="validation-panel">
      {errors.length > 0 && (
        <div className="validation-section errors">
          <div className="validation-header">
            <span className="validation-icon error-icon">⚠</span>
            <strong>Errors ({errors.length})</strong>
          </div>
          <ul>
            {errors.map((error, idx) => (
              <li key={idx}>{error.message}</li>
            ))}
          </ul>
        </div>
      )}
      {warnings.length > 0 && (
        <div className="validation-section warnings">
          <div className="validation-header">
            <span className="validation-icon warning-icon">!</span>
            <strong>Warnings ({warnings.length})</strong>
          </div>
          <ul>
            {warnings.map((warning, idx) => (
              <li key={idx}>{warning.message}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

