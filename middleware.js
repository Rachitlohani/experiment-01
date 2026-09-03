import { next } from '@vercel/functions';
import { accessResponse, privateHeaders } from './server/auth.mjs';

// No static-asset exemptions: HTML, JavaScript, CSS and direct links all require access.
export const config={matcher:'/:path*'};
export default async function middleware(request) {
  const denial=await accessResponse(request.headers.get('authorization'));
  return denial||next({headers:privateHeaders});
}
