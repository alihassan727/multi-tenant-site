// Promise.allSettled wrappers. A failed query is returned as { ok: false }
// instead of throwing, so one broken card cannot blank the whole page.
// Success returns { ok: true, data }.

export async function settleOne(promise) {
  const [result] = await Promise.allSettled([promise])

  return result.status === 'fulfilled'
    ? { ok: true, data: result.value }
    : { ok: false, data: null }
}

export async function settleAll(promises) {
  const results = await Promise.allSettled(promises)

  return results.map((result) =>
    result.status === 'fulfilled'
      ? { ok: true, data: result.value }
      : { ok: false, data: null }
  )
}
