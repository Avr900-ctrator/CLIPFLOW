export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const UPI_RE = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;

export const YOUTUBE_RE =
  /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=[\w-]{6,}|shorts\/[\w-]{6,}|live\/[\w-]{6,})|youtu\.be\/[\w-]{6,})(\S*)?$/i;

export const INSTAGRAM_RE =
  /^(https?:\/\/)?(www\.)?instagram\.com\/(p|reel|tv)\/[\w-]+\/?$/i;

export const HANDLE_RE = /^[a-z0-9_]{3,24}$/;

export const isValidEmail = (v: string) => EMAIL_RE.test(v.trim());
export const isValidUPI = (v: string) => UPI_RE.test(v.trim());
export const isValidYouTube = (v: string) => YOUTUBE_RE.test(v.trim());
export const isValidInstagram = (v: string) => INSTAGRAM_RE.test(v.trim());
export const isValidHandle = (v: string) => HANDLE_RE.test(v.trim());
export const isValidPayPal = (v: string) =>
  /^(https?:\/\/)?(www\.)?paypal\.me\/[\w-]{2,}\/?$/i.test(v.trim()) || isValidEmail(v);
