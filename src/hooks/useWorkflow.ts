import { useState, useCallback, useRef } from 'react';
import { useNodesState, useEdgesState, addEdge, type Node, type Edge, type Connection } from '@xyflow/react';
import type { WorkflowNodeData, NodeType } from '../types/workflow';

let nodeIdCounter = 0;

function generateNodeId(): string {
  return `node_${++nodeIdCounter}_${Date.now()}`;
}

function createInitialNodeData(type: NodeType): WorkflowNodeData {
  const base = {
    id: '',
    type,
    title: '',
  };

  switch (type) {
    case 'start':
      return { ...base, type: 'start', title: 'Start' };
    case 'task':
      return { ...base, type: 'task', title: 'Task' };
    case 'approval':
      return { ...base, type: 'approval', title: 'Approval' };
    case 'automated':
      return { ...base, type: 'automated', title: 'Automated Step' };
    case 'end':
      return { ...base, type: 'end', title: 'End' };
  }
}

export function useWorkflow() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<WorkflowNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<{ screenToFlowPosition: (position: { x: number; y: number }) => { x: number; y: number } } | null>(null);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge(params, eds));
    },
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type || !reactFlowInstance) {
        return;
      }

      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      if (!reactFlowBounds) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const nodeId = generateNodeId();
      const nodeData = createInitialNodeData(type);
      nodeData.id = nodeId;

      const newNode: Node<WorkflowNodeData> = {
        id: nodeId,
        type,
        position,
        data: nodeData,
      };

      setNodes((nds: Node<WorkflowNodeData>[]) => [...nds, newNode]);
    },
    [reactFlowInstance, setNodes]
  );

  const onNodeClick = useCallback((node: Node<WorkflowNodeData>) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  const updateNodeData = useCallback(
    (nodeId: string, data: WorkflowNodeData) => {
      setNodes((nds: Node<WorkflowNodeData>[]) =>
        nds.map((node) => (node.id === nodeId ? { ...node, data } : node))
      );
    },
    [setNodes]
  );

  const deleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds: Node<WorkflowNodeData>[]) => nds.filter((node) => node.id !== nodeId));
      setEdges((eds) => (eds as Edge[]).filter((edge) => edge.source !== nodeId && edge.target !== nodeId) as typeof eds);
      if (selectedNodeId === nodeId) {
        setSelectedNodeId(null);
      }
    },
    [setNodes, setEdges, selectedNodeId]
  );

  const importWorkflow = useCallback(
    (importedNodes: Node<WorkflowNodeData>[], importedEdges: Edge[]) => {
      setNodes(importedNodes);
      setEdges(importedEdges);
      setSelectedNodeId(null);
    },
    [setNodes, setEdges]
  );

  const clearWorkflow = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
  }, [setNodes, setEdges]);

  const selectedNode = (nodes.find((n) => n.id === selectedNodeId) || null) as Node<WorkflowNodeData> | null;

  return {
    nodes,
    edges,
    selectedNode,
    selectedNodeId,
    reactFlowWrapper,
    reactFlowInstance,
    setReactFlowInstance,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onDragOver,
    onDrop,
    onNodeClick,
    onPaneClick,
    updateNodeData,
    deleteNode,
    setSelectedNodeId,
    importWorkflow,
    clearWorkflow,
  };
}

