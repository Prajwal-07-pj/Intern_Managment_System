import bcryptjs from 'bcryptjs';
import crypto from 'crypto';
import qrcode from 'qrcode';
import speakeasy from 'speakeasy';

const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MINUTES = 15;

const getEncryptionKey = () => {
  const key = process.env.TOTP_ENCRYPTION_KEY;
  if (!key || key.length < 32) {
    throw new Error('TOTP_ENCRYPTION_KEY must be at least 32 characters');
  }
  return Buffer.from(key.slice(0, 32), 'utf-8');
};

const encryptSecret = (secret) => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${encrypted.toString('hex')}:${authTag.toString('hex')}`;
};

const decryptSecret = (payload) => {
  const [ivHex, encryptedHex, tagHex] = payload.split(':');
  if (!ivHex || !encryptedHex || !tagHex) {
    throw new Error('Invalid encrypted secret payload');
  }
  const decipher = crypto.createDecipheriv('aes-256-gcm', getEncryptionKey(), Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
};

export const generateRecoveryCodes = async () => {
  const codes = Array.from({ length: 8 }, () => crypto.randomBytes(4).toString('hex'));
  const hashed = await Promise.all(codes.map((code) => bcryptjs.hash(code, 10)));
  return { codes, hashed };
};

export const generateTotpSetup = async (email) => {
  const secret = speakeasy.generateSecret({ length: 20, name: `Intern Management System (${email})` });
  const qrCodeDataURL = await qrcode.toDataURL(secret.otpauth_url);
  const encryptedSecret = encryptSecret(secret.base32);
  const { codes, hashed } = await generateRecoveryCodes();

  return {
    encryptedSecret,
    base32: secret.base32,
    otpauthUrl: secret.otpauth_url,
    qrCodeDataURL,
    recoveryCodes: codes,
    recoveryCodesHashed: hashed,
  };
};

export const verifyTotpCode = (token, encryptedSecret) => {
  const secret = decryptSecret(encryptedSecret);
  return speakeasy.totp.verify({ token, secret, encoding: 'base32', window: 1 });
};

export const matchRecoveryCode = async (code, hashedCodes = []) => {
  const matches = await Promise.all(hashedCodes.map((hash) => bcryptjs.compare(code, hash)));
  return matches.some(Boolean);
};

export const consumeRecoveryCode = async (code, hashedCodes = []) => {
  const remaining = [];
  let used = false;
  for (const hash of hashedCodes) {
    const match = await bcryptjs.compare(code, hash);
    if (match && !used) {
      used = true;
      continue;
    }
    remaining.push(hash);
  }
  return { used, remaining };
};

export const isLockedOut = (user) => {
  return user.twoFactorLockedUntil && user.twoFactorLockedUntil > new Date();
};

export const recordFailedAttempt = async (user) => {
  user.twoFactorFailedAttempts = (user.twoFactorFailedAttempts || 0) + 1;
  if (user.twoFactorFailedAttempts >= MAX_ATTEMPTS) {
    user.twoFactorLockedUntil = new Date(Date.now() + LOCK_DURATION_MINUTES * 60 * 1000);
  }
  await user.save();
};

export const resetAttempts = async (user) => {
  user.twoFactorFailedAttempts = 0;
  user.twoFactorLockedUntil = null;
  await user.save();
};

export const lockoutStatus = (user) => {
  if (!user.twoFactorLockedUntil) {
    return null;
  }
  const ms = user.twoFactorLockedUntil.getTime() - Date.now();
  if (ms <= 0) {
    return null;
  }
  return Math.ceil(ms / 60000);
};
