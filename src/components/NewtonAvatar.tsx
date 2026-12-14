import React, { useState } from 'react';
import { Atom } from 'lucide-react';

interface Props {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const NewtonAvatar: React.FC<Props> = ({ size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-16 w-16' : 'h-11 w-11';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full border border-sky-400/40 bg-[#0B1533] flex items-center justify-center ${dims} ${className}`}
    >
      {!imgError ? (
        <img
          src="/src/assets/images/newton_ai_avatar_1797241132058.jpg"
          alt="Newton AI Physics Tutor"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Atom className="h-5 w-5 text-sky-400" />
      )}
    </div>
  );
};
