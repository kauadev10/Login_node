export function requireSameOrigin(req, res, next) {
  const origin = req.get('origin');

  if (!origin) return next();

  try {
    if (new URL(origin).host !== req.get('host')) {
      return res.status(403).json({ erro: 'Origem da requisição não permitida' });
    }
  } catch {
    return res.status(403).json({ erro: 'Origem da requisição inválida' });
  }

  return next();
}

export function createRateLimiter({ limit, windowMs }) {
  const clients = new Map();
  let requestsSinceCleanup = 0;

  return function rateLimit(req, res, next) {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    let client = clients.get(key);

    if (!client || client.resetAt <= now) {
      client = { count: 0, resetAt: now + windowMs };
      clients.set(key, client);
    }

    client.count += 1;
    res.set('RateLimit-Limit', String(limit));
    res.set('RateLimit-Remaining', String(Math.max(0, limit - client.count)));
    res.set('RateLimit-Reset', String(Math.ceil(client.resetAt / 1000)));

    requestsSinceCleanup += 1;
    if (requestsSinceCleanup >= 100) {
      requestsSinceCleanup = 0;
      for (const [clientKey, entry] of clients) {
        if (entry.resetAt <= now) clients.delete(clientKey);
      }
    }

    if (client.count > limit) {
      res.set('Retry-After', String(Math.ceil((client.resetAt - now) / 1000)));
      return res.status(429).json({ erro: 'Muitas tentativas. Tente novamente mais tarde.' });
    }

    return next();
  };
}

export const loginRateLimit = createRateLimiter({ limit: 10, windowMs: 15 * 60 * 1000 });
export const refreshRateLimit = createRateLimiter({ limit: 30, windowMs: 15 * 60 * 1000 });
