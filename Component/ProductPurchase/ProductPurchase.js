'use client'

import { useState } from 'react'
import { useCart } from '../Cart/CartContext'
import { formatPrice } from '../../backend/product/format-price'

// product: { id, name, price, stock, imageUrl, options: [{ name, values: [] }] }
export default function ProductPurchase({ product, storeSlug }) {
  const { addItem } = useCart()

  const [selected, setSelected] = useState({})
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const options = Array.isArray(product.options) ? product.options : []
  const maxQuantity = product.stock > 0 ? product.stock : 1

  function selectOption(name, value) {
    setSelected((prev) => ({ ...prev, [name]: value }))
    setMessage('')
    setIsError(false)
  }

  function changeQuantity(next) {
    // Keep the number inside 1 ... stock.
    const safe = Math.min(Math.max(next || 1, 1), maxQuantity)
    setQuantity(safe)
    setMessage('')
    setIsError(false)
  }

  function allSelected() {
    return options.every((option) => selected[option.name])
  }

  function handleAdd() {
    setMessage('')
    setIsError(false)
    if (product.stock <= 0) {
      setMessage('Out of stock.')
      setIsError(true)
      return
    }
    if (!allSelected()) {
      setMessage('Please choose all options.')
      setIsError(true)
      return
    }
    if (quantity < 1 || quantity > product.stock) {
      setMessage('Invalid quantity.')
      setIsError(true)
      return
    }

    const key = `${product.id}::${JSON.stringify(selected)}`
    addItem({
      key,
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl || null,
      quantity,
      options: { ...selected },
    })
    setMessage('Added to cart.')
  }

  return (
    <div className="sfp-buy">
      {options.length ? (
        <div className="sfp-field">
          {options.map((option) => (
            <div className="sfp-option" key={option.name}>
              <span className="sfp-label">{option.name}</span>
              <div className="sfp-chips">
                {option.values.map((value) => {
                  const active = selected[option.name] === value
                  return (
                    <button
                      type="button"
                      key={value}
                      className={`sfp-chip ${active ? 'is-on' : ''}`}
                      onClick={() => selectOption(option.name, value)}
                    >
                      {value}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="sfp-field">
        <span className="sfp-label" id="qty-label">
          Quantity
        </span>
        <div className="sfp-qty">
          <button
            type="button"
            onClick={() => changeQuantity(quantity - 1)}
            aria-label="Fewer"
            disabled={quantity <= 1}
          >
            −
          </button>
          <input
            id="qty"
            type="number"
            min={1}
            max={maxQuantity}
            value={quantity}
            onChange={(event) => changeQuantity(Number(event.target.value))}
            aria-labelledby="qty-label"
          />
          <button
            type="button"
            onClick={() => changeQuantity(quantity + 1)}
            aria-label="More"
            disabled={quantity >= maxQuantity}
          >
            +
          </button>
        </div>
      </div>

      <div className="sfp-total">
        <span className="sfp-label">Total</span>
        <p className="sfp-price">{formatPrice(product.price * quantity)}</p>
      </div>

      <button
        type="button"
        className="sfp-add-button"
        onClick={handleAdd}
        disabled={product.stock <= 0}
      >
        {product.stock <= 0 ? 'Out of stock' : 'Add to cart'}
      </button>

      {message ? (
        <p className={`sfp-message ${isError ? 'is-error' : ''}`}>{message}</p>
      ) : null}
    </div>
  )
}
