import type { Automation, SimulationResult, SimulationStep, WorkflowNodeData } from '../types/workflow';

// Mock automations data
const MOCK_AUTOMATIONS: Automation[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'create_calendar_event', label: 'Create Calendar Event', params: ['title', 'date', 'attendees'] },
  { id: 'update_hr_system', label: 'Update HR System', params: ['employeeId', 'field', 'value'] },
  { id: 'send_slack_notification', label: 'Send Slack Notification', params: ['channel', 'message'] },
];

// Mock API client
export const mockApi = {
  async getAutomations(): Promise<Automation[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return Promise.resolve(MOCK_AUTOMATIONS);
  },

  async simulateWorkflow(workflow: {
    nodes: Array<{ id: string; data: WorkflowNodeData }>;
    edges: Array<{ id: string; source: string; target: string }>;
  }): Promise<SimulationResult> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const steps: SimulationStep[] = [];
    const errors: string[] = [];
    let stepNumber = 1;

    // Validate workflow structure
    const startNodes = workflow.nodes.filter(n => n.data.type === 'start');
    if (startNodes.length === 0) {
      errors.push('Workflow must have at least one Start node');
    }
    if (startNodes.length > 1) {
      errors.push('Workflow can only have one Start node');
    }

    const endNodes = workflow.nodes.filter(n => n.data.type === 'end');
    if (endNodes.length === 0) {
      errors.push('Workflow must have at least one End node');
    }

    // Check for cycles (simple check - if there are edges, check connectivity)
    const nodeIds = new Set(workflow.nodes.map(n => n.id));
    for (const edge of workflow.edges) {
      if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
        errors.push(`Edge references non-existent node: ${edge.source} -> ${edge.target}`);
      }
    }

    if (errors.length > 0) {
      return {
        workflowId: 'mock-workflow-id',
        status: 'failed',
        steps: [],
        errors,
      };
    }

    // Simulate execution
    const visited = new Set<string>();
    const queue: Array<{ nodeId: string; data: WorkflowNodeData }> = [];

    // Start with start nodes
    startNodes.forEach(node => {
      queue.push({ nodeId: node.id, data: node.data });
    });

    while (queue.length > 0 && stepNumber <= 20) {
      const current = queue.shift()!;
      if (visited.has(current.nodeId)) continue;
      visited.add(current.nodeId);

      // Simulate step execution
      let status: SimulationStep['status'] = 'completed';
      let message = '';

      switch (current.data.type) {
        case 'start':
          message = `Workflow started: ${current.data.title}`;
          break;
        case 'task':
          message = `Task "${current.data.title}" assigned to ${current.data.assignee || 'Unassigned'}`;
          break;
        case 'approval':
          message = `Approval "${current.data.title}" - Awaiting ${current.data.approverRole || 'Manager'}`;
          break;
        case 'automated':
          message = `Executed automation: ${current.data.actionId || 'Unknown action'}`;
          break;
        case 'end':
          message = current.data.endMessage || 'Workflow completed';
          break;
      }

      steps.push({
        step: stepNumber++,
        nodeId: current.nodeId,
        nodeType: current.data.type,
        status,
        message,
        timestamp: new Date().toISOString(),
      });

      // Find next nodes
      const nextEdges = workflow.edges.filter(e => e.source === current.nodeId);
      for (const edge of nextEdges) {
        const nextNode = workflow.nodes.find(n => n.id === edge.target);
        if (nextNode && !visited.has(nextNode.id)) {
          queue.push({ nodeId: nextNode.id, data: nextNode.data });
        }
      }
    }

    const status: SimulationResult['status'] = 
      errors.length > 0 ? 'failed' : 
      visited.size === workflow.nodes.length ? 'success' : 'partial';

    return {
      workflowId: 'mock-workflow-id',
      status,
      steps,
      errors: errors.length > 0 ? errors : undefined,
    };
  },
};

