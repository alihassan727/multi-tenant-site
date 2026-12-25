'use client'

import Link from 'next/link'
import { useCart } from './CartContext'
import { formatPrice } from '../../backend/product/format-price'

export default function CartView({ storeSlug }) {
  const { items, updateQuantity, removeItem, total } = useCart()
  const base = `/store/${storeSlug}`

  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <p className="cart-empty-title">Your cart is empty</p>
        <p className="cart-empty-text">Add some products to get started.</p>
        <Link className="cart-button" href={base}>
          Continue shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="cart-card">
      <h1 className="cart-title">Your cart</h1>

      <ul className="cart-list">
        {items.map((item) => (
          <li className="cart-item" key={item.key}>
            <div className="cart-item-media">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="cart-item-photo is-empty" />
              )}
            </div>

            <div className="cart-item-body">
              <p className="cart-item-name">{item.name}</p>
              {item.options && Object.keys(item.options).length ? (
                <p className="cart-item-variant">
                  {Object.keys(item.options)
                    .sort()
                    .map((name) => `${name}: ${item.options[name]}`)
                    .join(' · ')}
                </p>
              ) : null}
              <p className="cart-item-price">{formatPrice(item.price)}</p>
            </div>

            <div className="cart-item-actions">
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(event) =>
                  updateQuantity(item.key, Number(event.target.value))
                }
                className="cart-qty"
              />
              <button
                type="button"
                className="cart-remove"
                onClick={() => removeItem(item.key)}
              >
                Remove
              </button>
            </div>

            <p className="cart-item-line">
              {formatPrice(item.price * item.quantity)}
            </p>
          </li>
        ))}
      </ul>

      <div className="cart-total">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>

      <Link className="cart-button cart-button-primary" href={`${base}/checkout`}>
        Checkout
      </Link>
    </div>
  )
}