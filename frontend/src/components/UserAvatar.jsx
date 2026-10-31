import React, { useEffect, useState } from 'react';
import { getStoredUser } from '../lib/api';
import { initials } from '../lib/contacts';
import { AVATAR_EVENT, getAvatarSrc } from '../lib/avatars';

// Shows the user's chosen avatar, or their initials if none is chosen.
const UserAvatar = ({ className = 'avatar' }) => {
  const user = getStoredUser();
  const email = user.email;
  const [src, setSrc] = useState(() => getAvatarSrc(email));

  useEffect(() => {
    const onChange = () => setSrc(getAvatarSrc(email));
    window.addEventListener(AVATAR_EVENT, onChange);
    return () => window.removeEventListener(AVATAR_EVENT, onChange);
  }, [email]);

  if (src) {
    return <img className={`${className} avatar-img`} src={src} alt="Profile" />;
  }

  const displayName = user.name || user.email || 'User';
  return <div className={className}>{initials({ firstName: displayName })}</div>;
};

export default UserAvatar;
