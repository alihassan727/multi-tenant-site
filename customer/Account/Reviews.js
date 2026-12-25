import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getStoreBySlug } from '../../backend/store/get-store-by-slug'
import { getCurrentCustomer } from '../../backend/customer/get-current-customer'
import { getCustomerReviews } from '../../backend/review/get-customer-reviews'
import { getReviewableItems } from '../../backend/review/get-reviewable-items'
import { formatDate } from '../../backend/order/format-date'
import ReviewForm from './ReviewForm'

// Stars of one saved review.
function Stars({ rating }) {
  return (
    <span className="cdash-stars" aria-label={`${rating} of 5 stars`}>
      {'★'.repeat(rating)}
      {'☆'.repeat(5 - rating)}
    </span>
  )
}

// Reviews of the logged-in customer: products waiting for a review,
// and the reviews already written. Each product is separate.
export default async function CustomerReviewsPage({ params }) {
  const store = await getStoreBySlug(params.slug)
  if (!store) notFound()

  const customer = await getCurrentCustomer(store.id)
  if (!customer) return null

  const [items, reviews] = await Promise.all([
    getReviewableItems(store.id, customer.id),
    getCustomerReviews(store.id, customer.id),
  ])

  return (
    <>
      <div className="cdash-card">
        <h1 className="cdash-title">Reviews</h1>
        <p className="cdash-text">
          You can review a product after its order is delivered. Each product has
          its own review.
        </p>
      </div>

      <div className="cdash-card">
        <h2 className="cdash-subtitle">Waiting for your review</h2>

        {items.length ? (
          <div className="cdash-review-list">
            {items.map((item) => (
              <div key={item.productId} className="cdash-review-item">
                <div className="cdash-review-head">
                  {item.imageUrl ? (
                    <img
                      className="cdash-thumb"
                      src={item.imageUrl}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="cdash-thumb is-empty" />
                  )}
                  <div>
                    <Link
                      className="cdash-link"
                      href={`/store/${store.slug}/product/${item.productId}`}
                    >
                      {item.name}
                    </Link>
                    <p className="cdash-muted">
                      Order #{item.orderNumber}
                      {item.variant ? ` · ${item.variant}` : ''}
                    </p>
                  </div>
                </div>

                <ReviewForm storeSlug={store.slug} productId={item.productId} />
              </div>
            ))}
          </div>
        ) : (
          <p className="cdash-text">No delivered product is waiting for a review.</p>
        )}
      </div>

      <div className="cdash-card">
        <h2 className="cdash-subtitle">My reviews</h2>

        {reviews.length ? (
          <div className="cdash-review-list">
            {reviews.map((review) => (
              <div key={review.id} className="cdash-review-item">
                <div className="cdash-review-head">
                  {review.product.imageUrl ? (
                    <img
                      className="cdash-thumb"
                      src={review.product.imageUrl}
                      alt={review.product.name}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="cdash-thumb is-empty" />
                  )}
                  <div>
                    <Link
                      className="cdash-link"
                      href={`/store/${store.slug}/product/${review.product.id}`}
                    >
                      {review.product.name}
                    </Link>
                    <p className="cdash-muted">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
                <Stars rating={review.rating} />
                {review.comment ? <p className="cdash-text">{review.comment}</p> : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="cdash-text">You have not written a review yet.</p>
        )}
      </div>
    </>
  )
}
