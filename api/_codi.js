import { createHash, timingSafeEqual } from 'node:crypto';
const h = s => createHash('sha256').update(String(s)).digest();
export const codiBo = req => !!process.env.QUINTO_CODI && timingSafeEqual(h(req.headers.get('x-codi') || ''), h(process.env.QUINTO_CODI));
