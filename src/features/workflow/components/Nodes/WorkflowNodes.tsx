/* eslint-disable react-refresh/only-export-components */

import { memo } from 'react'
import { Handle, Position, type NodeProps, type NodeTypes } from '@xyflow/react'
import type {
  ApprovalNodeData,
  AutomatedStepNodeData,
  EndNodeData,
  StartNodeData,
  TaskNodeData,
} from '../../types/workflow'

interface NodeShellProps {
  title: string
  subtitle: string
  borderClass: string
  showTarget: boolean
  showSource: boolean
}

const NodeShell = ({
  title,
  subtitle,
  borderClass,
  showTarget,
  showSource,
}: NodeShellProps) => (
  <div
    className={`min-w-[170px] max-w-[220px] rounded-xl border bg-white px-3 py-2 shadow-md ${borderClass}`}
  >
    {showTarget ? <Handle type="target" position={Position.Left} /> : null}
    <p className="m-0 text-xs font-bold text-slate-900">{title}</p>
    <p className="mt-1 text-[11px] leading-snug text-slate-600">{subtitle}</p>
    {showSource ? <Handle type="source" position={Position.Right} /> : null}
  </div>
)

const StartNode = memo((props: NodeProps) => {
  const data = props.data as StartNodeData
  const metadataCount = data.metadata.filter((pair) => pair.key || pair.value).length

  return (
    <NodeShell
      title={data.title || 'Start'}
      subtitle={
        metadataCount > 0
          ? `${metadataCount} metadata value${metadataCount > 1 ? 's' : ''}`
          : 'Workflow entry point'
      }
      borderClass="border-emerald-500"
      showTarget={false}
      showSource
    />
  )
})

const TaskNode = memo((props: NodeProps) => {
  const data = props.data as TaskNodeData
  const details = [data.assignee, data.dueDate].filter(Boolean).join(' • ')

  return (
    <NodeShell
      title={data.title || 'Task'}
      subtitle={details || 'Human task step'}
      borderClass="border-blue-500"
      showTarget
      showSource
    />
  )
})

const ApprovalNode = memo((props: NodeProps) => {
  const data = props.data as ApprovalNodeData

  return (
    <NodeShell
      title={data.title || 'Approval'}
      subtitle={`${data.approverRole} review`}
      borderClass="border-amber-500"
      showTarget
      showSource
    />
  )
})

const AutomatedNode = memo((props: NodeProps) => {
  const data = props.data as AutomatedStepNodeData

  return (
    <NodeShell
      title={data.title || 'Automated Step'}
      subtitle={data.actionId || 'No action selected'}
      borderClass="border-violet-500"
      showTarget
      showSource
    />
  )
})

const EndNode = memo((props: NodeProps) => {
  const data = props.data as EndNodeData

  return (
    <NodeShell
      title="Workflow End"
      subtitle={data.endMessage || 'Completion point'}
      borderClass="border-rose-500"
      showTarget
      showSource={false}
    />
  )
})

export const workflowNodeTypes: NodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
}
