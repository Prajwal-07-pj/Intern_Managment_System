import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authenticateToken, adminOnly } from '../middleware/auth.js';
import {
  consumeRecoveryCode,
  generateTotpSetup,
  isLockedOut,
  recordFailedAttempt,
  resetAttempts,
  verifyTotpCode,
  lockoutStatus,
} from '../utils/totp.js';

const router = express.Router();

const signAuthToken = (user) =>
  jwt.sign(
    { userId: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    { expiresIn: '7d' }
  );

const signChallengeToken = (userId, intent) =>
  jwt.sign(
    { userId, intent },
    process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    { expiresIn: '10m' }
  );

// Sign up (intern self-service) + initiate TOTP setup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, confirm } = req.body;

    if (!name || !email || !password || !confirm) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password !== confirm) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const totpSetup = await generateTotpSetup(email);

    const newUser = new User({
      name,
      email,
      password,
      role: 'intern',
      twoFactorSecret: totpSetup.encryptedSecret,
      recoveryCodes: totpSetup.recoveryCodesHashed,
      twoFactorEnabled: false,
      emailVerified: false,
    });

    await newUser.save();

    const setupToken = signChallengeToken(newUser._id, 'setup');

    res.status(201).json({
      message: 'Account created. Scan the QR code and verify your authenticator.',
      setupToken,
      otpauthUrl: totpSetup.otpauthUrl,
      qrCodeDataURL: totpSetup.qrCodeDataURL,
      base32: totpSetup.base32,
      recoveryCodes: totpSetup.recoveryCodes,
      user: newUser.toJSON(),
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Error creating account', error: error.message });
  }
});

// Verify authenticator during initial setup or regeneration
router.post('/verify-setup', async (req, res) => {
  try {
    const { code, setupToken } = req.body;

    if (!code || !setupToken) {
      return res.status(400).json({ message: 'Code and setup token are required' });
    }

    let payload;
    try {
      payload = jwt.verify(setupToken, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    } catch (err) {
      return res.status(401).json({ message: 'Setup session expired or invalid' });
    }

    if (payload.intent !== 'setup') {
      return res.status(400).json({ message: 'Invalid setup intent' });
    }

    const user = await User.findById(payload.userId).select(
      '+twoFactorSecret +recoveryCodes +twoFactorFailedAttempts +twoFactorLockedUntil +setupTokenUsed'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if setup token was already used
    if (user.setupTokenUsed) {
      return res.status(403).json({ message: 'This setup link has already been used. Please sign up again if needed.' });
    }

    if (isLockedOut(user)) {
      return res.status(429).json({ message: `Too many attempts. Try again in ${lockoutStatus(user)} minutes.` });
    }

    let valid = false;
    try {
      valid = verifyTotpCode(code, user.twoFactorSecret);
    } catch (error) {
      console.error('TOTP verification error during setup:', error);
      return res.status(500).json({ message: 'Error verifying code. Ensure TOTP_ENCRYPTION_KEY is set in .env', error: error.message });
    }

    if (!valid) {
      await recordFailedAttempt(user);
      return res.status(400).json({ message: 'Invalid authenticator code. Please try again.' });
    }

    await resetAttempts(user);
    user.twoFactorEnabled = true;
    user.emailVerified = true;
    user.setupTokenUsed = true;
    user.setupCompletedAt = new Date();
    await user.save();

    const token = signAuthToken(user);

    res.json({
      message: 'Authenticator verified. You are now signed in.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Verify setup error:', error);
    res.status(500).json({ message: 'Error verifying authenticator', error: error.message });
  }
});

// Login - step 1: validate credentials and issue a TOTP challenge
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Email, password, and role are required' });
    }

    const user = await User.findOne({ email }).select('+twoFactorFailedAttempts +twoFactorLockedUntil');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.role !== role) {
      return res.status(403).json({ message: `User is registered as ${user.role}, not ${role}` });
    }

    // Admins must keep 2FA enabled
    if (user.role === 'admin' && !user.twoFactorEnabled) {
      // fall through to setupRequired path below
    }

    if (!user.twoFactorEnabled) {
      const totpSetup = await generateTotpSetup(user.email);
      user.twoFactorSecret = totpSetup.encryptedSecret;
      user.recoveryCodes = totpSetup.recoveryCodesHashed;
      user.emailVerified = false;
      user.twoFactorEnabled = false;
      await user.save();

      const setupToken = signChallengeToken(user._id, 'setup');
      return res.status(200).json({
        message: 'Two-factor setup required before login.',
        setupRequired: true,
        setupToken,
        otpauthUrl: totpSetup.otpauthUrl,
        qrCodeDataURL: totpSetup.qrCodeDataURL,
        base32: totpSetup.base32,
        recoveryCodes: totpSetup.recoveryCodes,
        user: user.toJSON(),
      });
    }

    if (isLockedOut(user)) {
      return res.status(429).json({ message: `Too many attempts. Try again in ${lockoutStatus(user)} minutes.` });
    }

    const challengeToken = signChallengeToken(user._id, 'login');
    res.json({
      message: 'Enter your authenticator code',
      twoFactorRequired: true,
      challengeToken,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
});

// Login - step 2: verify TOTP or recovery code and issue JWT
router.post('/login/totp', async (req, res) => {
  try {
    const { code, recoveryCode, challengeToken } = req.body;

    if (!challengeToken) {
      return res.status(400).json({ message: 'Challenge token is required' });
    }

    if (!code && !recoveryCode) {
      return res.status(400).json({ message: 'Provide authenticator code or recovery code' });
    }

    let payload;
    try {
      payload = jwt.verify(challengeToken, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    } catch (err) {
      return res.status(401).json({ message: 'Challenge expired or invalid' });
    }

    if (payload.intent !== 'login') {
      return res.status(400).json({ message: 'Invalid login challenge' });
    }

    const user = await User.findById(payload.userId).select(
      '+twoFactorSecret +recoveryCodes +twoFactorFailedAttempts +twoFactorLockedUntil'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (isLockedOut(user)) {
      return res.status(429).json({ message: `Too many attempts. Try again in ${lockoutStatus(user)} minutes.` });
    }

    let verified = false;

    if (code) {
      try {
        verified = verifyTotpCode(code, user.twoFactorSecret);
      } catch (error) {
        console.error('TOTP verification error during login:', error);
        return res.status(500).json({ message: 'Error verifying code. Ensure TOTP_ENCRYPTION_KEY is set in .env', error: error.message });
      }
    }

    if (!verified && recoveryCode) {
      const { used, remaining } = await consumeRecoveryCode(recoveryCode, user.recoveryCodes);
      if (used) {
        verified = true;
        user.recoveryCodes = remaining;
      }
    }

    if (!verified) {
      await recordFailedAttempt(user);
      return res.status(400).json({ message: 'Invalid code' });
    }

    await resetAttempts(user);
    user.emailVerified = true;
    await user.save();

    const token = signAuthToken(user);
    res.json({
      message: 'Login successful',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Login TOTP error:', error);
    res.status(500).json({ message: 'Error verifying authenticator', error: error.message });
  }
});

// Allow logged-in user to regenerate a TOTP secret
router.post('/totp/setup', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const totpSetup = await generateTotpSetup(user.email);
    user.twoFactorSecret = totpSetup.encryptedSecret;
    user.recoveryCodes = totpSetup.recoveryCodesHashed;
    user.twoFactorEnabled = false;
    user.emailVerified = false;
    await user.save();

    const setupToken = signChallengeToken(user._id, 'setup');

    res.json({
      message: 'Scan the new QR code and verify to re-enable 2FA.',
      setupToken,
      otpauthUrl: totpSetup.otpauthUrl,
      qrCodeDataURL: totpSetup.qrCodeDataURL,
      base32: totpSetup.base32,
      recoveryCodes: totpSetup.recoveryCodes,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('TOTP setup regeneration error:', error);
    res.status(500).json({ message: 'Error generating authenticator secret', error: error.message });
  }
});

// Disable 2FA (requires current code or recovery code). Admins cannot disable 2FA.
router.post('/totp/disable', authenticateToken, async (req, res) => {
  try {
    const { code, recoveryCode } = req.body;

    if (!code && !recoveryCode) {
      return res.status(400).json({ message: 'Provide authenticator code or recovery code' });
    }

    const user = await User.findById(req.user.userId).select(
      '+twoFactorSecret +recoveryCodes +twoFactorFailedAttempts +twoFactorLockedUntil'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Admins must keep 2FA enabled' });
    }

    if (isLockedOut(user)) {
      return res.status(429).json({ message: `Too many attempts. Try again in ${lockoutStatus(user)} minutes.` });
    }

    let verified = false;

    if (code) {
      verified = verifyTotpCode(code, user.twoFactorSecret);
    }

    if (!verified && recoveryCode) {
      const { used, remaining } = await consumeRecoveryCode(recoveryCode, user.recoveryCodes);
      if (used) {
        verified = true;
        user.recoveryCodes = remaining;
      }
    }

    if (!verified) {
      await recordFailedAttempt(user);
      return res.status(400).json({ message: 'Invalid code' });
    }

    user.twoFactorEnabled = false;
    user.twoFactorSecret = null;
    user.recoveryCodes = [];
    await resetAttempts(user);
    await user.save();

    res.json({ message: 'Two-factor authentication disabled', user: user.toJSON() });
  } catch (error) {
    console.error('Disable 2FA error:', error);
    res.status(500).json({ message: 'Error disabling two-factor authentication', error: error.message });
  }
});

// Register Admin/Mentor (requires secret key)
router.post('/register-admin', async (req, res) => {
  try {
    const { name, email, password, confirm, role, adminKey } = req.body;

    if (adminKey !== process.env.ADMIN_REGISTRATION_KEY) {
      return res.status(403).json({ message: 'Invalid admin registration key' });
    }

    if (!name || !email || !password || !confirm) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!['admin', 'mentor'].includes(role)) {
      return res.status(400).json({ message: 'Role must be admin or mentor' });
    }

    if (password !== confirm) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const totpSetup = await generateTotpSetup(email);

    const newUser = new User({
      name,
      email,
      password,
      role,
      twoFactorSecret: totpSetup.encryptedSecret,
      recoveryCodes: totpSetup.recoveryCodesHashed,
      twoFactorEnabled: false,
      emailVerified: false,
    });

    await newUser.save();

    const setupToken = signChallengeToken(newUser._id, 'setup');

    res.status(201).json({
      message: `${role} account created. Complete authenticator setup.`,
      setupToken,
      otpauthUrl: totpSetup.otpauthUrl,
      qrCodeDataURL: totpSetup.qrCodeDataURL,
      base32: totpSetup.base32,
      recoveryCodes: totpSetup.recoveryCodes,
      user: newUser.toJSON(),
    });
  } catch (error) {
    console.error('Admin registration error:', error);
    res.status(500).json({ message: 'Error creating account', error: error.message });
  }
});

// Create mentor account (Admin only). Mentor will be forced to set up 2FA on first login.
router.post('/create-mentor', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { name, email, password, confirm } = req.body;

    if (!name || !email || !password || !confirm) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password !== confirm) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const newMentor = new User({
      name,
      email,
      password,
      role: 'mentor',
      twoFactorEnabled: false,
      emailVerified: false,
    });

    await newMentor.save();

    res.status(201).json({
      message: 'Mentor account created. Two-factor setup will be required on first login.',
      user: newMentor.toJSON(),
    });
  } catch (error) {
    console.error('Mentor creation error:', error);
    res.status(500).json({ message: 'Error creating mentor account', error: error.message });
  }
});

export default router;
