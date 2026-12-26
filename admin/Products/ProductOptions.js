'use client'

import { useState } from 'react'
import { newRowKey } from '../../shared/Validation/validation'

// One option group: a name and its values.
// The admin decides the words, so it works for any product.
function OptionCard({ option, index, onChange, onRemove }) {
  const [draft, setDraft] = useState('')

  function updateName(event) {
    onChange({ ...option, name: event.target.value })
  }

  function addValue() {
    const value = draft.trim()
    if (!value) return
    if (option.values.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setDraft('')
      return
    }

    onChange({ ...option, values: [...option.values, value] })
    setDraft('')
  }

  function removeValue(valueIndex) {
    onChange({
      ...option,
      values: option.values.filter((_, position) => position !== valueIndex),
    })
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      addValue()
    }
  }

  return (
    <div className="option-card">
      <div className="option-head">
        <input
          className="product-input"
          type="text"
          value={option.name}
          onChange={updateName}
          placeholder="Option name, for example Size, Color, Material"
          maxLength={30}
          aria-label={`Option ${index + 1} name`}
        />
        <button
          className="option-remove"
          type="button"
          onClick={onRemove}
          aria-label="Remove option"
        >
          Remove
        </button>
      </div>

      <div className="option-values">
        {option.values.map((value, valueIndex) => (
          <span className="option-chip" key={value}>
            {value}
            <button
              className="option-chip-x"
              type="button"
              onClick={() => removeValue(valueIndex)}
              aria-label={`Remove ${value}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>

      <div className="option-add-row">
        <input
          className="product-input"
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a value, then press Enter"
          maxLength={40}
          aria-label={`Value for option ${index + 1}`}
        />
        <button className="option-add" type="button" onClick={addValue}>
          Add
        </button>
      </div>
    </div>
  )
}

// Variant editor: any names, any values. Nothing is fixed to clothes.
// Each option is { key, name, values: [string] }.
export default function ProductOptions({ options, onChange, max = 4 }) {
  function updateOption(index, next) {
    onChange(options.map((option, position) => (position === index ? next : option)))
  }

  function removeOption(index) {
    onChange(options.filter((_, position) => position !== index))
  }

  function addOption() {
    if (options.length >= max) return
    onChange([
      ...options,
      { key: newRowKey(), name: '', values: [] },
    ])
  }

  return (
    <div className="product-field">
      <span className="product-label">
        Options <span className="product-optional">(optional)</span>
      </span>

      <div className="option-list">
        {options.map((option, index) => (
          <OptionCard
            key={option.key}
            option={option}
            index={index}
            onChange={(next) => updateOption(index, next)}
            onRemove={() => removeOption(index)}
          />
        ))}
      </div>

      {options.length < max ? (
        <button className="option-new" type="button" onClick={addOption}>
          + Add option
        </button>
      ) : null}

      <p className="product-hint">
        Add your own choices, up to {max}. For example Size with S, M, L, or
        Storage with 128 GB. Leave it empty when the product has no choices.
      </p>
    </div>
  )
}
