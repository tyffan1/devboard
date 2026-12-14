import { useState } from 'react';
import type { Member } from '../../types/devboard';

interface AvatarProps {
  member?: Member | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-7 w-7 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
};

const BG_TONES = [
  'bg-blue-600 text-white',
  'bg-teal-600 text-white',
  'bg-amber-600 text-white',
  'bg-indigo-600 text-white',
  'bg-slate-700 text-white',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function pickTone(id: string): string {
  let sum = 0;
  for (let i = 0; i < id.length; i++) {
    sum += id.charCodeAt(i);
  }
  return BG_TONES[sum % BG_TONES.length];
}

export function Avatar({ member, size = 'sm', className = '' }: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  if (!member) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/60 font-medium text-slate-400 dark:text-slate-500 ${SIZE_CLASSES[size]} ${className}`}
        title="Unassigned"
      >
        —
      </span>
    );
  }

  const showImage = Boolean(member.avatarUrl) && !imgError;

  if (showImage) {
    return (
      <img
        src={member.avatarUrl}
        alt={member.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`shrink-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 ${SIZE_CLASSES[size]} ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-tight ${pickTone(member.id)} ${SIZE_CLASSES[size]} ${className}`}
      title={member.name}
      aria-label={member.name}
    >
      {getInitials(member.name)}
    </span>
  );
}
