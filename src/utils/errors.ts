import axios from 'axios';

function bodyMessage(data: unknown): string | undefined {
  if (typeof data === 'string') {
    const t = data.trim();
    if (t && t.length < 200 && !t.startsWith('<')) return t;
    return undefined;
  }
  if (data && typeof data === 'object') {
    const o = data as Record<string, unknown>;
    for (const k of ['message', 'detail']) {
      const v = o[k];
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
    const errs = o.errors;
    if (Array.isArray(errs)) {
      const first = errs.find((e) => typeof e === 'string') as string | undefined;
      if (first) return first;
      const obj = errs.find((e) => e && typeof e === 'object' && typeof (e as any).defaultMessage === 'string') as any;
      if (obj) return obj.defaultMessage;
    } else if (errs && typeof errs === 'object') {
      const first = Object.values(errs as Record<string, unknown>).find((v) => typeof v === 'string') as string | undefined;
      if (first) return first;
    }
  }
  return undefined;
}

const DEFAULTS: Record<number, string> = {
  400: 'Some of the information looks invalid. Please check the form and try again.',
  401: 'Please sign in to continue.',
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: 'That conflicts with something that already exists.',
};

export function getStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined;
}


export function getErrorMessage(
  err: unknown,
  overrides: Partial<Record<number, string>> = {},
  fallback = 'Something went wrong. Please try again.',
): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return 'Cannot reach the EduBloom server. Check your connection and that the backend is running.';
    const { status, data } = err.response;
    if (overrides[status]) return overrides[status] as string;
    if (status === 400) return bodyMessage(data) ?? DEFAULTS[400];
    if (DEFAULTS[status]) return DEFAULTS[status];
    if (status >= 500) return 'The server had a problem. Please try again in a moment.';
    return bodyMessage(data) ?? fallback;
  }
  return fallback;
}
