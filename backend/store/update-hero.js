'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '../prisma'
import { getCurrentUser } from '../auth/get-current-user'
import { isOwnBucketImage } from '../storage/image-url'

function isHttpUrl(value) {
  return /^https?:\/\/[^\s]+$/i.test(value)
}

// A button link can be a full URL or a path inside the site.
// "//host" and "/\\host" are blocked: the browser treats them as another site.
function isSafeHref(value) {
  if (isHttpUrl(value)) return true
  return (
    value.startsWith('/') &&
    !value.startsWith('//') &&
    !value.startsWith('/\\')
  )
}

// Saves the home page hero of the logged-in owner's store.
// Empty fields save as null, and the storefront then shows a plain header.
// Returns { ok: true } or { ok: false, error }.
export async function updateHero(input) {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Please login first.' }

  const title = String((input && input.title) || '').trim()
  const subtitle = String((input && input.subtitle) || '').trim()
  const imageUrl = String((input && input.imageUrl) || '').trim()
  const buttonLabel = String((input && input.buttonLabel) || '').trim()
  const buttonHref = String((input && input.buttonHref) || '').trim()

  if (title.length > 60) {
    return { ok: false, error: 'The title must be 60 characters or fewer.' }
  }
  if (subtitle.length > 160) {
    return { ok: false, error: 'The subtitle must be 160 characters or fewer.' }
  }
  if (imageUrl && !isOwnBucketImage(imageUrl)) {
    return { ok: false, error: 'Upload a hero image first.' }
  }
  if (buttonLabel.length > 40) {
    return { ok: false, error: 'The button text must be 40 characters or fewer.' }
  }
  if (buttonHref && !isSafeHref(buttonHref)) {
    return { ok: false, error: 'The button link must start with / or http.' }
  }
  if (buttonLabel && !buttonHref) {
    return { ok: false, error: 'Add a link for the button, or clear its text.' }
  }

  const store = await prisma.store.findUnique({
    where: { ownerId: user.id },
  })
  if (!store) return { ok: false, error: 'Store not found.' }

  // A button needs both a text and a link, so save them together or not at all.
  const hasButton = Boolean(buttonLabel && buttonHref)

  try {
    await prisma.store.update({
      where: { id: store.id },
      data: {
        heroTitle: title || null,
        heroSubtitle: subtitle || null,
        heroImageUrl: imageUrl || null,
        heroButtonLabel: hasButton ? buttonLabel : null,
        heroButtonHref: hasButton ? buttonHref : null,
      },
    })
  } catch (error) {
    console.error('updateHero failed:', error)
    return { ok: false, error: 'Could not save the home page. Please try again.' }
  }

  revalidatePath('/dashboard/customize')
  revalidatePath('/dashboard')
  revalidatePath(`/store/${store.slug}`)

  return { ok: true }
}
