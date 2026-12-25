'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createSale } from '../../backend/sale/create-sale'
import { updateSale } from '../../backend/sale/update-sale'
import { formatPrice } from '../../backend/product/format-price'
import ImagePicker from '../../shared/ImagePicker/ImagePicker'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import {
  onInvalid,
  optionalHttpUrl,
  wholeNumber,
} from '../../shared/Validation/validation'

// Validation rules for the sale form.
const schema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, 'Sale title is too short.')
      .max(60, 'Sale title must be 60 characters or fewer.'),
    description: z
      .string()
      .trim()
      .max(300, 'Description must be 300 characters or fewer.'),
    badge: z.string().trim().max(30, 'The badge must be 30 characters or fewer.'),
    imageUrl: optionalHttpUrl('Upload a sale image first.'),
    isActive: z.boolean(),
    position: wholeNumber('Order must be a whole number from 0 to 99.').refine(
      (value) => Number(value) <= 99,
      'Order must be a whole number from 0 to 99.'
    ),
    startsAt: z.string(),
    endsAt: z.string(),
    discountPercent: wholeNumber(
      'Discount must be a whole number from 0 to 95.'
    ).refine(
      (value) => Number(value) <= 95,
      'Discount must be a whole number from 0 to 95.'
    ),
    productIds: z.array(z.string()).max(100, 'A sale can hold 100 products or fewer.'),
  })
  .refine(
    (data) => !(data.startsAt && data.endsAt && data.endsAt < data.startsAt),
    { message: 'The end date must be after the start date.', path: ['endsAt'] }
  )

// One form for both jobs: add a sale card, or edit an existing one.
// products = every product of this store, so the owner can pick the offers.
export default function SaleForm({ sale = null, products = [] }) {
  const router = useRouter()
  const editing = Boolean(sale)
  const lock = useFormLock()
  const [search, setSearch] = useState('')

  const {
    register,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: sale ? sale.title : '',
      description: sale ? sale.description || '' : '',
      badge: sale ? sale.badge || '' : '',
      imageUrl: sale ? sale.imageUrl || '' : '',
      // Date inputs use the short form YYYY-MM-DD.
      startsAt:
        sale && sale.startsAt ? sale.startsAt.toISOString().slice(0, 10) : '',
      endsAt: sale && sale.endsAt ? sale.endsAt.toISOString().slice(0, 10) : '',
      position: sale ? String(sale.position) : '0',
      discountPercent: sale ? String(sale.discountPercent || 0) : '0',
      isActive: sale ? sale.isActive : true,
      productIds:
        sale && sale.products ? sale.products.map((product) => product.id) : [],
    },
  })

  // Search only hides rows; the picks stay selected.
  const needle = search.trim().toLowerCase()
  const visible = needle
    ? products.filter((product) => product.name.toLowerCase().includes(needle))
    : products

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const payload = {
      title: values.title,
      description: values.description,
      badge: values.badge,
      imageUrl: values.imageUrl,
      isActive: values.isActive,
      position: Number(values.position),
      startsAt: values.startsAt,
      endsAt: values.endsAt,
      discountPercent: Number(values.discountPercent),
      productIds: values.productIds,
    }

    const result = editing
      ? await updateSale(sale.id, payload)
      : await createSale(payload)

    if (!result.ok) {
      lock.release()
      toast.error(result.error)
      return
    }

    toast.success(editing ? 'Sale updated.' : 'Sale added.')
    router.push('/dashboard/sales')
    router.refresh()
  }

  return (
    <form noValidate className="product-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <div className="product-field">
        <label className="product-label" htmlFor="saleTitle">
          Sale title
        </label>
        <input
          id="saleTitle"
          className="product-input"
          type="text"
          placeholder="For example: Winter clearance"
          maxLength={60}
          {...register('title')}
        />
      </div>

      <div className="product-row">
        <div className="product-field">
          <label className="product-label" htmlFor="saleBadge">
            Badge <span className="product-optional">(optional)</span>
          </label>
          <input
            id="saleBadge"
            className="product-input"
            type="text"
            placeholder="Up to 40% off"
            maxLength={30}
            {...register('badge')}
          />
        </div>

        <div className="product-field">
          <label className="product-label" htmlFor="salePosition">
            Display order
          </label>
          <input
            id="salePosition"
            className="product-input"
            type="number"
            min="0"
            max="99"
            step="1"
            {...register('position')}
          />
          <p className="product-hint">Lower numbers show first.</p>
        </div>
      </div>

      <div className="product-row">
        <div className="product-field">
          <label className="product-label" htmlFor="saleStart">
            Starts on
          </label>
          <input
            id="saleStart"
            className="product-input"
            type="date"
            {...register('startsAt')}
          />
          <p className="product-hint">The sale opens by itself on this day.</p>
        </div>

        <div className="product-field">
          <label className="product-label" htmlFor="saleEnd">
            Ends on
          </label>
          <input
            id="saleEnd"
            className="product-input"
            type="date"
            {...register('endsAt')}
          />
          <p className="product-hint">
            The sale hides by itself after this day.
          </p>
        </div>

        <div className="product-field">
          <label className="product-label" htmlFor="saleDiscount">
            Discount %
          </label>
          <input
            id="saleDiscount"
            className="product-input"
            type="number"
            min="0"
            max="95"
            step="1"
            {...register('discountPercent')}
          />
          <p className="product-hint">
            This much is cut from each product price.
          </p>
        </div>
      </div>

      <div className="product-field">
        <label className="product-label" htmlFor="saleDescription">
          Description <span className="product-optional">(optional)</span>
        </label>
        <textarea
          id="saleDescription"
          className="product-textarea"
          placeholder="What is on sale, and until when."
          rows={3}
          maxLength={300}
          {...register('description')}
        />
      </div>

      <Controller
        control={control}
        name="productIds"
        render={({ field }) => (
          <div className="sale-picker">
            <div className="sale-picker-head">
              <p className="product-label">
                Products in this sale
                <span className="sale-picker-count">
                  {field.value.length
                    ? `${field.value.length} picked`
                    : 'none picked'}
                </span>
              </p>
              <input
                className="product-input sale-picker-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find a product"
                aria-label="Find a product"
              />
            </div>

            {products.length ? (
              <ul className="sale-picker-list">
                {visible.map((product) => {
                  const picked = field.value.includes(product.id)
                  return (
                    <li key={product.id}>
                      <label className={`sale-pick ${picked ? 'is-on' : ''}`}>
                        <input
                          type="checkbox"
                          checked={picked}
                          onChange={() =>
                            field.onChange(
                              picked
                                ? field.value.filter((id) => id !== product.id)
                                : [...field.value, product.id]
                            )
                          }
                        />
                        {product.imageUrl ? (
                          <img
                            className="sale-pick-thumb"
                            src={product.imageUrl}
                            alt=""
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <span className="sale-pick-thumb is-empty" />
                        )}
                        <span className="sale-pick-body">
                          <span className="sale-pick-name">{product.name}</span>
                          <span className="sale-pick-price">
                            {formatPrice(product.price)}
                          </span>
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="product-hint">
                This store has no products yet. Add one first, then put it on sale.
              </p>
            )}

            {visible.length === 0 && products.length ? (
              <p className="product-hint">No product matches this name.</p>
            ) : null}
          </div>
        )}
      />

      <Controller
        control={control}
        name="imageUrl"
        render={({ field }) => (
          <ImagePicker
            label="Sale image (optional)"
            value={field.value}
            onChange={field.onChange}
            wide
            hint="Shown on the sale card. Wide images look best."
          />
        )}
      />

      <label className="product-check">
        <input type="checkbox" {...register('isActive')} />
        <span>Show this sale on the home page</span>
      </label>

      <div className="product-actions">
        <button className="product-save" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : editing ? 'Save changes' : 'Add sale'}
        </button>
        <Link className="dash-button" href="/dashboard/sales">
          Cancel
        </Link>
      </div>
    </form>
  )
}
