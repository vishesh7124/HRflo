import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type Connection,
  type OnEdgesChange,
  type OnNodesChange,
} from '@xyflow/react'
import { useCallback, type DragEvent } from 'react'
import { workflowNodeTypes } from '../Nodes/WorkflowNodes'
import type { WorkflowEdge, WorkflowNode, WorkflowNodeKind } from '../../types/workflow'

interface WorkflowCanvasProps {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  onNodesChange: OnNodesChange<WorkflowNode>
  onEdgesChange: OnEdgesChange<WorkflowEdge>
  onConnect: (connection: Connection) => void
  onAddNode: (kind: WorkflowNodeKind, position: { x: number; y: number }) => void
  onNodeSelect: (nodeId: string | null) => void
}

export const WorkflowCanvas = ({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onAddNode,
  onNodeSelect,
}: WorkflowCanvasProps) => {
  const reactFlow = useReactFlow<WorkflowNode, WorkflowEdge>()

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()

      const kind = event.dataTransfer.getData(
        'application/workflow-node-kind',
      ) as WorkflowNodeKind

      if (!kind) {
        return
      }

      const position = reactFlow.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      onAddNode(kind, position)
    },
    [onAddNode, reactFlow],
  )

  return (
    <div
      className="h-[580px] overflow-hidden rounded-2xl border border-stone-300 bg-white shadow-sm max-xl:h-[500px]"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_event, node) => onNodeSelect(node.id)}
        onPaneClick={() => onNodeSelect(null)}
        nodeTypes={workflowNodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        defaultEdgeOptions={{
          type: 'smoothstep',
        }}
      >
        <Background gap={16} size={1} />
        <MiniMap pannable zoomable />
        <Controls />
      </ReactFlow>
    </div>
  )
}
