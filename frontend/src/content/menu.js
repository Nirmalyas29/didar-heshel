/*
 * Menu data — the single source for the Menu page. Shaped so an admin panel / API can replace it later
 * (same fields, loaded from a service instead of imported).
 *
 * SAMPLE DATA: every dish below is a placeholder (`sample: true`). Dish names, descriptions, the weekend-special
 * flags and availability are NOT real business information. Replace them from Admin → Menu.
 *
 * dish fields
 *   id            unique, stable string
 *   categoryId    one of categories[].id
 *   nameBn/nameEn names shown on the card
 *   description   one short line
 *   price         number, or null to show "Price to be announced"   (never invented here)
 *   availability  'available' | 'limited' | 'soldOut' | 'tbc'        (see AVAILABILITY)
 *   image         '/images/file.jpg' from frontend/public/images, or null for the placeholder
 *   weekendSpecial true to also feature the dish in the Weekend Specials section
 *   sample        true while the dish is placeholder data
 */
export const MENU = {
  hero: {
    buttonLabel: 'Check menu', // opens the popup slideshow of the menu photos below
    alt: 'A Bengali meal from the Didar Heshel kitchen',
    photos: [], // [{ image }] in order; shown only in the "Check menu" popup, uploaded from Admin → Menu
  },
  meta: {
    currencySymbol: '₹', // only used once a dish has a price
    eyebrow: 'আমাদের মেনু', // small Bengali line above the /menu heading
    weekendEyebrow: 'সপ্তাহান্তের বিশেষ', // the weekend band on the menu page
  },
  fullMenu: {
    buttonLabel: 'Download full menu',
    pages: [], // [{ image }] in order; uploaded from Admin → Menu → Full menu download
  },
  categories: [
    { id: 'rice', name: 'Rice & Thalis', nameBn: 'ভাত ও থালি', motif: 'bowl', tone: 'mustard' },
    { id: 'fish', name: 'Fish', nameBn: 'মাছ', motif: 'handi', tone: 'terracotta' },
    { id: 'meat', name: 'Chicken & Meat', nameBn: 'মুরগি ও মাংস', motif: 'handi', tone: 'clay' },
    { id: 'veg', name: 'Vegetarian', nameBn: 'নিরামিষ', motif: 'leaf', tone: 'forest' },
    { id: 'snacks', name: 'Snacks', nameBn: 'স্ন্যাকস', motif: 'leaf', tone: 'mustard' },
    { id: 'desserts', name: 'Desserts', nameBn: 'মিষ্টি', motif: 'bowl', tone: 'terracotta' },
  ],
  dishes: [
    { id: 'sample-thali', categoryId: 'rice', nameBn: 'বাঙালি থালি', nameEn: 'Bengali Thali', description: 'A sample thali description.' },
    { id: 'sample-pulao', categoryId: 'rice', nameBn: 'বাসন্তী পোলাও', nameEn: 'Basanti Pulao', description: 'Fragrant yellow rice, sample text.' },
    { id: 'sample-ilish', categoryId: 'fish', nameBn: 'সর্ষে ইলিশ', nameEn: 'Shorshe Ilish', description: 'Hilsa in mustard, sample text.', weekendSpecial: true },
    { id: 'sample-chingri', categoryId: 'fish', nameBn: 'চিংড়ি মালাইকারি', nameEn: 'Chingri Malaikari', description: 'Prawns in coconut milk, sample text.' },
    { id: 'sample-kosha', categoryId: 'meat', nameBn: 'কষা মাংস', nameEn: 'Kosha Mangsho', description: 'Slow-cooked mutton, sample text.', weekendSpecial: true },
    { id: 'sample-jhol', categoryId: 'meat', nameBn: 'মুরগির ঝোল', nameEn: 'Murgir Jhol', description: 'Light chicken curry, sample text.' },
    { id: 'sample-shukto', categoryId: 'veg', nameBn: 'শুক্তো', nameEn: 'Shukto', description: 'Bittersweet vegetable stew, sample text.' },
    { id: 'sample-dal', categoryId: 'veg', nameBn: 'ছোলার ডাল', nameEn: 'Cholar Dal', description: 'Bengal gram dal, sample text.' },
    { id: 'sample-fishfry', categoryId: 'snacks', nameBn: 'ফিশ ফ্রাই', nameEn: 'Fish Fry', description: 'Crumb-fried fish, sample text.' },
    { id: 'sample-chop', categoryId: 'snacks', nameBn: 'মোচার চপ', nameEn: 'Mochar Chop', description: 'Banana-blossom cutlet, sample text.' },
    { id: 'sample-doi', categoryId: 'desserts', nameBn: 'মিষ্টি দই', nameEn: 'Mishti Doi', description: 'Sweetened set yoghurt, sample text.' },
    { id: 'sample-payesh', categoryId: 'desserts', nameBn: 'পায়েস', nameEn: 'Payesh', description: 'Rice pudding, sample text.', weekendSpecial: true },
  ].map((dish) => ({ price: null, availability: 'tbc', image: null, weekendSpecial: false, sample: true, ...dish })),
}

export const AVAILABILITY = {
  available: 'Available',
  limited: 'Limited',
  soldOut: 'Sold out',
  tbc: 'Availability to be confirmed',
}
