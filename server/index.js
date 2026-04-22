import cors from 'cors'
import express from 'express'

const app = express()
const port = Number(process.env.PORT ?? 4000)

app.use(cors())
app.use(express.json())

const automations = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    params: ['template', 'recipient', 'format'],
  },
  {
    id: 'deactivate_accounts',
    label: 'Revoke System Access',
    params: ['userId', 'systems'],
  },
  {
    id: 'update_hris',
    label: 'Update HRIS Record',
    params: ['employeeId', 'field', 'value'],
  },
  { id: 'notify_slack', label: 'Send Slack Message', params: ['channel', 'message'] },
  {
    id: 'schedule_meeting',
    label: 'Schedule Meeting',
    params: ['attendees', 'topic', 'date'],
  },
]

const getNodeLabel = (node) => {
  if (!node || !node.data) {
    return `Node ${node?.id ?? 'unknown'}`
  }

  const { data } = node

  switch (node.kind) {
    case 'start':
      return `Start: ${data.title ?? 'Start'}`
    case 'task':
      return `Task: ${data.title ?? 'Task'}`
    case 'approval':
      return `Approval: ${data.title ?? 'Approval'}`
    case 'automated':
      return `Automated: ${data.title ?? 'Automated'}`
    case 'end':
      return `End: ${data.endMessage ?? 'End'}`
    default:
      return `Node ${node.id}`
  }
}

const unique = (items) => [...new Set(items)]

const hasCycle = (nodes, edges) => {
  const adjacency = new Map(nodes.map((node) => [node.id, []]))

  for (const edge of edges) {
    const list = adjacency.get(edge.source)
    if (list) {
      list.push(edge.target)
    }
  }

  const visited = new Set()
  const stack = new Set()

  const visit = (nodeId) => {
    visited.add(nodeId)
    stack.add(nodeId)

    for (const neighbor of adjacency.get(nodeId) ?? []) {
      if (!visited.has(neighbor)) {
        if (visit(neighbor)) {
          return true
        }
      } else if (stack.has(neighbor)) {
        return true
      }
    }

    stack.delete(nodeId)
    return false
  }

  for (const node of nodes) {
    if (!visited.has(node.id) && visit(node.id)) {
      return true
    }
  }

  return false
}

const topologicalSort = (nodes, edges) => {
  const adjacency = new Map(nodes.map((node) => [node.id, []]))
  const indegree = new Map(nodes.map((node) => [node.id, 0]))

  for (const edge of edges) {
    if (adjacency.has(edge.source) && indegree.has(edge.target)) {
      adjacency.get(edge.source).push(edge.target)
      indegree.set(edge.target, (indegree.get(edge.target) ?? 0) + 1)
    }
  }

  const queue = []
  for (const [id, degree] of indegree.entries()) {
    if (degree === 0) {
      queue.push(id)
    }
  }

  const order = []

  while (queue.length > 0) {
    const current = queue.shift()
    order.push(current)

    for (const neighbor of adjacency.get(current) ?? []) {
      const next = (indegree.get(neighbor) ?? 0) - 1
      indegree.set(neighbor, next)
      if (next === 0) {
        queue.push(neighbor)
      }
    }
  }

  return order.length === nodes.length ? order : []
}

const validateNodeData = (node) => {
  const data = node?.data ?? {}

  switch (node.kind) {
    case 'start':
      return data.title?.trim() ? [] : ['Start node title is required.']
    case 'task':
      return data.title?.trim() ? [] : ['Task title is required.']
    case 'approval': {
      const errors = []
      if (!data.title?.trim()) {
        errors.push('Approval node title is required.')
      }
      if (!data.approverRole) {
        errors.push('Approver role is required.')
      }
      return errors
    }
    case 'automated': {
      const errors = []
      if (!data.title?.trim()) {
        errors.push('Automated step title is required.')
      }
      if (!data.actionId?.trim()) {
        errors.push('Automated step action is required.')
      }

      for (const [paramKey, value] of Object.entries(data.actionParams ?? {})) {
        if (typeof value !== 'string' || !value.trim()) {
          errors.push(`Automated step parameter \"${paramKey}\" is required.`)
        }
      }

      return errors
    }
    case 'end':
      return data.endMessage?.trim() ? [] : ['End node message is required.']
    default:
      return []
  }
}

const validateWorkflow = (workflow) => {
  const nodes = Array.isArray(workflow?.nodes) ? workflow.nodes : []
  const edges = Array.isArray(workflow?.edges) ? workflow.edges : []

  const errors = []

  if (nodes.length === 0) {
    return ['Add at least one node to build a workflow.']
  }

  const startNodes = nodes.filter((node) => node.kind === 'start')
  const endNodes = nodes.filter((node) => node.kind === 'end')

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
    const incoming = edges.filter((edge) => edge.target === node.id).length
    const outgoing = edges.filter((edge) => edge.source === node.id).length

    if (node.kind === 'start' && incoming > 0) {
      errors.push('Start node cannot have incoming edges.')
    }

    if (node.kind === 'end' && outgoing > 0) {
      errors.push('End node cannot have outgoing edges.')
    }

    if (node.kind !== 'start' && incoming === 0) {
      errors.push(`Node \"${node.id}\" is missing an incoming connection.`)
    }

    if (node.kind !== 'end' && outgoing === 0) {
      errors.push(`Node \"${node.id}\" is missing an outgoing connection.`)
    }

    if (incoming === 0 && outgoing === 0 && nodes.length > 1) {
      errors.push(`Node \"${node.id}\" is isolated from the workflow graph.`)
    }

    for (const nodeDataError of validateNodeData(node)) {
      errors.push(`${node.id}: ${nodeDataError}`)
    }
  }

  if (startNodes.length === 1) {
    const startId = startNodes[0].id
    const adjacency = new Map(nodes.map((node) => [node.id, []]))

    for (const edge of edges) {
      const neighbors = adjacency.get(edge.source)
      if (neighbors) {
        neighbors.push(edge.target)
      }
    }

    const visited = new Set()
    const queue = [startId]

    while (queue.length > 0) {
      const current = queue.shift()
      if (!current || visited.has(current)) {
        continue
      }

      visited.add(current)

      for (const neighbor of adjacency.get(current) ?? []) {
        if (!visited.has(neighbor)) {
          queue.push(neighbor)
        }
      }
    }

    for (const node of nodes) {
      if (!visited.has(node.id)) {
        errors.push(`Node \"${node.id}\" is unreachable from Start.`)
      }
    }
  }

  return unique(errors)
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.get('/automations', async (_req, res) => {
  await new Promise((resolve) => setTimeout(resolve, 200))
  res.json(automations)
})

app.post('/simulate', async (req, res) => {
  await new Promise((resolve) => setTimeout(resolve, 350))

  const workflow = req.body
  const nodes = Array.isArray(workflow?.nodes) ? workflow.nodes : []
  const edges = Array.isArray(workflow?.edges) ? workflow.edges : []
  const errors = validateWorkflow(workflow)

  if (errors.length > 0) {
    res.status(200).json({
      valid: false,
      errors,
      steps: [],
    })
    return
  }

  const executionOrder = topologicalSort(nodes, edges)

  if (executionOrder.length === 0) {
    res.status(200).json({
      valid: false,
      errors: ['Unable to produce a valid topological execution order.'],
      steps: [],
    })
    return
  }

  const nodeById = new Map(nodes.map((node) => [node.id, node]))

  const steps = executionOrder.map((nodeId, index) => {
    const node = nodeById.get(nodeId)

    return {
      nodeId,
      label: getNodeLabel(node),
      status: node?.kind === 'approval' ? 'approved' : 'completed',
      ts: index * 1200,
    }
  })

  res.json({
    valid: true,
    errors: [],
    steps,
  })
})

app.listen(port, () => {
  console.log(`Workflow API server is running on http://localhost:${port}`)
})
