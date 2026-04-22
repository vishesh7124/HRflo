import type { Connection } from '@xyflow/react'
import type {
  SerializedWorkflow,
  WorkflowEdge,
  WorkflowNode,
  WorkflowNodeData,
} from '../types/workflow'

const incomingCount = (nodeId: string, edges: WorkflowEdge[]): number =>
  edges.filter((edge) => edge.target === nodeId).length

const outgoingCount = (nodeId: string, edges: WorkflowEdge[]): number =>
  edges.filter((edge) => edge.source === nodeId).length

const buildAdjacency = (
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): Map<string, string[]> => {
  const adjacency = new Map<string, string[]>()

  for (const node of nodes) {
    adjacency.set(node.id, [])
  }

  for (const edge of edges) {
    const targets = adjacency.get(edge.source)
    if (targets) {
      targets.push(edge.target)
    }
  }

  return adjacency
}

const hasCycleInAdjacency = (
  nodeIds: string[],
  adjacency: Map<string, string[]>,
): boolean => {
  const visited = new Set<string>()
  const inStack = new Set<string>()

  const dfs = (nodeId: string): boolean => {
    visited.add(nodeId)
    inStack.add(nodeId)

    const neighbors = adjacency.get(nodeId) ?? []
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) {
          return true
        }
      } else if (inStack.has(neighbor)) {
        return true
      }
    }

    inStack.delete(nodeId)
    return false
  }

  for (const nodeId of nodeIds) {
    if (!visited.has(nodeId) && dfs(nodeId)) {
      return true
    }
  }

  return false
}

export const hasCycle = (nodes: WorkflowNode[], edges: WorkflowEdge[]): boolean => {
  const adjacency = buildAdjacency(nodes, edges)
  const nodeIds = nodes.map((node) => node.id)
  return hasCycleInAdjacency(nodeIds, adjacency)
}

export const isConnectionAllowed = (
  connection: Connection,
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): boolean => {
  if (!connection.source || !connection.target) {
    return false
  }

  if (connection.source === connection.target) {
    return false
  }

  const sourceNode = nodes.find((node) => node.id === connection.source)
  const targetNode = nodes.find((node) => node.id === connection.target)

  if (!sourceNode || !targetNode) {
    return false
  }

  if (sourceNode.type === 'end') {
    return false
  }

  if (targetNode.type === 'start') {
    return false
  }

  const duplicateEdge = edges.some(
    (edge) => edge.source === connection.source && edge.target === connection.target,
  )

  if (duplicateEdge) {
    return false
  }

  const candidateEdge: WorkflowEdge = {
    id: 'candidate',
    source: connection.source,
    target: connection.target,
  }

  return !hasCycle(nodes, [...edges, candidateEdge])
}

const validateNodeData = (data: WorkflowNodeData): string[] => {
  switch (data.kind) {
    case 'start':
      return data.title.trim() ? [] : ['Start node title is required.']
    case 'task':
      return data.title.trim() ? [] : ['Task title is required.']
    case 'approval': {
      const errors: string[] = []
      if (!data.title.trim()) {
        errors.push('Approval node title is required.')
      }
      if (!data.approverRole) {
        errors.push('Approver role is required.')
      }
      return errors
    }
    case 'automated': {
      const errors: string[] = []
      if (!data.title.trim()) {
        errors.push('Automated step title is required.')
      }
      if (!data.actionId.trim()) {
        errors.push('Automated step action is required.')
      }

      const missingParam = Object.entries(data.actionParams).find(
        ([, value]) => !value.trim(),
      )
      if (missingParam) {
        errors.push(`Automated step parameter "${missingParam[0]}" is required.`)
      }

      return errors
    }
    case 'end':
      return data.endMessage.trim() ? [] : ['End node message is required.']
    default:
      return []
  }
}

export const getNodeLabel = (data: WorkflowNodeData): string => {
  switch (data.kind) {
    case 'start':
      return `Start: ${data.title}`
    case 'task':
      return `Task: ${data.title}`
    case 'approval':
      return `Approval: ${data.title}`
    case 'automated':
      return `Automated: ${data.title}`
    case 'end':
      return `End: ${data.endMessage}`
    default:
      return 'Workflow Step'
  }
}

export const validateWorkflow = (
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): string[] => {
  const errors: string[] = []

  if (nodes.length === 0) {
    errors.push('Add at least one node to build a workflow.')
    return errors
  }

  const startNodes = nodes.filter((node) => node.type === 'start')
  const endNodes = nodes.filter((node) => node.type === 'end')

  if (startNodes.length !== 1) {
    errors.push('Workflow must contain exactly one Start node.')
  }

  if (endNodes.length < 1) {
    errors.push('Workflow must contain at least one End node.')
  }

  if (hasCycle(nodes, edges)) {
    errors.push('Workflow cannot contain cycles.')
  }

  for (const node of nodes) {
    const incoming = incomingCount(node.id, edges)
    const outgoing = outgoingCount(node.id, edges)

    if (node.type === 'start' && incoming > 0) {
      errors.push('Start node cannot have incoming edges.')
    }

    if (node.type === 'end' && outgoing > 0) {
      errors.push('End node cannot have outgoing edges.')
    }

    if (node.type !== 'start' && incoming === 0) {
      errors.push(`Node "${node.id}" is missing an incoming connection.`)
    }

    if (node.type !== 'end' && outgoing === 0) {
      errors.push(`Node "${node.id}" is missing an outgoing connection.`)
    }

    if (incoming === 0 && outgoing === 0 && nodes.length > 1) {
      errors.push(`Node "${node.id}" is isolated from the workflow graph.`)
    }

    const nodeDataErrors = validateNodeData(node.data)
    for (const nodeDataError of nodeDataErrors) {
      errors.push(`${node.id}: ${nodeDataError}`)
    }
  }

  if (startNodes.length === 1) {
    const startNode = startNodes[0]
    const adjacency = buildAdjacency(nodes, edges)
    const visited = new Set<string>()
    const queue: string[] = [startNode.id]

    while (queue.length > 0) {
      const current = queue.shift()
      if (!current || visited.has(current)) {
        continue
      }

      visited.add(current)

      const neighbors = adjacency.get(current) ?? []
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          queue.push(neighbor)
        }
      }
    }

    const unreachableNodes = nodes.filter((node) => !visited.has(node.id))
    for (const unreachableNode of unreachableNodes) {
      errors.push(`Node "${unreachableNode.id}" is unreachable from Start.`)
    }
  }

  return [...new Set(errors)]
}

export const serializeWorkflow = (
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): SerializedWorkflow => ({
  nodes: nodes.map((node) => ({
    id: node.id,
    kind: node.type,
    data: node.data,
  })),
  edges: edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
  })),
})

export const getTopologicalOrder = (
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): string[] => {
  const nodeIds = nodes.map((node) => node.id)
  const adjacency = buildAdjacency(nodes, edges)
  const indegree = new Map<string, number>()

  for (const nodeId of nodeIds) {
    indegree.set(nodeId, 0)
  }

  for (const edge of edges) {
    const current = indegree.get(edge.target)
    if (typeof current === 'number') {
      indegree.set(edge.target, current + 1)
    }
  }

  const queue = nodeIds.filter((nodeId) => indegree.get(nodeId) === 0)
  const order: string[] = []

  while (queue.length > 0) {
    const current = queue.shift()
    if (!current) {
      break
    }

    order.push(current)
    const neighbors = adjacency.get(current) ?? []

    for (const neighbor of neighbors) {
      const next = indegree.get(neighbor)
      if (typeof next !== 'number') {
        continue
      }

      indegree.set(neighbor, next - 1)
      if (next - 1 === 0) {
        queue.push(neighbor)
      }
    }
  }

  return order.length === nodeIds.length ? order : []
}
