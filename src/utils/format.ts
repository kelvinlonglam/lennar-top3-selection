/**
 * Format distance and time for display
 */
export function formatDistanceTime(miles?: number, minutes?: number): string {
  if (!miles && !minutes) return 'N/A';

  const parts: string[] = [];
  if (miles !== undefined) {
    parts.push(`${miles} mi`);
  }
  if (minutes !== undefined) {
    parts.push(`${minutes} min`);
  }

  return parts.join(' / ');
}

/**
 * Convert to Title Case
 */
export function toTitleCase(str: string): string {
  return str
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Format time remaining for TTL
 */
export function formatTimeRemaining(expiryDate: Date): string {
  const now = new Date();
  const diff = expiryDate.getTime() - now.getTime();

  if (diff <= 0) {
    return 'Expired';
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (days > 0) {
    return `Expires in ${days} day${days === 1 ? '' : 's'}`;
  } else if (hours > 0) {
    return `Expires in ${hours} hour${hours === 1 ? '' : 's'}`;
  } else {
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `Expires in ${minutes} minute${minutes === 1 ? '' : 's'}`;
  }
}