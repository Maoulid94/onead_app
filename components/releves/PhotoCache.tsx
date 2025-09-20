const cache = new Map<number, string>();

export const PhotoCache = {
  set: (num: number, base64: string) => cache.set(num, base64),
  get: (num: number) => cache.get(num) ?? null,
  clear: (num: number) => cache.delete(num),
};