import type {
  ApprovalNodeData,
  AutomatedStepNodeData,
  EndNodeData,
  KeyValuePair,
  StartNodeData,
  TaskNodeData,
  WorkflowNode,
  WorkflowNodeData,
  WorkflowNodeKind,
} from '../types/workflow'

const createId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export const createKeyValuePair = (): KeyValuePair => ({
  id: createId(),
  key: '',
  value: '',
})

const defaultNodeDataByKind = (kind: WorkflowNodeKind): WorkflowNodeData => {
  switch (kind) {
    case 'start': {
      const data: StartNodeData = {
        kind: 'start',
        title: 'Workflow Start',
        metadata: [],
      }
      return data
    }
    case 'task': {
      const data: TaskNodeData = {
        kind: 'task',
        title: 'New Task',
        description: '',
        assignee: '',
        dueDate: '',
        customFields: [],
      }
      return data
    }
    case 'approval': {
      const data: ApprovalNodeData = {
        kind: 'approval',
        title: 'Approval Step',
        approverRole: 'Manager',
        autoApproveThreshold: 0,
      }
      return data
    }
    case 'automated': {
      const data: AutomatedStepNodeData = {
        kind: 'automated',
        title: 'Automated Step',
        actionId: '',
        actionParams: {},
      }
      return data
    }
    case 'end': {
      const data: EndNodeData = {
        kind: 'end',
        endMessage: 'Workflow completed.',
        summaryFlag: true,
      }
      return data
    }
    default:
      return {
        kind: 'task',
        title: 'New Task',
        description: '',
        assignee: '',
        dueDate: '',
        customFields: [],
      }
  }
}

export const createWorkflowNode = (
  kind: WorkflowNodeKind,
  position: { x: number; y: number },
): WorkflowNode => ({
  id: createId(),
  type: kind,
  position,
  data: defaultNodeDataByKind(kind),
})

export const cloneNodeData = (data: WorkflowNodeData): WorkflowNodeData => {
  switch (data.kind) {
    case 'start':
      return {
        ...data,
        metadata: data.metadata.map((pair) => ({ ...pair })),
      }
    case 'task':
      return {
        ...data,
        customFields: data.customFields.map((pair) => ({ ...pair })),
      }
    case 'approval':
      return { ...data }
    case 'automated':
      return {
        ...data,
        actionParams: { ...data.actionParams },
      }
    case 'end':
      return { ...data }
    default:
      return data
  }
}
