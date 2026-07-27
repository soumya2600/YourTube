export const isSafeComment = (text) => {
  if (!text) return false;

  // 1. Repeated special characters check
  // E.g., detecting if there are 4 or more consecutive special characters
  const repeatedSpecialChars = /[!@#$%^&*()_+={}\[\]:;"'<>,.?/\\|`~-]{4,}/;
  if (repeatedSpecialChars.test(text)) return false;

  // 2. Simple Abusive words list
  // In a real application, this should be a robust external library or API
  const abusiveWords = ["abuse1", "abuse2", "spam", "badword", "idiot", "stupid"];
  const lowerText = text.toLowerCase();
  for (let word of abusiveWords) {
    if (lowerText.includes(word)) {
      return false;
    }
  }

  // 3. Simple URL flooding check (more than 3 links)
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = text.match(urlRegex);
  if (urls && urls.length > 3) {
    return false;
  }

  return true;
};
