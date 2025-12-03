import type { Node, Edge } from '@xyflow/react';
import type { WorkflowNodeData } from '../types/workflow';

export interface ValidationError {
  type: 'error' | 'warning';
  message: string;
  nodeId?: string;
}

export function validateWorkflow(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[]
): ValidationError[] {
  const errors: ValidationError[] = [];

  // Check for empty workflow
  if (nodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow is empty' });
    return errors;
  }

  // Check for Start nodes
  const startNodes = nodes.filter(n => n.data.type === 'start');
  if (startNodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow must have at least one Start node' });
  }
  if (startNodes.length > 1) {
    errors.push({ type: 'error', message: 'Workflow can only have one Start node' });
  }

  // Check for End nodes
  const endNodes = nodes.filter(n => n.data.type === 'end');
  if (endNodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow must have at least one End node' });
  }

  // Check that Start nodes have outgoing edges
  startNodes.forEach(startNode => {
    const hasOutgoing = edges.some(e => e.source === startNode.id);
    if (!hasOutgoing) {
      errors.push({
        type: 'error',
        message: `Start node "${startNode.data.title}" must have at least one outgoing connection`,
        nodeId: startNode.id,
      });
    }
  });

  // Check for isolated nodes (nodes without any connections)
  const connectedNodeIds = new Set<string>();
  edges.forEach(edge => {
    connectedNodeIds.add(edge.source);
    connectedNodeIds.add(edge.target);
  });

  const isolatedNodes = nodes.filter(
    n => n.data.type !== 'start' && n.data.type !== 'end' && !connectedNodeIds.has(n.id)
  );
  isolatedNodes.forEach(node => {
    errors.push({
      type: 'error',
      message: `Node "${node.data.title}" is isolated without connections`,
      nodeId: node.id,
    });
  });

  // Check if End nodes are reachable from Start
  if (startNodes.length === 1 && endNodes.length > 0) {
    const reachableNodeIds = getReachableNodes(startNodes[0].id, edges);
    const unreachableEndNodes = endNodes.filter(
      endNode => !reachableNodeIds.has(endNode.id)
    );
    unreachableEndNodes.forEach(node => {
      errors.push({
        type: 'error',
        message: `End node "${node.data.title}" is not reachable from Start`,
        nodeId: node.id,
      });
    });
  }

  // Check for cycles (simple detection)
  const hasCycle = detectCycle(nodes, edges);
  if (hasCycle) {
    errors.push({
      type: 'warning',
      message: 'Workflow contains a cycle (infinite loop)',
    });
  }

  return errors;
}

function getReachableNodes(startNodeId: string, edges: Edge[]): Set<string> {
  const reachable = new Set<string>();
  const queue = [startNodeId];
  reachable.add(startNodeId);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const outgoingEdges = edges.filter(e => e.source === current);
    
    outgoingEdges.forEach(edge => {
      if (!reachable.has(edge.target)) {
        reachable.add(edge.target);
        queue.push(edge.target);
      }
    });
  }

  return reachable;
}

function detectCycle(nodes: Node<WorkflowNodeData>[], edges: Edge[]): boolean {
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  const hasCycleUtil = (nodeId: string): boolean => {
    visited.add(nodeId);
    recursionStack.add(nodeId);

    const outgoingEdges = edges.filter(e => e.source === nodeId);
    for (const edge of outgoingEdges) {
      if (!visited.has(edge.target)) {
        if (hasCycleUtil(edge.target)) {
          return true;
        }
      } else if (recursionStack.has(edge.target)) {
        return true;
      }
    }

    recursionStack.delete(nodeId);
    return false;
  };

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      if (hasCycleUtil(node.id)) {
        return true;
      }
    }
  }

  return false;
}

