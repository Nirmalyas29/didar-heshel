/*
 * "Our Story" page (/about) — all copy and photographs are edited here.
 *
 * null = not yet known. The page shows a marked placeholder with the prompt beside it.
 * Replace null with your own text, or with an image path such as '/images/aunt.jpg'
 * (put files in frontend/public/images/). Please add only what is true.
 */
export const STORY = {
  hero: {
    titleBn: 'আমাদের কথা',
    title: 'Our Story',
    lede: 'At the heart of Didar Heshel is our aunt, more than seventy years old, and the home cooking she knows so well.',
    portrait: { src: null, alt: 'Our aunt', prompt: 'A portrait of our aunt, in soft daylight (upright photo)' },
    name: null, // her name, or what the family calls her
  },

  aunt: {
    title: 'The one in the kitchen',
    intro:
      'Some cooking is learnt from books. The kind we love best comes from years at the stove: knowing by smell when the spices are ready, and by sound when the oil is hot.',
    fields: [
      { prompt: 'Who she is to the family, in two or three sentences.', text: null },
      { prompt: 'How and when she began cooking. Use her own account.', text: null },
    ],
    quote: null, // her exact words
    quotePrompt: 'Something she often says while cooking, in her own words (Bengali is welcome).',
  },

  handsPhoto: { src: null, alt: 'Our aunt cooking', prompt: 'Her hands at work: grinding, chopping or stirring (wide photo)' },

  meal: {
    title: 'A meal, in its proper order',
    intro: 'A traditional Bengali lunch often travels from bitter to sweet. Each stop has its place, and every family cooks it a little differently.',
    courses: [
      { bn: 'তেতো', en: 'Something bitter', about: 'Shukto or a little bitter gourd, to wake the appetite.', family: null },
      { bn: 'ডাল ও ভাজা', en: 'Dal and fries', about: 'Poured over hot rice, with something crisp beside it.', family: null },
      { bn: 'তরকারি', en: 'Vegetables', about: 'Seasonal vegetables, cooked patiently.', family: null },
      { bn: 'মাছ-মাংস', en: 'Fish or meat', about: 'The dish the table has been waiting for.', family: null },
      { bn: 'চাটনি', en: 'Chutney', about: 'Sweet and sour, to clear the palate.', family: null },
      { bn: 'মিষ্টি', en: 'Something sweet', about: 'Doi, payesh or a sweet to finish.', family: null },
    ],
    familyPrompt: 'What she makes for this course',
  },

  household: {
    title: 'Things a Bengali kitchen remembers',
    intro: 'Small, familiar things found in many of our homes.',
    items: [
      { bn: 'শিল-নোড়া', en: 'The grinding stone', about: 'For mustard and spice pastes, ground by hand.', src: null, motif: 'leaf', note: null },
      { bn: 'পাঁচফোড়ন', en: 'Five-spice tempering', about: 'Five whole spices crackling in hot oil.', src: null, motif: 'bowl', note: null },
      { bn: 'হাঁড়ি', en: 'The rice pot', about: 'The pot that feeds everyone who sits down.', src: null, motif: 'handi', note: null },
    ],
    notePrompt: 'Her memory of it',
  },

  closing: {
    bn: 'আসুন, খেতে বসুন',
    title: 'Come, sit down to eat',
    text: 'See what is cooking, or send us a message to order.',
  },
}
