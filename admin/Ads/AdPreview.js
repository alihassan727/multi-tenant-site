'use client'

import '../EditPreview.css'

// Live view of the banner as it will sit on the store page.
// The admin uploads any image; this shows the result before saving.
export default function AdPreview({ title, text, imageUrl, linkLabel }) {
  return (
    <aside className="preview-panel">
      <p className="preview-label">Preview</p>

      <div className="preview-banner">
        <div className="preview-banner-copy">
          <span className="preview-banner-title">{title || 'Banner title'}</span>
          {text ? <span className="preview-sub">{text}</span> : null}
          {linkLabel ? <span className="preview-btn">{linkLabel}</span> : null}
        </div>

        {imageUrl ? (
          <img
            className="preview-banner-photo"
            src={imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="preview-banner-photo is-empty" />
        )}
      </div>

      <p className="preview-hint">
        This banner shows once, above the product list on your home page.
      </p>
    </aside>
  )
}
