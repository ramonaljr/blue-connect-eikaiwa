'use client'

import { useId } from 'react'

interface ChoiceGroupProps {
  legend: string
  note?: string
  options: { value: string; label: string; note?: string }[]
  selected: string[]
  onToggle: (value: string) => void
  multiple?: boolean
}

// Native inputs, so arrow keys, Space and screen readers work without extra code.
export function ChoiceGroup({ legend, note, options, selected, onToggle, multiple = false }: ChoiceGroupProps) {
  const name = useId()

  return (
    <fieldset>
      <legend className="text-lg font-bold">{legend}</legend>
      {note && <p className="mt-1 text-base text-muted-foreground">{note}</p>}
      <div className="mt-4 grid gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-13 cursor-pointer flex-col justify-center rounded-2xl border border-input px-5 py-3 text-base hover:border-primary has-checked:border-primary has-checked:bg-accent has-checked:ring-1 has-checked:ring-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={name}
              value={option.value}
              checked={selected.includes(option.value)}
              onChange={() => onToggle(option.value)}
              className="sr-only"
            />
            <span className="font-semibold">{option.label}</span>
            {option.note && <span className="text-[0.9375rem] text-muted-foreground">{option.note}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
