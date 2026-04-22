import { useEffect, useState } from 'react'
import { getAutomations } from '../services/mockApi'
import type { AutomationAction } from '../types/workflow'

interface UseAutomationsState {
  automations: AutomationAction[]
  isLoading: boolean
  error: string | null
}

export const useAutomations = (): UseAutomationsState => {
  const [automations, setAutomations] = useState<AutomationAction[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    const run = async (): Promise<void> => {
      try {
        const response = await getAutomations()
        if (!isMounted) {
          return
        }
        setAutomations(response)
      } catch {
        if (!isMounted) {
          return
        }
        setError('Failed to load automation actions.')
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    run()

    return () => {
      isMounted = false
    }
  }, [])

  return {
    automations,
    isLoading,
    error,
  }
}
