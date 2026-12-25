'use client'

import '../EditPreview.css'

// Small live view of the store hero. It follows the fields as the admin types,
// so the owner sees the result before saving.
export default function HeroPreview({
  storeName,
  title,
  subtitle,
  imageUrl,
  buttonLabel,
}) {
  return (
    <aside className="preview-panel">
      <p className="preview-label">Preview</p>

      <div className="preview-hero">
        {imageUrl ? (
          <img
            className="preview-photo"
            src={imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="preview-photo is-empty" />
        )}
        <span className="preview-shade" aria-hidden="true" />

        <div className="preview-hero-body">
          <span className="preview-kicker">{storeName}</span>
          <span className="preview-title">{title || storeName}</span>
          {subtitle ? <span className="preview-sub">{subtitle}</span> : null}
          <span className="preview-btn">{buttonLabel || 'Shop now'}</span>
        </div>
      </div>

      <p className="preview-hint">
        This is the top of your store page. It updates as you type.
      </p>
    </aside>
  )
}
