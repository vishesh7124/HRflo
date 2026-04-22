import type { KeyValuePair } from '../../types/workflow'
import { createKeyValuePair } from '../../utils/nodeFactory'

interface KeyValueEditorProps {
  title: string
  pairs: KeyValuePair[]
  onChange: (nextPairs: KeyValuePair[]) => void
  addButtonLabel?: string
}

export const KeyValueEditor = ({
  title,
  pairs,
  onChange,
  addButtonLabel = 'Add field',
}: KeyValueEditorProps) => {
  const updatePair = (pairId: string, key: 'key' | 'value', value: string): void => {
    const nextPairs = pairs.map((pair) =>
      pair.id === pairId
        ? {
            ...pair,
            [key]: value,
          }
        : pair,
    )

    onChange(nextPairs)
  }

  const removePair = (pairId: string): void => {
    const nextPairs = pairs.filter((pair) => pair.id !== pairId)
    onChange(nextPairs)
  }

  const addPair = (): void => {
    onChange([...pairs, createKeyValuePair()])
  }

  const inputClasses = "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm transition focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"

  return (
    <div className="grid gap-2">
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      {pairs.length === 0 ? (
        <p className="text-xs text-slate-600">No key-value fields added.</p>
      ) : (
        <div className="grid gap-2">
          {pairs.map((pair) => (
            <div key={pair.id} className="flex items-center gap-2">
              <input
                className={inputClasses}
                value={pair.key}
                onChange={(event) => updatePair(pair.id, 'key', event.target.value)}
                placeholder="key"
              />
              <input
                className={inputClasses}
                value={pair.value}
                onChange={(event) =>
                  updatePair(pair.id, 'value', event.target.value)
                }
                placeholder="value"
              />
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-stone-200"
                onClick={() => removePair(pair.id)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
      <button
        type="button"
        className="self-start rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-stone-200"
        onClick={addPair}
      >
        {addButtonLabel}
      </button>
    </div>
  )
}
