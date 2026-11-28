// The game's card pairs. Each pair = one question card + one answer (picture) card.
// To add a pair: copy one block, change the text, put a picture in img/ and keep `id` unique.
// Picture sources and licenses are listed in img/CREDITS.md.
const CARD_PAIRS = [
  {
    id: 'ben-gurion',
    question: 'מי הכריז על הקמת המדינה, ובסוף חייו עבר לגור בקיבוץ שדה בוקר בנגב?',
    answer: 'דוד בן גוריון',
    image: 'img/ben-gurion.jpg',
  },
  {
    id: 'herzl',
    question: 'מי כתב את הספר "מדינת היהודים" וכינס את הקונגרס הציוני הראשון בבאזל?',
    answer: 'בנימין זאב הרצל',
    image: 'img/herzl.jpg',
  },
  {
    id: 'moshe',
    question: 'מי קיבל את לוחות הברית בהר סיני?',
    answer: 'משה רבנו',
    image: 'img/moshe.jpg',
  },
  {
    id: 'golda',
    question: 'מי הייתה האישה הראשונה שכיהנה כראש ממשלת ישראל?',
    answer: 'גולדה מאיר',
    image: 'img/golda.jpg',
  },
  {
    id: 'ben-yehuda',
    question: 'מי כתב מילון ענק והחזיר את העברית להיות שפה מדוברת?',
    answer: 'אליעזר בן יהודה',
    image: 'img/ben-yehuda.jpg',
  },
  {
    id: 'king-david',
    question: 'מי כבש את ירושלים והפך אותה לבירת הממלכה?',
    answer: 'דוד המלך',
    image: 'img/king-david.jpg',
  },
  {
    id: 'hannah-szenes',
    question: 'מי הייתה הצנחנית שכתבה את השיר "אלי, אלי, שלא ייגמר לעולם"?',
    answer: 'חנה סנש',
    image: 'img/hannah-szenes.jpg',
  },
  {
    id: 'yehuda-maccabi',
    question: 'מי הוביל את המרד נגד היוונים, שבזכותו חוגגים את חנוכה?',
    answer: 'יהודה המכבי',
    image: 'img/yehuda-maccabi.jpg',
  },
  {
    id: 'rachel',
    question: 'מי הייתה המשוררת שכתבה שירים על הכנרת וקבורה על שפת הכנרת?',
    answer: 'רחל המשוררת',
    image: 'img/rachel.jpg',
  },
  {
    id: 'rabin',
    question: 'מי היה הרמטכ"ל במלחמת ששת הימים, ואחר כך ראש הממשלה וזוכה פרס נובל לשלום?',
    answer: 'יצחק רבין',
    image: 'img/rabin.jpg',
  },
];
