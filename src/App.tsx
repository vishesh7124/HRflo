import { ReactFlowProvider } from '@xyflow/react'
import { WorkflowCanvas } from './features/workflow/components/Canvas/WorkflowCanvas'
import { NodeFormPanel } from './features/workflow/components/Inspector/NodeFormPanel'
import { NodePalette } from './features/workflow/components/Palette/NodePalette'
import { SimulationPanel } from './features/workflow/components/Sandbox/SimulationPanel'
import { useAutomations } from './features/workflow/hooks/useAutomations'
import { useWorkflowGraph } from './features/workflow/hooks/useWorkflowGraph'
import { cloneTemplate, getTemplateById } from './features/workflow/services/templates'

const WorkflowDesigner = () => {
  const {
    nodes,
    edges,
    selectedNode,
    validationErrors,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    setSelectedNodeId,
    updateNodeData,
    deleteNode,
    clearGraph,
    loadTemplate,
  } = useWorkflowGraph()

  const { automations, isLoading, error } = useAutomations()

  const loadTemplateById = (templateId: string): void => {
    const template = getTemplateById(templateId)
    if (!template) {
      return
    }

    loadTemplate(cloneTemplate(template))
  }

  return (
    <div className="grid min-h-screen gap-4 p-4">
      <header className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-stone-300 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <h1 className="m-0 text-2xl font-semibold text-slate-900">HR Workflow Designer</h1>
          <p className="mt-1 text-sm text-slate-600">
            Build, configure, validate, and test HR automation workflows.
          </p>
        </div>
        <div className="rounded-full bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700">
          {validationErrors.length === 0 ? 'Validation: clean' : `Validation: ${validationErrors.length} issue(s)`}
        </div>
      </header>

      <main className="grid items-start gap-4 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
        <aside className="rounded-2xl border border-stone-300 bg-white shadow-sm">
          <NodePalette onLoadTemplate={loadTemplateById} onClearGraph={clearGraph} />
        </aside>

        <section className="grid gap-4">
          <WorkflowCanvas
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onAddNode={addNode}
            onNodeSelect={setSelectedNodeId}
          />
          <SimulationPanel
            nodes={nodes}
            edges={edges}
            validationErrors={validationErrors}
            onStepSelect={setSelectedNodeId}
          />
        </section>

        <aside className="rounded-2xl border border-stone-300 bg-white shadow-sm">
          <NodeFormPanel
            selectedNode={selectedNode}
            automations={automations}
            loadingAutomations={isLoading}
            onUpdateNodeData={updateNodeData}
            onDeleteNode={deleteNode}
          />
          {error ? <p className="px-4 pb-4 text-sm text-rose-700">{error}</p> : null}
        </aside>
      </main>
    </div>
  )
}

const App = () => (
  <ReactFlowProvider>
    <WorkflowDesigner />
  </ReactFlowProvider>
)

export default App
