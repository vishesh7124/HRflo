import { KeyValueEditor } from './KeyValueEditor'
import type {
  ApprovalNodeData,
  AutomatedStepNodeData,
  AutomationAction,
  EndNodeData,
  StartNodeData,
  TaskNodeData,
  WorkflowNode,
  WorkflowNodeData,
} from '../../types/workflow'

interface NodeFormPanelProps {
  selectedNode: WorkflowNode | null
  automations: AutomationAction[]
  loadingAutomations: boolean
  onUpdateNodeData: (nodeId: string, data: WorkflowNodeData) => void
  onDeleteNode: (nodeId: string) => void
}

export const NodeFormPanel = ({
  selectedNode,
  automations,
  loadingAutomations,
  onUpdateNodeData,
  onDeleteNode,
}: NodeFormPanelProps) => {
  if (!selectedNode) {
    return (
      <div className="grid gap-4 p-4">
        <h2 className="m-0 text-base font-semibold text-slate-900">Node Configuration</h2>
        <p className="m-0 text-sm text-slate-600">Select a node on the canvas to edit its fields.</p>
      </div>
    )
  }

  const updateData = (data: WorkflowNodeData): void => {
    onUpdateNodeData(selectedNode.id, data)
  }

  const inputClasses = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm transition focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"

  const renderForm = () => {
    switch (selectedNode.data.kind) {
      case 'start': {
        const data = selectedNode.data as StartNodeData

        return (
          <>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">Start title</span>
              <input
                className={inputClasses}
                value={data.title}
                onChange={(event) => updateData({ ...data, title: event.target.value })}
                placeholder="e.g. New Hire Intake"
              />
            </label>
            <KeyValueEditor
              title="Metadata key-value pairs"
              pairs={data.metadata}
              onChange={(metadata) => updateData({ ...data, metadata })}
              addButtonLabel="Add metadata"
            />
          </>
        )
      }

      case 'task': {
        const data = selectedNode.data as TaskNodeData

        return (
          <>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">Title (required)</span>
              <input
                className={inputClasses}
                value={data.title}
                onChange={(event) => updateData({ ...data, title: event.target.value })}
                placeholder="e.g. Collect candidate documents"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">Description</span>
              <textarea
                className={inputClasses}
                value={data.description}
                onChange={(event) =>
                  updateData({ ...data, description: event.target.value })
                }
                placeholder="Optional task details"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">Assignee</span>
              <input
                className={inputClasses}
                value={data.assignee}
                onChange={(event) =>
                  updateData({ ...data, assignee: event.target.value })
                }
                placeholder="e.g. HR Executive"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">Due date</span>
              <input
                className={inputClasses}
                type="date"
                value={data.dueDate}
                onChange={(event) =>
                  updateData({ ...data, dueDate: event.target.value })
                }
              />
            </label>
            <KeyValueEditor
              title="Custom fields"
              pairs={data.customFields}
              onChange={(customFields) => updateData({ ...data, customFields })}
            />
          </>
        )
      }

      case 'approval': {
        const data = selectedNode.data as ApprovalNodeData

        return (
          <>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">Title</span>
              <input
                className={inputClasses}
                value={data.title}
                onChange={(event) => updateData({ ...data, title: event.target.value })}
                placeholder="e.g. Manager Approval"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">Approver role</span>
              <select
                className={inputClasses}
                value={data.approverRole}
                onChange={(event) =>
                  updateData({
                    ...data,
                    approverRole: event.target.value as ApprovalNodeData['approverRole'],
                  })
                }
              >
                <option value="Manager">Manager</option>
                <option value="HRBP">HRBP</option>
                <option value="Director">Director</option>
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">Auto-approve threshold</span>
              <input
                className={inputClasses}
                type="number"
                min={0}
                value={data.autoApproveThreshold}
                onChange={(event) =>
                  updateData({
                    ...data,
                    autoApproveThreshold: Number(event.target.value) || 0,
                  })
                }
              />
            </label>
          </>
        )
      }

      case 'automated': {
        const data = selectedNode.data as AutomatedStepNodeData
        const selectedAutomation = automations.find(
          (automation) => automation.id === data.actionId,
        )

        const handleActionChange = (actionId: string): void => {
          const automation = automations.find((item) => item.id === actionId)
          const nextParams: Record<string, string> = {}

          for (const param of automation?.params ?? []) {
            nextParams[param] = data.actionParams[param] ?? ''
          }

          updateData({
            ...data,
            actionId,
            actionParams: nextParams,
          })
        }

        return (
          <>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">Title</span>
              <input
                className={inputClasses}
                value={data.title}
                onChange={(event) => updateData({ ...data, title: event.target.value })}
                placeholder="e.g. Send onboarding email"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">Action</span>
              <select
                className={inputClasses}
                value={data.actionId}
                onChange={(event) => handleActionChange(event.target.value)}
              >
                <option value="">Select action</option>
                {automations.map((automation) => (
                  <option key={automation.id} value={automation.id}>
                    {automation.label}
                  </option>
                ))}
              </select>
              {loadingAutomations ? (
                <span className="text-xs text-slate-600">Loading actions...</span>
              ) : null}
            </label>
            {selectedAutomation ? (
              <div className="grid gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
                <p className="text-sm font-semibold text-slate-900">Action parameters</p>
                {selectedAutomation.params.map((param) => (
                  <label key={param} className="grid gap-1.5">
                    <span className="text-sm font-semibold text-slate-900">{param}</span>
                    <input
                      className={inputClasses}
                      value={data.actionParams[param] ?? ''}
                      onChange={(event) =>
                        updateData({
                          ...data,
                          actionParams: {
                            ...data.actionParams,
                            [param]: event.target.value,
                          },
                        })
                      }
                    />
                  </label>
                ))}
              </div>
            ) : null}
          </>
        )
      }

      case 'end': {
        const data = selectedNode.data as EndNodeData

        return (
          <>
            <label className="grid gap-1.5">
              <span className="text-sm font-semibold text-slate-900">End message</span>
              <input
                className={inputClasses}
                value={data.endMessage}
                onChange={(event) =>
                  updateData({ ...data, endMessage: event.target.value })
                }
                placeholder="e.g. Workflow completed"
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <input
                type="checkbox"
                className="rounded border-stone-300 text-slate-900 transition focus:ring-slate-500"
                checked={data.summaryFlag}
                onChange={(event) =>
                  updateData({ ...data, summaryFlag: event.target.checked })
                }
              />
              <span>Generate summary</span>
            </label>
          </>
        )
      }

      default:
        return null
    }
  }

  return (
    <div className="grid gap-4 p-4">
      <h2 className="m-0 text-base font-semibold text-slate-900">Node Configuration</h2>
      <p className="m-0 text-sm text-slate-600">Node ID: {selectedNode.id}</p>
      <div className="grid gap-4">{renderForm()}</div>
      <button
        type="button"
        className="rounded-xl border border-rose-200 bg-transparent px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50 w-full"
        onClick={() => onDeleteNode(selectedNode.id)}
      >
        Delete Node
      </button>
    </div>
  )
}

