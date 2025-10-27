import React from 'react';

const palettes = [
  'from-sky-200 to-sky-500',
  'from-indigo-200 to-indigo-500',
  'from-emerald-200 to-emerald-500',
  'from-fuchsia-200 to-fuchsia-500',
  'from-amber-200 to-amber-500',
  'from-rose-200 to-rose-500'
];

interface CandidateAvatarProps {
  name: string;
  id: string;
  size?: number;
}

export function CandidateAvatar({ name, id, size = 40 }: CandidateAvatarProps) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map(s => s[0])
    .join('')
    .toUpperCase();

  const idx = Math.abs(
    id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  ) % palettes.length;

  const fontSize = size >= 40 ? 'text-sm' : size >= 28 ? 'text-xs' : 'text-[0.625rem]';

  return (
    <div
      className={`rounded-full bg-gradient-to-br ${palettes[idx]} flex items-center justify-center text-slate-900 font-semibold ${fontSize}`}
      style={{ height: size, width: size, minWidth: size }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
