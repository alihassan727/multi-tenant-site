import Link from 'next/link'
import AdDeleteButton from './AdDeleteButton'
import CardError from '../Shimmer/CardError'
import { requireStore } from '../../backend/store/require-store'
import { getAds } from '../../backend/ad/get-ads'
import { settleOne } from '../../backend/settle'
import Pagination from '../../shared/Pagination/Pagination'
import { paginate, readPage } from '../../backend/pagination'
import './Ads.css'

export default async function AdsPage({ searchParams }) {
  const { store } = await requireStore()

  // Only this store's ads: the helper filters by storeId.
  const result = await settleOne(getAds(store.id))
  const ads = result.ok ? result.data : []
  const paged = paginate(ads, readPage(searchParams), 8)

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Advertisements</h1>
        <p className="dash-sub">
          Banners for your home page: an offer, a notice, or a link.
        </p>
      </header>

      <div className="ads-head">
        <p className="ads-count">
          {!result.ok
            ? ''
            : ads.length === 1
              ? '1 advertisement'
              : `${ads.length} advertisements`}
        </p>
        <Link className="dash-button dash-button-primary" href="/dashboard/ads/new">
          Add advertisement
        </Link>
      </div>

      {!result.ok ? (
        <div className="ads-empty">
          <CardError title="Could not load advertisements." />
        </div>
      ) : ads.length ? (
        <>
        <ul className="ads-list">
          {paged.items.map((ad) => (
            <li className="ads-row" key={ad.id}>
              {ad.imageUrl ? (
                <img
                  className="ads-thumb"
                  src={ad.imageUrl}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="ads-thumb is-empty" />
              )}

              <div className="ads-body">
                <p className="ads-title">{ad.title}</p>
                {ad.text ? <p className="ads-text">{ad.text}</p> : null}
                {ad.linkUrl ? (
                  <p className="ads-link-line">Links to: {ad.linkUrl}</p>
                ) : null}
              </div>

              <div className="ads-actions">
                <span className={`ads-state ${ad.isActive ? 'is-on' : 'is-off'}`}>
                  {ad.isActive ? 'Live' : 'Hidden'}
                </span>
                <Link className="ads-link" href={`/dashboard/ads/${ad.id}/edit`}>
                  Edit
                </Link>
                <AdDeleteButton id={ad.id} />
              </div>
            </li>
          ))}
        </ul>

        <Pagination
          page={paged.page}
          pages={paged.pages}
          total={paged.total}
          from={paged.from}
          to={paged.to}
          basePath="/dashboard/ads"
          searchParams={searchParams}
        />
        </>
      ) : (
        <div className="ads-empty">
          <p className="ads-empty-title">No advertisements yet</p>
          <p className="ads-empty-text">
            Add one to show a banner on your home page.
          </p>
        </div>
      )}
    </>
  )
}
