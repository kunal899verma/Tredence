import { useState } from 'react';
import type { Node, Edge } from '@xyflow/react';
import type { WorkflowNodeData, SimulationResult, SimulationStep } from '../types/workflow';
import { mockApi } from '../api/mockApi';
import { validateWorkflow } from '../utils/validation';
import './WorkflowSandbox.css';

interface WorkflowSandboxProps {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
}

export function WorkflowSandbox({ nodes, edges }: WorkflowSandboxProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const performValidation = (): string[] => {
    const validationErrors = validateWorkflow(nodes, edges);
    return validationErrors.map(err => err.message);
  };

  const handleRunSimulation = async () => {
    const validationErrors = performValidation();
    if (validationErrors.length > 0) {
      setResult({
        workflowId: 'validation-error',
        status: 'failed',
        steps: [],
        errors: validationErrors,
      });
      setIsOpen(true);
      return;
    }

    setIsRunning(true);
    setResult(null);

    try {
      const workflowData = {
        nodes: nodes.map(node => ({
          id: node.id,
          data: node.data,
        })),
        edges: edges.map(edge => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
        })),
      };

      const simulationResult = await mockApi.simulateWorkflow(workflowData);
      setResult(simulationResult);
      setIsOpen(true);
    } catch (error) {
      setResult({
        workflowId: 'error',
        status: 'failed',
        steps: [],
        errors: [`Simulation failed: ${error instanceof Error ? error.message : 'Unknown error'}`],
      });
      setIsOpen(true);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusColor = (status: SimulationStep['status']) => {
    switch (status) {
      case 'completed':
        return '#10b981';
      case 'running':
        return '#3b82f6';
      case 'failed':
        return '#ef4444';
      default:
        return '#64748b';
    }
  };

  const getStatusIcon = (status: SimulationStep['status']) => {
    switch (status) {
      case 'completed':
        return '✓';
      case 'running':
        return '⟳';
      case 'failed':
        return '✗';
      default:
        return '○';
    }
  };

  return (
    <>
      <button
        className="sandbox-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="Open Workflow Sandbox"
      >
        🧪 Test Workflow
      </button>

      {isOpen && (
        <div className="sandbox-overlay" onClick={() => setIsOpen(false)}>
          <div className="sandbox-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sandbox-header">
              <h2>Workflow Sandbox</h2>
              <button className="close-btn" onClick={() => setIsOpen(false)}>
                ×
              </button>
            </div>

            <div className="sandbox-content">
              <div className="sandbox-actions">
                <button
                  className="run-btn"
                  onClick={handleRunSimulation}
                  disabled={isRunning || nodes.length === 0}
                >
                  {isRunning ? 'Running...' : 'Run Simulation'}
                </button>
                <div className="workflow-stats">
                  <span>Nodes: {nodes.length}</span>
                  <span>Edges: {edges.length}</span>
                </div>
              </div>

              {result && (
                <div className="simulation-result">
                  <div className={`result-status status-${result.status}`}>
                    <strong>Status:</strong> {result.status.toUpperCase()}
                  </div>

                  {result.errors && result.errors.length > 0 && (
                    <div className="result-errors">
                      <strong>Errors:</strong>
                      <ul>
                        {result.errors.map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.steps.length > 0 && (
                    <div className="simulation-steps">
                      <strong>Execution Steps:</strong>
                      <div className="steps-list">
                        {result.steps.map((step) => (
                          <div key={step.step} className="step-item">
                            <div className="step-header">
                              <span
                                className="step-status"
                                style={{ color: getStatusColor(step.status) }}
                              >
                                {getStatusIcon(step.status)}
                              </span>
                              <span className="step-number">Step {step.step}</span>
                              <span className="step-type">{step.nodeType}</span>
                              <span className="step-time">
                                {new Date(step.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            <div className="step-message">{step.message}</div>
                            <div className="step-node-id">Node ID: {step.nodeId}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!result && !isRunning && (
                <div className="sandbox-placeholder">
                  <p>Click "Run Simulation" to test your workflow</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

