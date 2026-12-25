'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { useCart } from '../Cart/CartContext'
import { formatPrice } from '../../backend/product/format-price'
import { salePrice } from '../../backend/sale/sale-price'

// product: { id, name, price, stock, imageUrl, options: [{ name, values: [] }] }
// salePercent: live sale cut for this product (0 = no sale).
export default function ProductPurchase({ product, storeSlug, salePercent = 0 }) {
  const { addItem } = useCart()
  // The cart and the order both charge the sale price when a sale is live.
  const unitPrice = salePrice(product.price, salePercent)

  const [selected, setSelected] = useState({})
  const [quantity, setQuantity] = useState(1)

  const options = Array.isArray(product.options) ? product.options : []
  const maxQuantity = product.stock > 0 ? product.stock : 1

  function selectOption(name, value) {
    setSelected((prev) => ({ ...prev, [name]: value }))
  }

  function changeQuantity(next) {
    // Keep the number inside 1 ... stock.
    setQuantity(Math.min(Math.max(next || 1, 1), maxQuantity))
  }

  function allSelected() {
    return options.every((option) => selected[option.name])
  }

  function handleAdd() {
    if (product.stock <= 0) {
      toast.error('Out of stock.')
      return
    }
    if (!allSelected()) {
      toast.error('Please choose all options.')
      return
    }
    if (quantity < 1 || quantity > product.stock) {
      toast.error('Invalid quantity.')
      return
    }

    const key = `${product.id}::${JSON.stringify(selected)}`
    addItem({
      key,
      productId: product.id,
      name: product.name,
      price: unitPrice,
      imageUrl: product.imageUrl || null,
      quantity,
      options: { ...selected },
    })
    toast.success('Added to cart.')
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
        <p className="sfp-price">{formatPrice(unitPrice * quantity)}</p>
      </div>

      <button
        type="button"
        className="sfp-add-button"
        onClick={handleAdd}
        disabled={product.stock <= 0}
      >
        {product.stock <= 0 ? 'Out of stock' : 'Add to cart'}
      </button>
    </div>
  )
}
