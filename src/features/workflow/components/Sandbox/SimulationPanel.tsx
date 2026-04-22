import { useState } from 'react'
import { simulateWorkflow } from '../../services/mockApi'
import { serializeWorkflow } from '../../utils/graph'
import type { SimulationResponse, WorkflowEdge, WorkflowNode } from '../../types/workflow'

interface SimulationPanelProps {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  validationErrors: string[]
  onStepSelect: (nodeId: string | null) => void
}

export const SimulationPanel = ({
  nodes,
  edges,
  validationErrors,
  onStepSelect,
}: SimulationPanelProps) => {
  const [isRunning, setIsRunning] = useState<boolean>(false)
  const [result, setResult] = useState<SimulationResponse | null>(null)

  const runSimulation = async (): Promise<void> => {
    onStepSelect(null)

    if (validationErrors.length > 0) {
      setResult({
        valid: false,
        errors: validationErrors,
        steps: [],
      })
      return
    }

    setIsRunning(true)
    try {
      const serialized = serializeWorkflow(nodes, edges)
      const response = await simulateWorkflow(serialized)
      setResult(response)
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <section className="grid gap-4 rounded-2xl border border-stone-300 bg-white p-4 shadow-sm min-h-[200px]">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h2 className="m-0 text-base font-semibold text-slate-900">Workflow Sandbox</h2>
          <p className="m-0 text-sm text-slate-600">Serialize and run the current graph through the mock simulation API.</p>
        </div>
        <button
          type="button"
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          onClick={runSimulation}
          disabled={isRunning || nodes.length === 0}
        >
          {isRunning ? 'Running...' : 'Run Simulation'}
        </button>
      </div>

      {result ? (
        <div className="grid gap-4 mt-2">
          {result.valid ? (
            <p className="m-0 rounded-lg bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-700">Simulation completed successfully.</p>
          ) : (
            <>
              <p className="m-0 rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">Simulation blocked by validation errors.</p>
              <ul className="m-0 grid gap-1 pl-5 text-sm text-rose-600">
                {result.errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </>
          )}

          {result.steps.length > 0 ? (
            <ol className="m-0 grid gap-2 pl-0 list-none">
              {result.steps.map((step) => (
                <li key={`${step.nodeId}-${step.ts}`}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-left transition hover:bg-stone-100"
                    onClick={() => onStepSelect(step.nodeId)}
                  >
                    <span className="text-sm font-semibold text-slate-900">{step.label}</span>
                    <span className="text-xs font-medium text-slate-500">
                      {step.status} • t+{step.ts}ms
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-slate-600">Run a simulation to see execution logs.</p>
      )}
    </section>
  )
}

