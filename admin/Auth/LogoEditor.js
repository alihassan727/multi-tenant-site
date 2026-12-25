'use client'

import { useState } from 'react'
import StoreLogo from '../../shared/StoreLogo/StoreLogo'
import ImagePicker from '../../shared/ImagePicker/ImagePicker'

// Choices shown in the editor. The first value is the stored value.
const FONT_OPTIONS = [
  { value: 'system', label: 'Modern' },
  { value: 'rounded', label: 'Soft' },
  { value: 'serif', label: 'Classic' },
  { value: 'elegant', label: 'Elegant' },
  { value: 'mono', label: 'Mono' },
  { value: 'display', label: 'Display (bold)' },
  { value: 'condensed', label: 'Tall (narrow)' },
  { value: 'handwritten', label: 'Handwritten' },
]

const SHAPE_OPTIONS = [
  { value: 'rounded', label: 'Rounded' },
  { value: 'circle', label: 'Circle' },
  { value: 'square', label: 'Square' },
]

const BACKGROUNDS = [
  '#0d4a43',
  '#16241f',
  '#2f6f5e',
  '#7a3b2e',
  '#9a6b1f',
  '#1f3a5f',
  '#5b2f4a',
  '#6b6b66',
]

const TEXT_COLORS = ['#ffffff', '#f2e7c3', '#16241f', '#0d4a43', '#d8e7dc', '#f4c7bd']

const FALLBACK_COLOR = '#0d4a43'

// Live editor for the store logo. Two modes: text logo or image logo.
// A text logo can have a colored plate or no background at all.
export default function LogoEditor({ value, storeName, onChange }) {
  // Remembers the last plate color, so "No background" can be undone.
  const [lastColor, setLastColor] = useState(
    value.logoBackground && value.logoBackground !== 'transparent'
      ? value.logoBackground
      : FALLBACK_COLOR
  )

  function setField(field, newValue) {
    onChange({ ...value, [field]: newValue })
  }

  function setBackground(on) {
    if (on) {
      setField('logoBackground', lastColor || FALLBACK_COLOR)
      return
    }

    if (value.logoBackground !== 'transparent') setLastColor(value.logoBackground)
    setField('logoBackground', 'transparent')
  }

  function pickBackground(color) {
    setLastColor(color)
    setField('logoBackground', color)
  }

  const hasBackground = value.logoBackground !== 'transparent'

  // Preview uses the same component as the real storefront.
  const preview = {
    logoType: value.logoType,
    logoText: value.logoText || storeName,
    logoFont: value.logoFont,
    logoColor: value.logoColor,
    logoBackground: value.logoBackground,
    logoShape: value.logoShape,
    logoImageUrl: value.logoImageUrl,
    name: storeName,
  }

  return (
    <div className="logo-editor">
      <div className="logo-editor-head">
        <div>
          <p className="logo-editor-label">Store logo</p>
          <p className="logo-editor-sub">Pick a style. The preview is live.</p>
        </div>
        <div className="logo-editor-preview">
          <StoreLogo store={preview} size={64} />
        </div>
      </div>

      <div className="logo-editor-tabs" role="tablist" aria-label="Logo type">
        <button
          type="button"
          role="tab"
          aria-selected={value.logoType === 'TEXT'}
          className={`logo-editor-tab ${value.logoType === 'TEXT' ? 'is-active' : ''}`}
          onClick={() => setField('logoType', 'TEXT')}
        >
          Text logo
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={value.logoType === 'IMAGE'}
          className={`logo-editor-tab ${value.logoType === 'IMAGE' ? 'is-active' : ''}`}
          onClick={() => setField('logoType', 'IMAGE')}
        >
          Image logo
        </button>
      </div>

      {value.logoType === 'TEXT' ? (
        <div className="logo-editor-text">
          <div className="logo-editor-field">
            <label className="logo-editor-field-label" htmlFor="logoText">
              Logo text
            </label>
            <input
              id="logoText"
              className="logo-editor-input"
              type="text"
              value={value.logoText}
              onChange={(event) => setField('logoText', event.target.value)}
              placeholder="For example MS, or your store name"
              maxLength={20}
            />
          </div>

          <div className="logo-editor-row">
            <div className="logo-editor-field">
              <label className="logo-editor-field-label" htmlFor="logoFont">
                Font
              </label>
              <select
                id="logoFont"
                className="logo-editor-input"
                value={value.logoFont}
                onChange={(event) => setField('logoFont', event.target.value)}
              >
                {FONT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="logo-editor-field">
              <label className="logo-editor-field-label" htmlFor="logoShape">
                Shape
              </label>
              <select
                id="logoShape"
                className="logo-editor-input"
                value={value.logoShape}
                onChange={(event) => setField('logoShape', event.target.value)}
                disabled={!hasBackground}
              >
                {SHAPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="logo-editor-field">
            <span className="logo-editor-field-label">Background</span>
            <div className="logo-editor-segment" role="group" aria-label="Logo background">
              <button
                type="button"
                className={`logo-editor-segment-item ${hasBackground ? 'is-active' : ''}`}
                onClick={() => setBackground(true)}
              >
                Colored
              </button>
              <button
                type="button"
                className={`logo-editor-segment-item ${!hasBackground ? 'is-active' : ''}`}
                onClick={() => setBackground(false)}
              >
                None
              </button>
            </div>
          </div>

          {hasBackground ? (
            <div className="logo-editor-field">
              <span className="logo-editor-field-label">Background color</span>
              <div className="logo-editor-swatches">
                {BACKGROUNDS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`logo-editor-swatch ${
                      value.logoBackground === color ? 'is-active' : ''
                    }`}
                    style={{ background: color }}
                    onClick={() => pickBackground(color)}
                    aria-label={`Background ${color}`}
                  />
                ))}
                <input
                  className="logo-editor-color"
                  type="color"
                  value={hasBackground ? value.logoBackground : lastColor}
                  onChange={(event) => pickBackground(event.target.value)}
                  aria-label="Custom background color"
                />
              </div>
            </div>
          ) : null}

          <div className="logo-editor-field">
            <span className="logo-editor-field-label">Text color</span>
            <div className="logo-editor-swatches">
              {TEXT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`logo-editor-swatch ${
                    value.logoColor === color ? 'is-active' : ''
                  }`}
                  style={{ background: color }}
                  onClick={() => setField('logoColor', color)}
                  aria-label={`Text color ${color}`}
                />
              ))}
              <input
                className="logo-editor-color"
                type="color"
                value={value.logoColor}
                onChange={(event) => setField('logoColor', event.target.value)}
                aria-label="Custom text color"
              />
            </div>
            {!hasBackground ? (
              <p className="logo-editor-hint">
                With no background, pick a dark text color so it shows on the
                page.
              </p>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="logo-editor-field">
          <ImagePicker
            label="Logo image"
            value={value.logoImageUrl}
            onChange={(url) => setField('logoImageUrl', url)}
            hint="Choose a square image. A PNG with a plain background works best."
          />
        </div>
      )}
    </div>
  )
}
