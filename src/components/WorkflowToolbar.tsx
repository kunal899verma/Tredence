import { useRef, useState } from 'react';
import type { Node, Edge } from '@xyflow/react';
import type { WorkflowNodeData } from '../types/workflow';
import { exportWorkflow, importWorkflow } from '../utils/workflowIO';
import './WorkflowToolbar.css';

interface WorkflowToolbarProps {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
  onImport: (nodes: Node<WorkflowNodeData>[], edges: Edge[]) => void;
  onClear: () => void;
}

export function WorkflowToolbar({ nodes, edges, onImport, onClear }: WorkflowToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleExport = () => {
    if (nodes.length === 0) {
      setError('Cannot export empty workflow');
      setTimeout(() => setError(null), 3000);
      return;
    }
    exportWorkflow(nodes, edges, 'hr-workflow');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    importWorkflow(
      file,
      (importedNodes, importedEdges) => {
        onImport(importedNodes, importedEdges);
        setError(null);
      },
      (errorMsg) => {
        setError(errorMsg);
        setTimeout(() => setError(null), 5000);
      }
    );

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClear = () => {
    if (nodes.length === 0) return;
    
    const confirmed = window.confirm(
      'Are you sure you want to clear the workflow? This cannot be undone.'
    );
    
    if (confirmed) {
      onClear();
    }
  };

  return (
    <div className="workflow-toolbar">
      <div className="toolbar-group">
        <button 
          className="toolbar-btn" 
          onClick={handleExport}
          disabled={nodes.length === 0}
          title="Export workflow as JSON"
        >
          <span className="btn-icon">💾</span>
          Export
        </button>
        <button 
          className="toolbar-btn" 
          onClick={handleImportClick}
          title="Import workflow from JSON"
        >
          <span className="btn-icon">📂</span>
          Import
        </button>
        <button 
          className="toolbar-btn danger" 
          onClick={handleClear}
          disabled={nodes.length === 0}
          title="Clear all nodes and edges"
        >
          <span className="btn-icon">🗑️</span>
          Clear
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      {error && (
        <div className="toolbar-error">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}
    </div>
  );
}

