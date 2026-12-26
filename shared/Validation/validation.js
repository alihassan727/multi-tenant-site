import { z } from 'zod'
import { toast } from 'sonner'

// Shared Zod helpers for the forms of the whole site.

const HTTP_URL = /^https?:\/\/.+/i

// Unique key for a dynamic form row.
// crypto.randomUUID only exists on HTTPS (and localhost), so plain HTTP
// deployments use a timestamp + random number instead.
export function newRowKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

// Optional text that must be an uploaded http(s) link when it is not empty.
export function optionalHttpUrl(message) {
  return z
    .string()
    .trim()
    .refine((value) => !value || HTTP_URL.test(value), message)
}

// Optional link that must be a site path ("/page") or an http(s) link.
// "//host" and "/\\host" are blocked because browsers open them as another site.
export function optionalSafeHref(message) {
  return z
    .string()
    .trim()
    .refine(
      (value) =>
        !value ||
        HTTP_URL.test(value) ||
        (value.startsWith('/') &&
          !value.startsWith('//') &&
          !value.startsWith('/\\')),
      message
    )
}

// Optional email: empty is fine, but typed text must look like an email.
export function optionalEmail(message) {
  return z
    .string()
    .trim()
    .refine(
      (value) => !value || z.email().safeParse(value).success,
      message
    )
}

// Required email field. z.email() does the format check with Zod's own rule.
export function requiredEmail() {
  return z
    .string()
    .trim()
    .min(1, 'Please enter your email.')
    .pipe(z.email('Enter a valid email address.'))
}

// Rules for a new account password: 8+ characters, a letter and a number.
export function strongPassword() {
  return z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .regex(/[A-Za-z]/, 'Password must include a letter.')
    .regex(/\d/, 'Password must include a number.')
}

// Whole number typed in a text/number box.
export function wholeNumber(message) {
  return z
    .string()
    .trim()
    .refine((value) => /^\d+$/.test(value), message)
}

// Walks a react-hook-form errors object and returns the first message.
export function firstErrorMessage(errors) {
  return allErrorMessages(errors)[0] || ''
}

// Walks a react-hook-form errors object and returns every unique message.
export function allErrorMessages(errors) {
  const messages = []

  function walk(entry) {
    if (!entry || typeof entry !== 'object') return

    if (typeof entry.message === 'string' && entry.message) {
      if (!messages.includes(entry.message)) messages.push(entry.message)
      return
    }

    for (const key of Object.keys(entry)) {
      walk(entry[key])
    }
  }

  walk(errors)
  return messages
}

// Shows the form errors as a toast. Use it as the second argument of
// handleSubmit: the first message is the title, the rest go below it.
// Each field also shows its own error under the input.
export function onInvalid(errors) {
  const messages = allErrorMessages(errors)

  if (messages.length === 0) {
    toast.error('Please check the form.')
    return
  }

  if (messages.length === 1) {
    toast.error(messages[0])
    return
  }

  const [first, ...rest] = messages
  toast.error(first, { description: rest.join(' ') })
}
