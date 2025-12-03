import { ReactFlowProvider, type Node } from '@xyflow/react';
import { WorkflowCanvas, NodeSidebar } from './components/canvas';
import { NodeFormPanel } from './components/NodeFormPanel';
import { WorkflowSandbox } from './components/WorkflowSandbox';
import { ValidationPanel } from './components/ValidationPanel';
import { WorkflowToolbar } from './components/WorkflowToolbar';
import { useWorkflow } from './hooks/useWorkflow';
import type { WorkflowNodeData } from './types/workflow';
import './App.css';

function App() {
  const {
    nodes,
    edges,
    selectedNode,
    reactFlowWrapper,
    setReactFlowInstance,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onDragOver,
    onDrop,
    onNodeClick,
    updateNodeData,
    setSelectedNodeId,
    importWorkflow,
    clearWorkflow,
  } = useWorkflow();

  return (
    <ReactFlowProvider>
      <div className="app">
        <div className="app-header">
          <div className="header-content">
            <div className="header-title">
              <h1>HR Workflow Designer</h1>
              <p>Design and test internal HR workflows</p>
            </div>
            <WorkflowToolbar
              nodes={nodes as unknown as Node<WorkflowNodeData>[]}
              edges={edges}
              onImport={importWorkflow}
              onClear={clearWorkflow}
            />
          </div>
        </div>
        <div className="app-content">
          <NodeSidebar />
          <div
            className="canvas-wrapper"
            ref={reactFlowWrapper}
            onDragOver={onDragOver}
            onDrop={onDrop}
          >
            <WorkflowCanvas
              nodes={nodes as unknown as Node<WorkflowNodeData>[]}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={onNodeClick}
              onInit={setReactFlowInstance}
            />
          </div>
          <NodeFormPanel
            selectedNode={selectedNode as unknown as Node<WorkflowNodeData> | null}
            onUpdateNode={updateNodeData}
            onClose={() => setSelectedNodeId(null)}
          />
        </div>
        <ValidationPanel nodes={nodes as unknown as Node<WorkflowNodeData>[]} edges={edges} />
        <WorkflowSandbox nodes={nodes as unknown as Node<WorkflowNodeData>[]} edges={edges} />
      </div>
    </ReactFlowProvider>
  );
}

export default App;
