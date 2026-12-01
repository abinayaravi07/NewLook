import type { VercelRequest, VercelResponse } from '@vercel/node';
import { DEFAULT_GEMINI_MODEL, hasConfiguredGeminiKey } from './_lib/simulate';
import { isKvEnabled } from './_lib/storage';

export default function handler(_req: VercelRequest, res: VercelResponse) {
  return res.json({
    status: 'ok',
    service: 'NewLook AI Strategy Platform',
    aiEngine: hasConfiguredGeminiKey() ? 'gemini' : 'heuristic',
    model: DEFAULT_GEMINI_MODEL,
    storage: isKvEnabled() ? 'vercel-kv' : 'local-json',
    timestamp: Date.now(),
  });
}
