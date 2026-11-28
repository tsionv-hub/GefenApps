// The game's card pairs. Each pair = one question card + one answer (picture) card.
// To add a pair: copy one block, change the text, and keep `id` unique.
const CARD_PAIRS = [
  {
    id: 'ben-gurion',
    question: 'מי הכריז על הקמת מדינת ישראל?',
    answer: 'דוד בן גוריון',
    picture: '📢', // flag emojis don't render on Windows
  },
  {
    id: 'moshe',
    question: 'מי הוציא את בני ישראל ממצרים?',
    answer: 'משה רבנו',
    picture: '📜',
  },
  {
    id: 'herzl',
    question: 'מי חלם על מדינה ליהודים ואמר "אם תרצו, אין זו אגדה"?',
    answer: 'בנימין זאב הרצל',
    picture: '💭',
  },
  {
    id: 'king-david',
    question: 'מי ניצח את גוליית עם קלע ואבן?',
    answer: 'דוד המלך',
    picture: '👑',
  },
];
