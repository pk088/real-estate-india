// Stops sellers from putting contact details in listing text, so buyers must go through the admin.
const DIGIT_WORDS = 'zero|one|two|three|four|five|six|seven|eight|nine|oh';

const PATTERNS = [
  [/[\w.+-]+\s*(@|\(at\)|\[at\]|\sat\s)\s*[\w-]+\s*(\.|\(dot\)|\[dot\]|\sdot\s)\s*\w{2,}/i, 'an email address'],
  [/(https?:\/\/|www\.)\S+/i, 'a web link'],
  [/\b[a-z0-9-]+\.(com|in|co|net|org|io|app|me)\b/i, 'a web link'],
  [/(?:\d[\s\-.,()+_/]*){10,}/, 'a phone number'],
  [new RegExp(`(?:\\b(?:${DIGIT_WORDS})\\b[\\s\\-,.]*){7,}`, 'i'), 'a phone number'],
  [/\b(whats\s*app|telegram|signal|call\s+me|contact\s+me|dm\s+me|text\s+me)\b/i, 'a request to contact you directly'],
];

function findContactDetail(text) {
  const s = String(text || '');
  for (const [re, what] of PATTERNS) if (re.test(s)) return what;
  return null;
}

module.exports = { findContactDetail };