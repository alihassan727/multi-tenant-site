// Picks white or dark text that reads well on a solid background color.
// 0.179 is the luminance point where white and black give equal contrast.
const DARK_TEXT = '#0c1210'

function channel(value) {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function contrastText(hex) {
  const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim())
  if (!match) return '#ffffff'

  const value = match[1]
  const r = channel(parseInt(value.slice(0, 2), 16))
  const g = channel(parseInt(value.slice(2, 4), 16))
  const b = channel(parseInt(value.slice(4, 6), 16))
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b

  return luminance > 0.179 ? DARK_TEXT : '#ffffff'
}
