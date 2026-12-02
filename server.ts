import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import nodemailer from 'nodemailer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback ensures server-only HMAC verification even before OTP_SECRET is configured
const OTP_SECRET = process.env.OTP_SECRET || crypto.randomBytes(32).toString('hex');
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_EMAIL_SENDS_PER_WINDOW = 5;
const MAX_IP_SENDS_PER_WINDOW = 20;
const MAX_VERIFY_ATTEMPTS = 5;

type OtpPurpose = 'signup' | 'reset';

interface OtpRecord {
  hashHex: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const otpStore = new Map<string, OtpRecord>();
const emailRateMap = new Map<string, RateBucket>();
const ipRateMap = new Map<string, RateBucket>();

function cleanupExpiredStores(): void {
  const now = Date.now();
  for (const [k, record] of otpStore.entries()) {
    if (record.expiresAt <= now) otpStore.delete(k);
  }
  for (const [k, bucket] of emailRateMap.entries()) {
    if (bucket.resetAt <= now) emailRateMap.delete(k);
  }
  for (const [k, bucket] of ipRateMap.entries()) {
    if (bucket.resetAt <= now) ipRateMap.delete(k);
  }
}

setInterval(cleanupExpiredStores, 5 * 60 * 1000).unref();

function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  if (!email || email.length > 254) return null;
  const pattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
  return pattern.test(email) ? email : null;
}

function normalizePurpose(raw: unknown): OtpPurpose | null {
  return raw === 'signup' || raw === 'reset' ? raw : null;
}

function hashOtp(purpose: OtpPurpose, email: string, code: string): string {
  return crypto
    .createHmac('sha256', OTP_SECRET)
    .update(`${purpose}:${email}:${code}`)
    .digest('hex');
}

function isMailConfigured(): boolean {
  if (process.env.RESEND_API_KEY?.trim()) return true;
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function deliverVerificationEmail(
  toEmail: string,
  code: string,
  purpose: OtpPurpose
): Promise<void> {
  const subject =
    purpose === 'reset'
      ? 'WSMS Password Recovery Code'
      : 'WSMS Account Verification Code';
  const actionLabel =
    purpose === 'reset' ? 'reset your WSMS password' : 'verify your WSMS email address';

  const textBody = [
    `Your WSMS verification code is: ${code}`,
    '',
    `Use this 6-digit code to ${actionLabel}.`,
    'This code expires in 10 minutes. If you did not request this email, you can safely ignore it.',
  ].join('\n');

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff;color:#0f172a;">
      <h2 style="margin:0 0 12px;color:#0077cc;font-size:20px;">WSMS Verification Code</h2>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#334155;">
        Enter the following 6-digit code to ${escapeHtml(actionLabel)} for <strong>${escapeHtml(toEmail)}</strong>:
      </p>
      <div style="margin:18px 0;padding:14px 20px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;text-align:center;font-family:monospace;font-size:28px;font-weight:700;letter-spacing:8px;color:#0369a1;">
        ${escapeHtml(code)}
      </div>
      <p style="margin:0;font-size:12px;color:#64748b;">
        This code expires in 10 minutes. Never share this code with anyone.
      </p>
    </div>
  `;

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;
    const fromAddr = process.env.SMTP_FROM?.trim() || `WSMS <${smtpUser}>`;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port,
      secure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: fromAddr,
      to: toEmail,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return;
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const fromAddr = process.env.SMTP_FROM?.trim() || 'WSMS <onboarding@resend.dev>';
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [toEmail],
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });
    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      if (
        response.status === 403 &&
        errBody.toLowerCase().includes('only send testing emails')
      ) {
        throw new Error('RESEND_TEST_MODE_RESTRICTION');
      }
      throw new Error(`Resend delivery failed (${response.status}): ${errBody.slice(0, 180)}`);
    }
    return;
  }

  throw new Error('Mail transport not configured');
}

function checkRateLimit(
  map: Map<string, RateBucket>,
  key: string,
  maxRequests: number
): boolean {
  const now = Date.now();
  const existing = map.get(key);
  if (!existing || existing.resetAt <= now) {
    map.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, mailConfigured: isMailConfigured() });
  });

  app.post('/api/auth/send-code', async (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const purpose = normalizePurpose(req.body?.purpose || 'signup');

    if (!email || !purpose) {
      res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
      return;
    }

    if (!isMailConfigured()) {
      res.status(503).json({
        ok: false,
        error:
          'Email delivery is not configured on the server yet. Add SMTP_HOST, SMTP_USER, and SMTP_PASS (or RESEND_API_KEY) in Settings -> Secrets to send verification codes by email.',
      });
      return;
    }

    const clientIp = req.ip || 'unknown';
    const key = `${purpose}:${email}`;
    const existing = otpStore.get(key);
    const now = Date.now();

    if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
      res.status(429).json({
        ok: false,
        error: `Please wait ${waitSec} seconds before requesting another email code.`,
      });
      return;
    }

    if (
      !checkRateLimit(ipRateMap, clientIp, MAX_IP_SENDS_PER_WINDOW) ||
      !checkRateLimit(emailRateMap, key, MAX_EMAIL_SENDS_PER_WINDOW)
    ) {
      res.status(429).json({
        ok: false,
        error: 'Too many verification code requests. Please try again later.',
      });
      return;
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const hashHex = hashOtp(purpose, email, code);

    try {
      await deliverVerificationEmail(email, code, purpose);
      otpStore.set(key, {
        hashHex,
        expiresAt: now + OTP_TTL_MS,
        lastSentAt: now,
        attempts: 0,
      });

      res.json({
        ok: true,
        message: `Verification code sent to ${email}. Please check your email inbox (and spam folder).`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Email delivery error:', msg);
      if (msg === 'RESEND_TEST_MODE_RESTRICTION') {
        res.status(403).json({
          ok: false,
          error:
            'Resend test mode only delivers to your own Resend account email until a custom domain is verified in Resend (or SMTP credentials are configured).',
        });
        return;
      }
      res.status(502).json({
        ok: false,
        error:
          'Unable to deliver email through the configured mail provider. Please check your SMTP or Resend credentials in Settings -> Secrets.',
      });
    }
  });

  app.post('/api/auth/verify-code', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const purpose = normalizePurpose(req.body?.purpose || 'signup');
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

    if (!email || !purpose || !/^\d{6}$/.test(code)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid 6-digit verification code.' });
      return;
    }

    const key = `${purpose}:${email}`;
    const record = otpStore.get(key);
    if (!record) {
      res.status(400).json({
        ok: false,
        error: 'No active verification code found for this email. Please request a new code.',
      });
      return;
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(key);
      res.status(400).json({
        ok: false,
        error: 'Your verification code has expired. Please request a new code.',
      });
      return;
    }

    if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
      otpStore.delete(key);
      res.status(429).json({
        ok: false,
        error: 'Too many incorrect attempts. Please request a new verification code.',
      });
      return;
    }

    const expectedBuf = Buffer.from(record.hashHex, 'hex');
    const actualBuf = Buffer.from(hashOtp(purpose, email, code), 'hex');
    const matches =
      expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!matches) {
      record.attempts += 1;
      res.status(400).json({
        ok: false,
        error: 'Invalid verification code. Please check the email sent to your inbox.',
      });
      return;
    }

    otpStore.delete(key);
    res.json({ ok: true, verified: true });
  });

  // Super route rewrites (never rewrite /api/*)
  app.use((req, _res, next) => {
    if (req.url && !req.url.startsWith('/api')) {
      const [pathname, query] = req.url.split('?');
      if (pathname === '/super.html/' || pathname === '/super' || pathname === '/super/') {
        req.url = '/super.html' + (query ? `?${query}` : '');
      }
    }
    next();
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      const notFoundPath = path.join(distDir, '404.html');
      if (fs.existsSync(notFoundPath)) {
        res.status(404).sendFile(notFoundPath);
      } else {
        res.sendFile(path.join(distDir, 'index.html'));
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WSMS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
