import type { Node, Edge } from '@xyflow/react';
import type { WorkflowNodeData } from '../types/workflow';

export interface WorkflowExport {
  version: string;
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
  metadata: {
    exportedAt: string;
    name?: string;
  };
}

export function exportWorkflow(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
  name?: string
): void {
  const exportData: WorkflowExport = {
    version: '1.0',
    nodes,
    edges,
    metadata: {
      exportedAt: new Date().toISOString(),
      name,
    },
  };

  const dataStr = JSON.stringify(exportData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `workflow-${name || 'export'}-${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function importWorkflow(
  file: File,
  callback: (nodes: Node<WorkflowNodeData>[], edges: Edge[]) => void,
  onError: (error: string) => void
): void {
  const reader = new FileReader();
  
  reader.onload = (e) => {
    try {
      const content = e.target?.result as string;
      const data = JSON.parse(content) as WorkflowExport;
      
      if (!data.version || !data.nodes || !data.edges) {
        throw new Error('Invalid workflow file format');
      }
      
      callback(data.nodes, data.edges);
    } catch (error) {
      onError(
        error instanceof Error ? error.message : 'Failed to parse workflow file'
      );
    }
  };
  
  reader.onerror = () => {
    onError('Failed to read workflow file');
  };
  
  reader.readAsText(file);
}

