import type { DragEvent } from 'react'
import { workflowTemplates } from '../../services/templates'
import type { WorkflowNodeKind } from '../../types/workflow'

interface NodePaletteProps {
  onLoadTemplate: (templateId: string) => void
  onClearGraph: () => void
}

const nodeItems: Array<{ kind: WorkflowNodeKind; label: string; hint: string }> = [
  { kind: 'start', label: 'Start Node', hint: 'Workflow entry point' },
  { kind: 'task', label: 'Task Node', hint: 'Human task step' },
  { kind: 'approval', label: 'Approval Node', hint: 'Role-based approval' },
  { kind: 'automated', label: 'Automated Step', hint: 'System action' },
  { kind: 'end', label: 'End Node', hint: 'Workflow completion' },
]

export const NodePalette = ({ onLoadTemplate, onClearGraph }: NodePaletteProps) => {
  const onDragStart = (
    event: DragEvent<HTMLButtonElement>,
    kind: WorkflowNodeKind,
  ): void => {
    event.dataTransfer.setData('application/workflow-node-kind', kind)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div className="grid gap-4 p-4">
      <div className="grid gap-2">
        <h2 className="m-0 text-base font-semibold text-slate-900">Node Palette</h2>
        <p className="m-0 text-sm text-slate-600">Drag these nodes onto the canvas.</p>
        <div className="grid gap-2">
          {nodeItems.map((item) => (
            <button
              key={item.kind}
              type="button"
              draggable
              onDragStart={(event) => onDragStart(event, item.kind)}
              className="grid cursor-grab gap-1 rounded-xl border border-stone-300 bg-stone-100 px-3 py-2 text-left transition hover:bg-stone-200"
            >
              <span className="text-sm font-semibold text-slate-900">{item.label}</span>
              <span className="text-xs text-slate-600">{item.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        <h3 className="m-0 text-sm font-semibold text-slate-900">Templates</h3>
        <p className="m-0 text-sm text-slate-600">Load a realistic HR workflow.</p>
        <div className="grid gap-2">
          {workflowTemplates.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => onLoadTemplate(template.id)}
              className="grid gap-1 rounded-xl border border-stone-300 bg-stone-100 px-3 py-2 text-left transition hover:bg-stone-200"
            >
              <span className="text-sm font-semibold text-slate-900">{template.label}</span>
              <span className="text-xs text-slate-600">{template.description}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
        onClick={onClearGraph}
      >
        Clear Canvas
      </button>
    </div>
  )
}
