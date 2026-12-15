/* Feedback panel logic — pure, so it is unit-tested in tests/feedback.test.js. */

/** Only complete entries are shown: a name, some words and a 1–5 rating. */
export const visibleFeedback = (feedback) =>
  (feedback?.items ?? []).filter((i) => i?.name && i?.text && Number.isFinite(i.rating) && i.rating >= 1 && i.rating <= 5)

/** The big "4.8 / 5" figure: the admin's number if set, otherwise the average of what is shown. */
export function ratingSummary(feedback) {
  const items = visibleFeedback(feedback)
  const average = items.length ? items.reduce((sum, i) => sum + i.rating, 0) / items.length : null
  const overall = feedback?.summary?.overall ?? average
  return {
    overall: overall == null ? null : Math.round(overall * 10) / 10,
    count: feedback?.summary?.count ?? items.length,
  }
}
