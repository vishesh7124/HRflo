import type { Edge, Node, XYPosition } from '@xyflow/react'

export type WorkflowNodeKind = 'start' | 'task' | 'approval' | 'automated' | 'end'

export interface KeyValuePair {
  id: string
  key: string
  value: string
}

export interface StartNodeData {
  [key: string]: unknown
  kind: 'start'
  title: string
  metadata: KeyValuePair[]
}

export interface TaskNodeData {
  [key: string]: unknown
  kind: 'task'
  title: string
  description: string
  assignee: string
  dueDate: string
  customFields: KeyValuePair[]
}

export type ApproverRole = 'Manager' | 'HRBP' | 'Director'

export interface ApprovalNodeData {
  [key: string]: unknown
  kind: 'approval'
  title: string
  approverRole: ApproverRole
  autoApproveThreshold: number
}

export interface AutomatedStepNodeData {
  [key: string]: unknown
  kind: 'automated'
  title: string
  actionId: string
  actionParams: Record<string, string>
}

export interface EndNodeData {
  [key: string]: unknown
  kind: 'end'
  endMessage: string
  summaryFlag: boolean
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedStepNodeData
  | EndNodeData

export type WorkflowNode = Node<WorkflowNodeData, WorkflowNodeKind>
export type WorkflowEdge = Edge

export interface AutomationAction {
  id: string
  label: string
  params: string[]
}

export interface SerializedWorkflowNode {
  id: string
  kind: WorkflowNodeKind
  data: WorkflowNodeData
}

export interface SerializedWorkflowEdge {
  id: string
  source: string
  target: string
}

export interface SerializedWorkflow {
  nodes: SerializedWorkflowNode[]
  edges: SerializedWorkflowEdge[]
}

export type SimulationStepStatus = 'completed' | 'approved' | 'failed'

export interface SimulationStep {
  nodeId: string
  label: string
  status: SimulationStepStatus
  ts: number
}

export interface SimulationResponse {
  valid: boolean
  errors: string[]
  steps: SimulationStep[]
}

export interface WorkflowTemplate {
  id: string
  label: string
  description: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

export interface AddNodeRequest {
  kind: WorkflowNodeKind
  position: XYPosition
}
