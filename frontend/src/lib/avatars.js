// Preset profile pictures. The chosen one is saved per user in this browser.
export const AVATAR_OPTIONS = [
  { id: 'avatar-1', label: 'Avatar 1', src: '/avatars/avatar-1.svg' },
  { id: 'avatar-2', label: 'Avatar 2', src: '/avatars/avatar-2.svg' },
  { id: 'avatar-3', label: 'Avatar 3', src: '/avatars/avatar-3.svg' },
];

export const AVATAR_EVENT = 'avatar-change';

const keyFor = (email) => `avatar:${email || 'guest'}`;

export const getAvatarId = (email) => {
  try {
    return localStorage.getItem(keyFor(email));
  } catch {
    return null;
  }
};

export const getAvatarSrc = (email) => {
  const id = getAvatarId(email);
  const option = AVATAR_OPTIONS.find((a) => a.id === id);
  return option ? option.src : null;
};

export const saveAvatarId = (email, id) => {
  try {
    localStorage.setItem(keyFor(email), id);
  } catch {
    /* storage blocked: avatar applies for this visit only */
  }
  window.dispatchEvent(new Event(AVATAR_EVENT));
};
