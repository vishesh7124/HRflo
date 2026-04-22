import type {
  AutomationAction,
  SerializedWorkflow,
  SimulationResponse,
} from '../types/workflow'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'

const parseJson = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`)
  }

  return (await response.json()) as T
}

export const getAutomations = async (): Promise<AutomationAction[]> => {
  const response = await fetch(`${apiBaseUrl}/automations`)
  return parseJson<AutomationAction[]>(response)
}

export const simulateWorkflow = async (
  workflow: SerializedWorkflow,
): Promise<SimulationResponse> => {
  const response = await fetch(`${apiBaseUrl}/simulate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(workflow),
  })

  return parseJson<SimulationResponse>(response)
}
