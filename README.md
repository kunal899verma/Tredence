# HR Workflow Designer

A React-based visual workflow designer for creating and testing internal HR workflows such as onboarding, leave approval, and document verification.

## Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser to the URL shown (e.g., http://localhost:5173)
```

### Try Example Workflows

The `example-workflows/` folder contains sample workflows you can import:

- **employee-onboarding.json** - Complete onboarding workflow with tasks, approvals, and automated steps
- **leave-approval.json** - Leave request workflow with conditional branching

To try them:
1. Click "Import" button in the header
2. Select one of the JSON files from `example-workflows/`
3. The workflow will load onto the canvas
4. Click "🧪 Test Workflow" to simulate execution

### Build for Production

```bash
npm run build
```

## What's Included

### Folder Structure

```
src/
├── components/
│   ├── canvas/              # Canvas and sidebar components
│   │   ├── WorkflowCanvas.tsx
│   │   ├── NodeSidebar.tsx
│   │   ├── CanvasStyles.css
│   │   └── SidebarStyles.css
│   ├── nodes/              # Custom node components
│   │   ├── StartNode.tsx
│   │   ├── TaskNode.tsx
│   │   ├── ApprovalNode.tsx
│   │   ├── AutomatedStepNode.tsx
│   │   ├── EndNode.tsx
│   │   ├── NodeStyles.css
│   │   └── index.ts
│   ├── forms/              # Node configuration forms
│   │   ├── StartNodeForm.tsx
│   │   ├── TaskNodeForm.tsx
│   │   ├── ApprovalNodeForm.tsx
│   │   ├── AutomatedStepNodeForm.tsx
│   │   ├── EndNodeForm.tsx
│   │   ├── FormStyles.css
│   │   └── index.ts
│   ├── NodeFormPanel.tsx   # Side panel for node editing
│   ├── NodeFormPanel.css
│   ├── WorkflowSandbox.tsx # Testing/simulation panel
│   ├── WorkflowSandbox.css
│   ├── ValidationPanel.tsx # Real-time validation display
│   ├── ValidationPanel.css
│   ├── WorkflowToolbar.tsx # Export/Import/Clear toolbar
│   └── WorkflowToolbar.css
├── hooks/
│   └── useWorkflow.ts      # Custom hook for workflow state management
├── types/
│   └── workflow.ts         # TypeScript type definitions
├── api/
│   └── mockApi.ts          # Mock API implementation
├── utils/
│   ├── validation.ts       # Workflow validation utilities
│   └── workflowIO.ts       # Export/Import functionality
├── App.tsx                 # Main application component
├── App.css
└── main.tsx                # Application entry point
```

## Architecture & Important Decisions

### 1. State Management
- **React Flow Hooks**: Uses `useNodesState` and `useEdgesState` for canvas state management
- **Custom Hook**: `useWorkflow` encapsulates all workflow-specific logic (drag-drop, node selection, updates)
- **Centralized State**: All workflow state flows through the main App component

### 2. Component Architecture
- **Separation of Concerns**: 
  - Canvas logic (`WorkflowCanvas`) separated from node rendering (`nodes/`)
  - Form logic (`forms/`) separated from node components
  - API layer (`api/`) isolated from UI components
- **Reusable Components**: Each node type is a self-contained component
- **Type Safety**: Full TypeScript coverage with strict types for node data

### 3. Node Data Structure

All nodes follow a base structure with type-specific extensions:

```typescript
interface BaseNodeData {
  id: string;
  type: NodeType;  // 'start' | 'task' | 'approval' | 'automated' | 'end'
  title: string;
  metadata?: Record<string, string>;
}

// Type-specific extensions:
// - StartNodeData: extends BaseNodeData
// - TaskNodeData: adds description, assignee, dueDate, customFields
// - ApprovalNodeData: adds approverRole, autoApproveThreshold
// - AutomatedStepNodeData: adds actionId, actionParams
// - EndNodeData: adds endMessage, summaryFlag
```

### 4. Dynamic Form Handling
- **Controlled Components**: All form inputs use React controlled component pattern
- **Real-time Updates**: Form changes immediately update node data via `onChange` callbacks
- **Dynamic Fields**: Automated Step Node dynamically generates parameter inputs based on selected action
- **Validation**: Required fields enforced at form level

### 5. Mock API Layer

**Implementation**: Lightweight in-app mock using promises and `setTimeout` to simulate network delays.

**Endpoints**:

1. **GET /automations**
   - Returns list of available automated actions
   - Each action includes `id`, `label`, and `params` array
   - Used by Automated Step Node to populate action dropdown and generate parameter fields

2. **POST /simulate**
   - Accepts serialized workflow graph (nodes + edges)
   - Validates workflow structure
   - Simulates execution by traversing graph from Start node
   - Returns step-by-step execution log with status, messages, and timestamps

### 6. How Simulation Works

**Serialization Format**:
```json
{
  "nodes": [
    {
      "id": "node_1",
      "data": { "type": "start", "title": "Start", ... }
    }
  ],
  "edges": [
    {
      "id": "edge_1",
      "source": "node_1",
      "target": "node_2"
    }
  ]
}
```

**Simulation Logic**:
1. Validates workflow structure (Start node present, End node reachable, no isolated nodes)
2. Traverses graph starting from Start node(s)
3. For each node, generates execution step with:
   - Step number
   - Node ID and type
   - Status (completed/running/failed)
   - Message based on node type and configuration
   - Timestamp
4. Follows edges to next nodes in breadth-first manner
5. Returns complete execution log

**Validation Rules**:
- Must have exactly one Start node
- Must have at least one End node
- No isolated nodes (except Start/End)
- All edges must reference existing nodes

### 7. Workflow Validation

Validation occurs before simulation:
- **Structure Validation**: Checks for required nodes (Start, End)
- **Connection Validation**: Ensures all nodes are connected
- **Constraint Validation**: Enforces single Start node rule
- **Error Display**: Shows validation errors in Sandbox panel

## Usage Guide

### Creating a Workflow

1. **Add Nodes**: Drag node types from the left sidebar onto the canvas
2. **Connect Nodes**: Click and drag from a node's handle (bottom) to another node's handle (top) to create connections
3. **Configure Nodes**: Click on a node to open the configuration panel on the right
4. **Delete Nodes/Edges**: Select and press Delete key (or use React Flow controls)
5. **Validation**: Watch the real-time validation panel at bottom-left for errors/warnings
6. **Test Workflow**: Click the "🧪 Test Workflow" button in the bottom right to run a simulation
7. **Save/Load**: Use Export/Import buttons in the header to save and load workflows as JSON files

### Node Types & Configuration

#### Start Node
- **Required**: Title
- **Optional**: Metadata (key-value pairs)

#### Task Node
- **Required**: Title
- **Optional**: Description, Assignee, Due Date, Custom Fields (key-value)

#### Approval Node
- **Required**: Title
- **Optional**: Approver Role (dropdown: Manager, HRBP, Director, VP, CEO), Auto-Approve Threshold (0-100)

#### Automated Step Node
- **Required**: Title, Action (select from available automations)
- **Dynamic**: Action Parameters (generated based on selected action)

#### End Node
- **Optional**: End Message, Summary Flag (boolean)

### Available Automations

The mock API provides these automated actions:

- **Send Email** - Parameters: `to`, `subject`, `body`
- **Generate Document** - Parameters: `template`, `recipient`
- **Create Calendar Event** - Parameters: `title`, `date`, `attendees`
- **Update HR System** - Parameters: `employeeId`, `field`, `value`
- **Send Slack Notification** - Parameters: `channel`, `message`

## Technology Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Flow (@xyflow/react v12)** - Workflow canvas library
- **CSS** - Component styling (no CSS-in-JS)

## What Was Completed

✅ **All Core Requirements**:
- React Flow canvas with drag-and-drop nodes
- 5 custom node types with distinct visual styling
- Node configuration forms for all node types (dynamic and controlled)
- Dynamic parameter generation in Automated Step Node based on selected action
- Mock API layer with GET /automations and POST /simulate
- Workflow testing/sandbox panel with step-by-step execution log
- Comprehensive workflow validation (structure, connections, constraints)
- Auto-validation with real-time feedback
- Clean, modular architecture with separation of concerns
- TypeScript type safety throughout
- Comprehensive README documentation

✅ **Additional Features**:
- Real-time form updates
- Visual node selection feedback
- Real-time validation panel showing errors and warnings
- Auto-validation of workflow structure:
  - Single Start node enforcement
  - Start node must have outgoing edges
  - End nodes must be reachable from Start
  - Detection of isolated nodes
  - Cycle detection
- Export/Import workflow as JSON
- Clear workflow functionality
- Delete nodes/edges with keyboard (Delete key)
- Mini-map and zoom controls (React Flow built-in)
- Background grid pattern
- Error handling and validation messages throughout

## Known Limitations & Next Steps

### What's Omitted (Due to Time Constraints)

1. **Node Templates**: No pre-configured workflow templates
2. **Undo/Redo**: No history management for workflow edits
3. **Visual Validation Errors on Nodes**: Errors shown in validation panel but not highlighted on individual nodes
4. **Auto-layout**: Manual node positioning only
5. **Node Version History**: No change tracking
6. **Real Backend**: Mock API only, no database persistence
7. **User Authentication**: Single-user prototype
8. **Mobile Responsiveness**: Desktop-only design
9. **Local Storage**: Workflows not auto-saved to browser storage

### What I Would Add With More Time

1. **Node Templates Library**
   - Pre-built templates for common HR workflows (onboarding, leave approval, etc.)
   - One-click template insertion

2. **Undo/Redo Support**
   - History stack for node/edge operations
   - Keyboard shortcuts (Ctrl+Z, Ctrl+Y)

3. **Enhanced Validation**
   - Visual error indicators on nodes
   - Real-time validation feedback
   - Warning messages for potential issues

4. **Auto-layout Algorithm**
   - Automatic node positioning based on graph structure
   - Hierarchical or force-directed layouts

5. **Workflow Library**
   - Save workflows to local storage
   - Browse and reuse saved workflows
   - Share workflows via JSON export

6. **Real Backend Integration**
   - Replace mock API with actual REST endpoints
   - Database persistence for workflows
   - User authentication and permissions

7. **Advanced Features**
   - Conditional branching in Approval nodes
   - Parallel execution paths
   - Workflow versioning
   - Execution history and analytics

## Design Trade-offs

1. **Mock API vs Real Backend**: Chose lightweight mocks for speed and simplicity. Real implementation would use MSW or json-server for more realistic API simulation.

2. **CSS vs CSS-in-JS**: Used plain CSS for simplicity and performance. Tailwind or styled-components could improve maintainability but add complexity.

3. **State Management**: Used React Flow's built-in hooks instead of Redux/Zustand to keep it simple and leverage library features.

4. **Type Safety**: Full TypeScript despite some type assertions needed for React Flow's union types. Trade-off for better developer experience.

5. **Form Handling**: Controlled components instead of react-hook-form for simplicity and direct state control.

## Assumptions

1. **No Backend Required**: All functionality works with mock APIs
2. **No Persistence**: Workflows are not saved between sessions
3. **Single User**: No authentication or user management
4. **Browser Only**: Desktop-focused, no mobile responsiveness
5. **Modern Browsers**: ES6+ features assumed available
6. **Time-boxed**: Focus on core functionality over polish

## Development Notes

- React Flow v12 (@xyflow/react) - latest stable version
- Node IDs generated using counter + timestamp for uniqueness
- Mock API uses 300-500ms delays to simulate network latency
- All forms use controlled component pattern with React hooks
- TypeScript strict mode enabled
- CSS organized by component for maintainability

## License

This is a prototype project for demonstration purposes.
