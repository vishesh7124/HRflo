import {
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type OnEdgesChange,
  type OnNodesChange,
} from '@xyflow/react'
import { useMemo, useState } from 'react'
import type {
  WorkflowEdge,
  WorkflowNode,
  WorkflowNodeData,
  WorkflowNodeKind,
  WorkflowTemplate,
} from '../types/workflow'
import { isConnectionAllowed, validateWorkflow } from '../utils/graph'
import { createWorkflowNode } from '../utils/nodeFactory'

const createEdgeId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

interface WorkflowGraphState {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  selectedNodeId: string | null
  selectedNode: WorkflowNode | null
  validationErrors: string[]
  onNodesChange: OnNodesChange<WorkflowNode>
  onEdgesChange: OnEdgesChange<WorkflowEdge>
  onConnect: (connection: Connection) => void
  addNode: (kind: WorkflowNodeKind, position: { x: number; y: number }) => void
  setSelectedNodeId: (nodeId: string | null) => void
  updateNodeData: (nodeId: string, data: WorkflowNodeData) => void
  deleteNode: (nodeId: string) => void
  clearGraph: () => void
  loadTemplate: (template: WorkflowTemplate) => void
}

export const useWorkflowGraph = (): WorkflowGraphState => {
  const [nodes, setNodes, onNodesChange] = useNodesState<WorkflowNode>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<WorkflowEdge>([])
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId],
  )

  const validationErrors = useMemo(
    () => validateWorkflow(nodes, edges),
    [nodes, edges],
  )

  const addNodeToCanvas = (
    kind: WorkflowNodeKind,
    position: { x: number; y: number },
  ): void => {
    setNodes((current) => [...current, createWorkflowNode(kind, position)])
  }

  const onConnect = (connection: Connection): void => {
    if (!isConnectionAllowed(connection, nodes, edges)) {
      return
    }

    setEdges((current) =>
      addEdge(
        {
          ...connection,
          id: createEdgeId(),
          type: 'smoothstep',
        },
        current,
      ),
    )
  }

  const updateNodeData = (nodeId: string, data: WorkflowNodeData): void => {
    setNodes((current) =>
      current.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data,
            }
          : node,
      ),
    )
  }

  const deleteNode = (nodeId: string): void => {
    setNodes((current) => current.filter((node) => node.id !== nodeId))
    setEdges((current) =>
      current.filter((edge) => edge.source !== nodeId && edge.target !== nodeId),
    )

    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null)
    }
  }

  const clearGraph = (): void => {
    setNodes([])
    setEdges([])
    setSelectedNodeId(null)
  }

  const loadTemplate = (template: WorkflowTemplate): void => {
    setNodes(template.nodes)
    setEdges(template.edges)
    setSelectedNodeId(null)
  }

  return {
    nodes,
    edges,
    selectedNodeId,
    selectedNode,
    validationErrors,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode: addNodeToCanvas,
    setSelectedNodeId,
    updateNodeData,
    deleteNode,
    clearGraph,
    loadTemplate,
  }
}
