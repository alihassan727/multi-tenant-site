'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createProduct } from '../../backend/product/create-product'
import { updateProduct } from '../../backend/product/update-product'
import ProductImages from './ProductImages'
import ProductOptions from './ProductOptions'
import FilterPick from '../Filters/FilterPick'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { newRowKey, onInvalid, wholeNumber } from '../../shared/Validation/validation'

// Validation rules for the product form.
// The price and stock are typed as text, so they are checked as text first.
const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Product name is too short.')
    .max(80, 'Product name must be 80 characters or fewer.'),
  price: z
    .string()
    .trim()
    .refine((value) => {
      if (!value) return false
      const number = Number(value)
      return Number.isFinite(number) && number >= 0
    }, 'Enter a price, for example 1200 or 1200.50.'),
  stock: wholeNumber('Stock must be a whole number, zero or more.'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be 500 characters or fewer.'),
  images: z.array(z.string()),
  options: z.array(
    z.object({
      key: z.string(),
      name: z.string(),
      values: z.array(z.string()),
    })
  ),
  categoryId: z.string(),
  filterValueIds: z.array(z.string()),
  isActive: z.boolean(),
  deliveryChargeMode: z.enum(['STORE_DEFAULT', 'CUSTOM', 'FREE']),
  deliveryCharge: z.string().trim(),
  deliveryAppliesTo: z.enum(['COD', 'ONLINE', 'BOTH']),
}).superRefine((values, ctx) => {
  if (values.deliveryChargeMode !== 'CUSTOM') return
  const amount = Number(values.deliveryCharge)
  if (
    !values.deliveryCharge ||
    !Number.isFinite(amount) ||
    amount < 0 ||
    amount > 100000
  ) {
    ctx.addIssue({
      code: 'custom',
      path: ['deliveryCharge'],
      message: 'Enter a custom delivery charge, for example 200 or 150.50.',
    })
  }
})

// Turns saved options into the shape the editor uses.
function toEditorOptions(product) {
  if (!product || !Array.isArray(product.options)) return []

  return product.options.map((option) => ({
    key: newRowKey(),
    name: option.name,
    values: [...option.values],
  }))
}

// One form for both jobs: add a product, or edit an existing product.
// The price is typed in normal units and sent in paisa.
export default function ProductForm({ product = null, categories = [], filters = [] }) {
  const router = useRouter()
  const editing = Boolean(product)
  const lock = useFormLock()

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: product ? product.name : '',
      price: product ? String(product.price / 100) : '',
      stock: product ? String(product.stock) : '0',
      description: product && product.description ? product.description : '',
      images: product && Array.isArray(product.images) ? product.images : [],
      options: toEditorOptions(product),
      categoryId: product && product.categoryId ? product.categoryId : '',
      filterValueIds:
        product && Array.isArray(product.filterValueIds)
          ? product.filterValueIds
          : [],
      isActive: product ? product.isActive : true,
      deliveryChargeMode: product
        ? product.deliveryChargeMode || 'STORE_DEFAULT'
        : 'STORE_DEFAULT',
      deliveryCharge:
        product && product.deliveryCharge !== null && product.deliveryCharge !== undefined
          ? String(product.deliveryCharge / 100)
          : '',
      deliveryAppliesTo:
        product && product.deliveryAppliesTo ? product.deliveryAppliesTo : 'BOTH',
    },
  })

  const deliveryMode = watch('deliveryChargeMode')

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const priceNumber = Number(values.price)
    const stockNumber = Number(values.stock)

    const payload = {
      name: values.name,
      description: values.description,
      images: values.images,
      // Only the fields the server needs: the local key stays here.
      options: values.options.map((option) => ({
        name: option.name,
        values: option.values,
      })),
      price: Math.round(priceNumber * 100),
      stock: stockNumber,
      // Empty string means no category.
      categoryId: values.categoryId || null,
      // Chosen filter values, checked again on the server.
      filterValueIds: values.filterValueIds,
      isActive: values.isActive,
      deliveryChargeMode: values.deliveryChargeMode,
      // The amount is typed in rupees and sent in paisa, like the price.
      deliveryCharge:
        values.deliveryChargeMode === 'CUSTOM'
          ? Math.round(Number(values.deliveryCharge) * 100)
          : null,
      deliveryAppliesTo: values.deliveryAppliesTo,
    }

    const result = editing
      ? await updateProduct(product.id, payload)
      : await createProduct(payload)

    if (!result.ok) {
      lock.release()
      toast.error(result.error)
      return
    }

    toast.success(editing ? 'Product updated.' : 'Product added.')
    // Edit saves go back to the product page; a new product goes to the list.
    if (editing) {
      router.push(`/dashboard/products/${product.id}`)
    } else {
      router.push('/dashboard/products')
    }
    router.refresh()
  }

  return (
    <form noValidate className="product-form" onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <div className="product-field">
        <label className="product-label" htmlFor="productName">
          Product name
        </label>
        <input
          id="productName"
          className="product-input"
          type="text"
          placeholder="For example: Wireless headphones"
          maxLength={80}
          {...register('name')}
        />
      </div>

      <div className="product-delivery">
        <p className="product-label">Delivery charges</p>
        <p className="product-hint">
          How delivery is charged for this product. Store default follows the
          Delivery page of your dashboard.
        </p>
        <div className="product-delivery-modes">
          <label className="product-delivery-mode">
            <input
              type="radio"
              value="STORE_DEFAULT"
              {...register('deliveryChargeMode')}
            />
            <span>
              <strong>Use store default</strong>
              <small>Follow the delivery settings of your store.</small>
            </span>
          </label>
          <label className="product-delivery-mode">
            <input
              type="radio"
              value="CUSTOM"
              {...register('deliveryChargeMode')}
            />
            <span>
              <strong>Custom charge</strong>
              <small>Set a fixed delivery charge for this product.</small>
            </span>
          </label>
          <label className="product-delivery-mode">
            <input
              type="radio"
              value="FREE"
              {...register('deliveryChargeMode')}
            />
            <span>
              <strong>Free delivery</strong>
              <small>No delivery charge for this product.</small>
            </span>
          </label>
        </div>

        {deliveryMode === 'CUSTOM' ? (
          <div className="product-row product-delivery-custom">
            <div className="product-field">
              <label className="product-label" htmlFor="productDeliveryCharge">
                Delivery charge
              </label>
              <input
                id="productDeliveryCharge"
                className="product-input"
                type="number"
                min="0"
                step="0.01"
                placeholder="200"
                {...register('deliveryCharge')}
              />
              <p className="product-hint">In rupees, for example 200 or 150.50.</p>
            </div>
            <div className="product-field">
              <label className="product-label" htmlFor="productDeliveryAppliesTo">
                Apply charge on
              </label>
              <select
                id="productDeliveryAppliesTo"
                className="product-input"
                {...register('deliveryAppliesTo')}
              >
                <option value="BOTH">Both (COD and online)</option>
                <option value="COD">COD only</option>
                <option value="ONLINE">Online payment only</option>
              </select>
            </div>
          </div>
        ) : null}
      </div>

      <div className="product-row">
        <div className="product-field">
          <label className="product-label" htmlFor="productPrice">
            Price
          </label>
          <input
            id="productPrice"
            className="product-input"
            type="number"
            min="0"
            step="0.01"
            placeholder="1200"
            {...register('price')}
          />
          <p className="product-hint">You can use decimals, like 1200.50.</p>
        </div>

        <div className="product-field">
          <label className="product-label" htmlFor="productStock">
            Stock
          </label>
          <input
            id="productStock"
            className="product-input"
            type="number"
            min="0"
            step="1"
            {...register('stock')}
          />
          <p className="product-hint">How many items you have.</p>
        </div>
      </div>

      <div className="product-field">
        <label className="product-label" htmlFor="productDescription">
          Description <span className="product-optional">(optional)</span>
        </label>
        <textarea
          id="productDescription"
          className="product-textarea"
          placeholder="What is it? Add size, material, colour, or other useful details."
          rows={3}
          maxLength={500}
          {...register('description')}
        />
      </div>

      <div className="product-field">
        <label className="product-label" htmlFor="productCategory">
          Category <span className="product-optional">(optional)</span>
        </label>
        <select
          id="productCategory"
          className="product-input"
          {...register('categoryId')}
        >
          <option value="">No category</option>
          {categories.map((category) => (
            <option value={category.id} key={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <p className="product-hint">
          You can rename or add categories on the Categories page.
        </p>
      </div>

      <Controller
        control={control}
        name="filterValueIds"
        render={({ field }) => (
          <FilterPick
            filters={filters}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <Controller
        control={control}
        name="images"
        render={({ field }) => (
          <ProductImages images={field.value} onChange={field.onChange} />
        )}
      />

      <Controller
        control={control}
        name="options"
        render={({ field }) => (
          <ProductOptions options={field.value} onChange={field.onChange} />
        )}
      />

      <label className="product-check">
        <input type="checkbox" {...register('isActive')} />
        <span>Show this product on the storefront</span>
      </label>

      <div className="product-actions">
        <button className="product-save" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : editing ? 'Save changes' : 'Add product'}
        </button>
        <Link className="dash-button" href="/dashboard/products">
          Cancel
        </Link>
      </div>
    </form>
  )
}
