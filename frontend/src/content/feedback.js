/*
 * Guest feedback — the default for the feedback panel above the footer. Edited from Admin → Guest feedback.
 * Deliberately ships with no reviews: invented testimonials must never appear on a real site, so the panel
 * stays hidden until the admin adds genuine feedback.
 *
 *   heading            small Bengali line + title
 *   summary.overall    rating out of 5 to display, or null to use the average of the items
 *   summary.count      number of reviews to display, or null to use the number of items
 *   items[]            { id, name, place, rating 1–5, text }
 */
export const FEEDBACK = {
  heading: { eyebrow: 'অতিথিদের কথা', title: 'What our guests say' },
  summary: { overall: null, count: null },
  items: [],
}
