export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(v: string): string | undefined {
  const t = v.trim();
  if (!t) return 'Email is required.';
  if (t.length > 150) return 'Email must be 150 characters or fewer.';
  if (!EMAIL_RE.test(t)) return 'Enter a valid email address.';
}

export function validateFullName(v: string): string | undefined {
  const t = v.trim();
  if (!t) return 'Full name is required.';
  if (t.length > 100) return 'Full name must be 100 characters or fewer.';
}

export function validatePassword(v: string): string | undefined {
  if (!v) return 'Password is required.';
  if (v.length < 8) return 'Password must be at least 8 characters.';
}

export const passwordRules = [
  { id: 'len', label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { id: 'mix', label: 'A mix of letters and numbers (recommended)', test: (v: string) => /[a-zA-Z]/.test(v) && /\d/.test(v) },
];
