/*
 * "Our Story" page (/about) — all copy and photographs are edited here.
 *
 * text: null  -> the page shows a marked "To be added" box with the prompt.
 * src: null   -> the page shows a labelled photo space. To fill it, put the file in
 *                frontend/public/images/ and set src: '/images/file.jpg'.
 * name: null  -> the page shows "Her name, to be added".
 * Please add only what is true, ideally in her own words.
 */
export const STORY = {
  name: null, // her name, or what the family calls her

  hero: {
    titleBn: 'যাঁর হাতে আমাদের হেঁশেল',
    title: 'Meet the woman behind our kitchen',
    lede: 'She is our aunt, more than seventy years old, and the heart of Didar Hensel.',
    intro: null,
    introPrompt: 'Who she is to the family, in two or three sentences.',
    portrait: { src: null, alt: 'Portrait of our aunt', label: 'Her portrait', hint: 'Upright photo, 4:5, soft daylight' },
  },

  hands: {
    eyebrow: 'তাঁর হাত',
    title: 'Her hands',
    intro: 'Much of home cooking is in the hands: cleaning, cutting, grinding, stirring, serving.',
    text: null,
    prompt: 'What her hands do in the kitchen that the family notices.',
    photos: [
      { src: null, alt: 'Our aunt preparing ingredients', label: 'Preparing', hint: 'Cutting or cleaning ingredients' },
      { src: null, alt: 'Our aunt at the stove', label: 'Cooking', hint: 'Stirring or seasoning at the stove' },
      { src: null, alt: 'Our aunt serving food', label: 'Serving', hint: 'Placing food on a plate' },
    ],
  },

  traditions: {
    title: 'Her cooking traditions',
    intro: 'Three familiar parts of a Bengali kitchen, and room for her own way with each.',
    // Keep only the items that are truly part of her kitchen.
    items: [
      { bn: 'শিল-নোড়া', en: 'The grinding stone', about: 'Used for grinding mustard and spice pastes by hand.', note: null, photo: { src: null, alt: 'Grinding stone', label: 'Grinding stone', hint: 'Square photo' } },
      { bn: 'পাঁচফোড়ন', en: 'Five-spice tempering', about: 'Five whole spices crackled in hot oil.', note: null, photo: { src: null, alt: 'Five-spice tempering', label: 'Spices', hint: 'Square photo' } },
      { bn: 'হাঁড়ি', en: 'The cooking pot', about: 'The deep pot in which rice is often cooked.', note: null, photo: { src: null, alt: 'Cooking pot', label: 'Her pot', hint: 'Square photo' } },
    ],
    notePrompt: 'How she uses it, in her words',
  },

  recipes: {
    eyebrow: 'পারিবারিক রান্না',
    title: 'Family recipes',
    intro: 'Three places for dishes from her kitchen, each with her own words about it.',
    items: [1, 2, 3].map((n) => ({
      id: `recipe-${n}`,
      title: null,
      note: null,
      photo: { src: null, alt: `Family recipe ${n}`, label: `Recipe photo ${n}`, hint: 'Landscape photo, 4:3' },
    })),
    titlePrompt: 'Name of the dish',
    notePrompt: 'Who it is cooked for, when, and what she takes care over. No need to give away the recipe.',
  },

  philosophy: {
    title: 'What a home-cooked meal means to her',
    quote: null,
    quotePrompt: 'Her belief about feeding people, in her own words (Bengali is welcome).',
    questions: [
      { heading: 'Ingredients', text: null, prompt: 'How she chooses what to cook.' },
      { heading: 'Time', text: null, prompt: 'What she will not hurry.' },
      { heading: 'The table', text: null, prompt: 'How she likes people to be served.' },
    ],
  },

  message: {
    title: 'A message from her',
    paragraphs: null, // array of strings, e.g. ['First paragraph.', 'Second paragraph.']
    prompt: 'A short letter to the people who will eat her food. Record her speaking, then write it down as she said it.',
    photo: { src: null, alt: 'Our aunt at home', label: 'Her at home', hint: 'A relaxed, candid photo, 4:5' },
  },

  meal: {
    title: 'The order of a Bengali meal',
    intro: 'For context: a traditional Bengali lunch often travels from bitter to sweet, and every family does it a little differently.',
    courses: [
      { bn: 'তেতো', en: 'Something bitter', about: 'Shukto or a little bitter gourd, to wake the appetite.', family: null },
      { bn: 'ডাল ও ভাজা', en: 'Dal and fries', about: 'Poured over hot rice, with something crisp beside it.', family: null },
      { bn: 'তরকারি', en: 'Vegetables', about: 'Seasonal vegetables, cooked patiently.', family: null },
      { bn: 'মাছ-মাংস', en: 'Fish or meat', about: 'Often the centre of the meal.', family: null },
      { bn: 'চাটনি', en: 'Chutney', about: 'Sweet and sour, to clear the palate.', family: null },
      { bn: 'মিষ্টি', en: 'Something sweet', about: 'Doi, payesh or a sweet to finish.', family: null },
    ],
  },

  closing: {
    bn: 'আসুন, খেতে বসুন',
    title: 'Come and taste her cooking',
    text: 'Browse the menu, or send us a message to order.',
  },
}
