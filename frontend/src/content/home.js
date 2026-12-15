/*
 * Homepage copy and images — edit everything here; no component changes needed.
 *  - Photos: put files in frontend/public/images/ and set `image: '/images/name.jpg'` (null keeps the placeholder).
 *  - `price: null` hides a price. `note: null` hides the weekend note.
 *  - Contact details and the WhatsApp number live in src/config/site.js.
 * PLACEHOLDER: dish names, descriptions and the story below are sample text — replace with your real content.
 */
export const HOME = {
  hero: {
    eyebrow: 'রবিবারের দুপুর',
    title: 'The taste of a Bengali Sunday lunch',
    text: 'Traditional home-cooked Bengali food, brought to your table.',
    image: null,
  },
  highlights: {
    eyebrow: 'আমাদের হেঁশেল থেকে',
    title: 'From our kitchen',
    text: 'A few dishes we love to cook.',
    items: [
      { title: 'Dish name', text: 'One or two lines about this dish.', price: null, image: null, motif: 'handi', tone: 'terracotta' },
      { title: 'Dish name', text: 'One or two lines about this dish.', price: null, image: null, motif: 'leaf', tone: 'forest' },
      { title: 'Dish name', text: 'One or two lines about this dish.', price: null, image: null, motif: 'bowl', tone: 'mustard' },
    ],
  },
  weekend: {
    eyebrow: 'সপ্তাহান্তের বিশেষ',
    title: 'This weekend’s special',
    text: 'A preview of what’s on the table this weekend.',
    note: null,
    items: [
      { title: 'Special dish name', text: 'A short description of the dish.', price: null, image: null, motif: 'handi' },
      { title: 'Special dish name', text: 'A short description of the dish.', price: null, image: null, motif: 'bowl' },
      { title: 'Special dish name', text: 'A short description of the dish.', price: null, image: null, motif: 'leaf' },
    ],
  },
  story: {
    eyebrow: 'আমাদের গল্প',
    title: 'A table laid for Sunday',
    image: null,
    paragraphs: [
      'In a Bengali home, Sunday lunch is the meal the whole week leans towards: a long table, familiar flavours and no one in a hurry.',
      'Didar Hensel is our way of bringing that feeling to your table.',
    ],
  },
  catering: {
    eyebrow: 'অনুষ্ঠানের রান্না',
    title: 'Cooking for a celebration?',
    text: 'Tell us about your occasion on WhatsApp.',
    cta: 'Enquire about catering',
    message: "Hello Didar Hensel, I'd like to ask about catering for an occasion.",
  },
  order: {
    title: 'Ready to order?',
    text: 'Message us on WhatsApp to place your order.',
  },
}
