const AVATAR_PALETTES = [
  { bgClass: 'bg-blue-100', textClass: 'text-blue-900' },
  { bgClass: 'bg-emerald-100', textClass: 'text-emerald-900' },
  { bgClass: 'bg-rose-100', textClass: 'text-rose-900' },
  { bgClass: 'bg-amber-100', textClass: 'text-amber-900' },
  { bgClass: 'bg-violet-100', textClass: 'text-violet-900' },
  { bgClass: 'bg-cyan-100', textClass: 'text-cyan-900' },
  { bgClass: 'bg-lime-100', textClass: 'text-lime-900' },
];

const hashString = (value: string) => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

const getInitials = (name?: string) => {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = parts[0][0];
    const last = parts[parts.length - 1][0];
    return `${first}${last}`.toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return '??';
};

export type AvatarMeta = {
  initials: string;
  bgClass: string;
  textClass: string;
};

export const getCustomerAvatarMeta = (input: { id?: string; email?: string; name?: string }): AvatarMeta => {
  const seed = input.id ?? input.email ?? input.name ?? 'customer';
  const hash = hashString(seed);
  const index = hash % AVATAR_PALETTES.length;
  return {
    initials: getInitials(input.name),
    bgClass: AVATAR_PALETTES[index].bgClass,
    textClass: AVATAR_PALETTES[index].textClass,
  };
};
