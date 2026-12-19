const storageKey = 'christmas-visitor-id';

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

export const getVisitorId = () => {
  const existing = localStorage.getItem(storageKey);
  if (existing) return existing;
  const id = createId();
  localStorage.setItem(storageKey, id);
  return id;
};
