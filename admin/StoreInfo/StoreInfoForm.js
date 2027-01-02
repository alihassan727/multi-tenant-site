'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { saveStoreProfile } from '../../backend/store/save-store-profile'
import { useFormLock } from '../../shared/SubmitLock/useSubmitLock'
import { onInvalid, optionalEmail } from '../../shared/Validation/validation'

// Same rules as the server (backend/store/profile-input.js).
const PLATFORM_HOSTS = {
  facebookUrl: ['facebook.com'],
  instagramUrl: ['instagram.com'],
  tiktokUrl: ['tiktok.com'],
  youtubeUrl: ['youtube.com', 'youtu.be'],
  xUrl: ['x.com', 'twitter.com'],
}

function platformUrl(hosts, message) {
  return z
    .string()
    .trim()
    .refine((value) => {
      if (!value) return true
      try {
        const url = new URL(value)
        if (url.protocol !== 'https:') return false
        const host = url.hostname.toLowerCase()
        return hosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))
      } catch {
        return false
      }
    }, message)
}

const schema = z.object({
  aboutText: z
    .string()
    .trim()
    .max(5000, 'About text must be 5000 characters or fewer.'),
  contactEmail: optionalEmail('Enter a valid email address.'),
  contactPhone: z
    .string()
    .trim()
    .max(30, 'Phone number must be 30 characters or fewer.'),
  whatsappNumber: z
    .string()
    .trim()
    .refine(
      (value) => !value || /^\d{7,15}$/.test(value.replace(/[\s+\-()]/g, '')),
      'Enter a valid WhatsApp number (digits, 7 to 15).'
    ),
  address: z.string().trim().max(300, 'Address must be 300 characters or fewer.'),
  facebookUrl: platformUrl(PLATFORM_HOSTS.facebookUrl, 'Enter a valid https://facebook.com link.'),
  instagramUrl: platformUrl(PLATFORM_HOSTS.instagramUrl, 'Enter a valid https://instagram.com link.'),
  tiktokUrl: platformUrl(PLATFORM_HOSTS.tiktokUrl, 'Enter a valid https://tiktok.com link.'),
  youtubeUrl: platformUrl(PLATFORM_HOSTS.youtubeUrl, 'Enter a valid https://youtube.com link.'),
  xUrl: platformUrl(PLATFORM_HOSTS.xUrl, 'Enter a valid https://x.com link.'),
})

export default function StoreInfoForm({ profile }) {
  const router = useRouter()
  const lock = useFormLock()

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      aboutText: profile.aboutText || '',
      contactEmail: profile.contactEmail || '',
      contactPhone: profile.contactPhone || '',
      whatsappNumber: profile.whatsappNumber || '',
      address: profile.address || '',
      facebookUrl: profile.facebookUrl || '',
      instagramUrl: profile.instagramUrl || '',
      tiktokUrl: profile.tiktokUrl || '',
      youtubeUrl: profile.youtubeUrl || '',
      xUrl: profile.xUrl || '',
    },
  })

  async function onSubmit(values) {
    if (!lock.tryLock()) return

    const result = await saveStoreProfile(values)
    lock.release()
    if (!result || !result.ok) {
      toast.error((result && result.error) || 'Could not save store info.')
      return
    }

    toast.success('Store info saved.')
    router.refresh()
  }

  return (
    <form
      noValidate
      className="store-form-card storeinfo-form"
      onSubmit={handleSubmit(onSubmit, onInvalid)}
    >
      <div className="store-form-field">
        <label className="store-form-label" htmlFor="aboutText">
          About your store <span className="store-form-optional">(optional)</span>
        </label>
        <textarea
          id="aboutText"
          className="store-form-textarea"
          rows={6}
          maxLength={5000}
          placeholder="Tell customers who you are and what you sell."
          {...register('aboutText')}
        />
        <p className="store-form-hint">Shown on the About Us page of your storefront.</p>
      </div>

      <div className="storeinfo-row">
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="contactEmail">
            Contact email <span className="store-form-optional">(optional)</span>
          </label>
          <input
            id="contactEmail"
            className="store-form-input"
            type="email"
            placeholder="shop@example.com"
            {...register('contactEmail')}
          />
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="contactPhone">
            Contact phone <span className="store-form-optional">(optional)</span>
          </label>
          <input
            id="contactPhone"
            className="store-form-input"
            type="tel"
            placeholder="03001234567"
            {...register('contactPhone')}
          />
        </div>
      </div>

      <div className="storeinfo-row">
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="whatsappNumber">
            WhatsApp number <span className="store-form-optional">(optional)</span>
          </label>
          <input
            id="whatsappNumber"
            className="store-form-input"
            type="tel"
            placeholder="923001234567"
            {...register('whatsappNumber')}
          />
          <p className="store-form-hint">
            Digits only, with country code. Example: 923001234567.
          </p>
        </div>

        <div className="store-form-field">
          <label className="store-form-label" htmlFor="address">
            Address <span className="store-form-optional">(optional)</span>
          </label>
          <input
            id="address"
            className="store-form-input"
            type="text"
            placeholder="Shop address"
            {...register('address')}
          />
        </div>
      </div>

      <p className="storeinfo-heading">Social links</p>
      <p className="store-form-hint storeinfo-hint">
        Full https:// links only. Empty fields are hidden on the storefront.
      </p>

      <div className="storeinfo-row">
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="facebookUrl">Facebook</label>
          <input
            id="facebookUrl"
            className="store-form-input"
            type="url"
            placeholder="https://facebook.com/yourpage"
            {...register('facebookUrl')}
          />
        </div>
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="instagramUrl">Instagram</label>
          <input
            id="instagramUrl"
            className="store-form-input"
            type="url"
            placeholder="https://instagram.com/yourpage"
            {...register('instagramUrl')}
          />
        </div>
      </div>

      <div className="storeinfo-row">
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="tiktokUrl">TikTok</label>
          <input
            id="tiktokUrl"
            className="store-form-input"
            type="url"
            placeholder="https://tiktok.com/@yourpage"
            {...register('tiktokUrl')}
          />
        </div>
        <div className="store-form-field">
          <label className="store-form-label" htmlFor="youtubeUrl">YouTube</label>
          <input
            id="youtubeUrl"
            className="store-form-input"
            type="url"
            placeholder="https://youtube.com/@yourchannel"
            {...register('youtubeUrl')}
          />
        </div>
      </div>

      <div className="store-form-field">
        <label className="store-form-label" htmlFor="xUrl">X (Twitter)</label>
        <input
          id="xUrl"
          className="store-form-input"
          type="url"
          placeholder="https://x.com/yourpage"
          {...register('xUrl')}
        />
      </div>

      <button className="store-form-button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save store info'}
      </button>
    </form>
  )
}
