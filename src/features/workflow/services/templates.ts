import type {
  ApprovalNodeData,
  AutomatedStepNodeData,
  EndNodeData,
  StartNodeData,
  TaskNodeData,
  WorkflowEdge,
  WorkflowNode,
  WorkflowNodeData,
  WorkflowTemplate,
} from '../types/workflow'
import { cloneNodeData } from '../utils/nodeFactory'

const node = (
  id: string,
  type: WorkflowNode['type'],
  position: WorkflowNode['position'],
  data: WorkflowNodeData,
): WorkflowNode => ({
  id,
  type,
  position,
  data,
})

const edge = (id: string, source: string, target: string): WorkflowEdge => ({
  id,
  source,
  target,
})

const startData = (title: string): StartNodeData => ({
  kind: 'start',
  title,
  metadata: [],
})

const taskData = (title: string, assignee: string, dueDate: string): TaskNodeData => ({
  kind: 'task',
  title,
  description: '',
  assignee,
  dueDate,
  customFields: [],
})

const approvalData = (title: string, approverRole: ApprovalNodeData['approverRole']): ApprovalNodeData => ({
  kind: 'approval',
  title,
  approverRole,
  autoApproveThreshold: 0,
})

const automatedData = (
  title: string,
  actionId: string,
  actionParams: Record<string, string>,
): AutomatedStepNodeData => ({
  kind: 'automated',
  title,
  actionId,
  actionParams,
})

const endData = (endMessage: string): EndNodeData => ({
  kind: 'end',
  endMessage,
  summaryFlag: true,
})

export const workflowTemplates: WorkflowTemplate[] = [
  {
    id: 'onboarding',
    label: 'Employee Onboarding',
    description: 'New hire setup with HR review, approvals, and automations.',
    nodes: [
      node('on-start', 'start', { x: 40, y: 220 }, startData('New Hire Request')),
      node('on-task-1', 'task', { x: 280, y: 220 }, taskData('Collect Documents', 'HR Executive', '2026-05-01')),
      node('on-approval', 'approval', { x: 520, y: 220 }, approvalData('HRBP Approval', 'HRBP')),
      node(
        'on-auto-1',
        'automated',
        { x: 760, y: 170 },
        automatedData('Generate Offer Document', 'generate_doc', {
          template: 'offer_letter_v1',
          recipient: 'new.hire@company.com',
          format: 'pdf',
        }),
      ),
      node(
        'on-auto-2',
        'automated',
        { x: 760, y: 270 },
        automatedData('Send Welcome Email', 'send_email', {
          to: 'new.hire@company.com',
          subject: 'Welcome to the team',
          body: 'Your onboarding plan is ready.',
        }),
      ),
      node('on-end', 'end', { x: 1020, y: 220 }, endData('Onboarding workflow completed.')),
    ],
    edges: [
      edge('on-e1', 'on-start', 'on-task-1'),
      edge('on-e2', 'on-task-1', 'on-approval'),
      edge('on-e3', 'on-approval', 'on-auto-1'),
      edge('on-e4', 'on-auto-1', 'on-auto-2'),
      edge('on-e5', 'on-auto-2', 'on-end'),
    ],
  },
  {
    id: 'offboarding',
    label: 'Employee Offboarding',
    description: 'Secure exit process with interview, access revoke, and closure.',
    nodes: [
      node('off-start', 'start', { x: 40, y: 220 }, startData('Resignation Submitted')),
      node('off-task', 'task', { x: 280, y: 220 }, taskData('Exit Interview', 'HR Associate', '2026-05-10')),
      node('off-approval', 'approval', { x: 520, y: 220 }, approvalData('Retain or Release Decision', 'Manager')),
      node(
        'off-auto',
        'automated',
        { x: 760, y: 220 },
        automatedData('Revoke System Access', 'deactivate_accounts', {
          userId: 'EMP-2231',
          systems: 'email,crm,slack,vpn',
        }),
      ),
      node('off-end', 'end', { x: 1000, y: 220 }, endData('Offboarding workflow completed.')),
    ],
    edges: [
      edge('off-e1', 'off-start', 'off-task'),
      edge('off-e2', 'off-task', 'off-approval'),
      edge('off-e3', 'off-approval', 'off-auto'),
      edge('off-e4', 'off-auto', 'off-end'),
    ],
  },
  {
    id: 'leave-request',
    label: 'Leave Request',
    description: 'Employee leave request with manager approval and notifications.',
    nodes: [
      node('lv-start', 'start', { x: 40, y: 220 }, startData('Leave Request Submitted')),
      node('lv-approval', 'approval', { x: 300, y: 220 }, approvalData('Manager Approval', 'Manager')),
      node(
        'lv-auto',
        'automated',
        { x: 560, y: 220 },
        automatedData('Update HRIS Leave Balance', 'update_hris', {
          employeeId: 'EMP-551',
          field: 'leave_balance',
          value: '-2',
        }),
      ),
      node('lv-end', 'end', { x: 820, y: 220 }, endData('Leave request completed.')),
    ],
    edges: [
      edge('lv-e1', 'lv-start', 'lv-approval'),
      edge('lv-e2', 'lv-approval', 'lv-auto'),
      edge('lv-e3', 'lv-auto', 'lv-end'),
    ],
  },
  {
    id: 'document-verification',
    label: 'Document Verification',
    description: 'Collect and verify compliance documents before onboarding.',
    nodes: [
      node('doc-start', 'start', { x: 40, y: 220 }, startData('Verification Triggered')),
      node(
        'doc-task',
        'task',
        { x: 280, y: 220 },
        taskData('Collect ID Documents', 'Recruiter', '2026-05-05'),
      ),
      node(
        'doc-auto',
        'automated',
        { x: 520, y: 220 },
        automatedData('Generate Verification Report', 'generate_doc', {
          template: 'background_check_summary',
          recipient: 'compliance@company.com',
          format: 'pdf',
        }),
      ),
      node('doc-end', 'end', { x: 760, y: 220 }, endData('Verification completed.')),
    ],
    edges: [
      edge('doc-e1', 'doc-start', 'doc-task'),
      edge('doc-e2', 'doc-task', 'doc-auto'),
      edge('doc-e3', 'doc-auto', 'doc-end'),
    ],
  },
]

export const getTemplateById = (templateId: string): WorkflowTemplate | undefined =>
  workflowTemplates.find((template) => template.id === templateId)

export const cloneTemplate = (template: WorkflowTemplate): WorkflowTemplate => ({
  ...template,
  nodes: template.nodes.map((nodeItem) => ({
    ...nodeItem,
    position: { ...nodeItem.position },
    data: cloneNodeData(nodeItem.data),
  })),
  edges: template.edges.map((edgeItem) => ({
    ...edgeItem,
  })),
})
