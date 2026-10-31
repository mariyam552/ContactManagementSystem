import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { getStoredUser } from '../lib/api';
import { initials } from '../lib/contacts';
import { AVATAR_OPTIONS, getAvatarId, saveAvatarId } from '../lib/avatars';

const AvatarPicker = () => {
  const user = getStoredUser();
  const displayName = user.name || user.email || 'User';
  const [selected, setSelected] = useState(() => getAvatarId(user.email));
  const [saved, setSaved] = useState(() => getAvatarId(user.email));

  const current = AVATAR_OPTIONS.find((a) => a.id === selected);

  const handleSave = () => {
    saveAvatarId(user.email, selected);
    setSaved(selected);
    toast.success('Profile picture updated');
  };

  return (
    <aside className="photo-preview">
      {current ? (
        <img className="big-avatar-img" src={current.src} alt="Selected avatar" />
      ) : (
        <div className="big-avatar">{initials({ firstName: displayName })}</div>
      )}
      <strong>Profile Picture</strong>
      <span>Choose one of the avatars below.</span>

      <div className="avatar-options">
        {AVATAR_OPTIONS.map((a) => (
          <button
            key={a.id}
            type="button"
            className={`avatar-opt ${selected === a.id ? 'selected' : ''}`}
            onClick={() => setSelected(a.id)}
            aria-label={a.label}
            aria-pressed={selected === a.id}
          >
            <img src={a.src} alt="" />
          </button>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-primary btn-block"
        disabled={!selected || selected === saved}
        onClick={handleSave}
      >
        Save Avatar
      </button>
    </aside>
  );
};

export default AvatarPicker;
