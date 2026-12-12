// Font choices for a text logo. Keys are saved in the database.
const FONT_STACKS = {
  system: '"Segoe UI", Inter, system-ui, -apple-system, Roboto, sans-serif',
  rounded: '"Trebuchet MS", Nunito, "Segoe UI", sans-serif',
  serif: 'Georgia, "Playfair Display", "Times New Roman", serif',
  mono: 'ui-monospace, Consolas, "Courier New", monospace',
}

// Shapes are a percentage of the logo size, so every size looks right.
const SHAPE_RADIUS = {
  square: '10%',
  rounded: '26%',
  circle: '50%',
}

// Shows a store logo (text or image). Used on the storefront and in the
// live preview inside the create-store form.
export default function StoreLogo({ store, size = 64 }) {
  const logoType = store.logoType || 'TEXT'

  if (logoType === 'IMAGE' && store.logoImageUrl) {
    return (
      <img
        className="store-logo store-logo-image"
        src={store.logoImageUrl}
        alt={store.name ? `${store.name} logo` : 'Store logo'}
        style={{ width: size, height: size, borderRadius: SHAPE_RADIUS.rounded }}
      />
    )
  }

  // "transparent" means: text only, drawn straight on the page.
  const hasBackground =
    Boolean(store.logoBackground) && store.logoBackground !== 'transparent'

  const text = String(store.logoText || store.name || '?').trim()
  const length = Array.from(text).length

  // Text never wraps. Font size shrinks as the text gets longer.
  const bgFontSize = Math.round(
    Math.min(size * 0.46, size / (length * 0.6 + 0.5))
  )
  const plainFontSize = Math.round(
    Math.min(size * 0.5, (size * 3.2) / (length * 0.55 + 0.5))
  )
  const fontSize = hasBackground ? bgFontSize : plainFontSize

  return (
    <div
      className="store-logo store-logo-text"
      style={{
        width: hasBackground ? size : 'auto',
        height: size,
        padding: hasBackground ? '0 6%' : 0,
        backgroundColor: hasBackground ? store.logoBackground : 'transparent',
        // Soft light from the top, a little shade at the bottom.
        backgroundImage: hasBackground
          ? 'linear-gradient(160deg, rgba(255,255,255,0.16), rgba(255,255,255,0) 60%)'
          : 'none',
        color: store.logoColor || (hasBackground ? '#ffffff' : '#16241f'),
        borderRadius: hasBackground
          ? SHAPE_RADIUS[store.logoShape] || SHAPE_RADIUS.rounded
          : 0,
        boxShadow: hasBackground
          ? 'inset 0 1px 0 rgba(255,255,255,0.18)'
          : 'none',
        fontFamily: FONT_STACKS[store.logoFont] || FONT_STACKS.system,
        fontSize,
        letterSpacing: hasBackground ? '0.01em' : '-0.03em',
      }}
    >
      {text}
    </div>
  )
}
