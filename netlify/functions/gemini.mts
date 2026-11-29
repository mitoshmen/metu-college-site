import {handleGemini} from '../../server/gemini.mjs';
declare const Netlify: {env: {get(name: string): string | undefined}};
export default async (request: Request, context: {ip?: string}) => handleGemini(request, {
  GEMINI_API_KEY: Netlify.env.get('GEMINI_API_KEY'),
  GEMINI_MODEL: Netlify.env.get('GEMINI_MODEL')
}, {ip: context.ip});
export const config = {
  path: '/api/gemini',
  rateLimit: {action: 'rate_limit', aggregateBy: 'ip', windowSize: 60, windowLimit: 8}
};
