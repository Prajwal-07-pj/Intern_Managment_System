# 🔐 Google Authenticator (TOTP) Two-Factor Authentication Setup Guide

## Overview
This system enforces two-factor authentication using Google Authenticator (Time-based One-Time Password) for all users. Email verification is mandatory before granting access to the dashboard.

---

## ⚙️ Environment Configuration

### Required Environment Variables
Add these to your `.env` file:

```env
# TOTP Secret Encryption Key (minimum 32 characters)
TOTP_ENCRYPTION_KEY='totp-secret-encryption-key-min-32-chars-long-12345'

# JWT Secret (for session tokens)
JWT_SECRET='your-long-random-jwt-secret-key-here'

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?appName=dbname

# Registration Key (for admin/mentor signup)
ADMIN_REGISTRATION_KEY=admin-secret-key-change-thisx

# API URL
VITE_API_URL=http://localhost:5000
```

### ⚠️ Security Notes
- **TOTP_ENCRYPTION_KEY**: Must be at least 32 characters. Store this securely in production.
- **JWT_SECRET**: Change to a strong, random value in production.
- Never commit actual keys to version control; use `.env.local` or CI/CD secrets.

---

## 📱 User Signup Flow

### Step 1: Create Account
1. User fills in: **Name**, **Email**, **Password**, **Confirm Password**
2. Click **"Create intern account"**
3. Backend generates TOTP secret, encrypts it, and creates recovery codes

### Step 2: Scan QR Code with Google Authenticator
1. User sees QR code + manual backup key
2. Opens **Google Authenticator** app on their phone
3. Taps **+** → **Scan QR code** → Scans the displayed QR
4. Alternatively, tap **"Enter setup key"** and paste the manual key

### Step 3: Enter 6-Digit Code
1. Google Authenticator app shows a 6-digit code (refreshes every 30 seconds)
2. User enters this code in the frontend form
3. Backend verifies the code using **speakeasy** TOTP library
4. On success:
   - `emailVerified = true`
   - `twoFactorEnabled = true`
   - JWT issued and user logged in

### Step 4: Save Recovery Codes
- System displays 8 one-time recovery codes
- **User MUST save these securely** (print, password manager, etc.)
- Each code works once if the authenticator device is lost

---

## 🔑 User Login Flow

### Step 1: Enter Credentials
- **Email**, **Password**, **Role** (Admin/Mentor/Intern)
- Click **"Sign in securely"**

### Step 2: Server Response
**If 2FA is enabled:**
- Returns `twoFactorRequired: true` + `challengeToken`
- Frontend shows: **"Enter 6-digit authenticator code"**

**If 2FA is NOT enabled:**
- Returns `setupRequired: true` + New QR code + Recovery codes
- Frontend forces user to complete 2FA setup before login

**If credentials are invalid:**
- Returns 401 error message

### Step 3: Verify TOTP or Recovery Code
- User enters current **6-digit code** from Google Authenticator
- **OR** enters a **recovery code** (one-time use)
- Backend verifies and sets `emailVerified = true`
- JWT issued on success

### Step 4: Access Dashboard
- User redirected to their role dashboard
- ProtectedRoute enforces `emailVerified = true` on all protected pages

---

## 🛡️ Security Features

### 1. **Encrypted TOTP Secret Storage**
- Secrets encrypted using **AES-256-GCM**
- IV + Ciphertext + Auth Tag stored together
- Only decryptable with `TOTP_ENCRYPTION_KEY`

### 2. **Recovery Code Hashing**
- Each recovery code is individually hashed with **bcryptjs**
- One-time consumption tracked by removing used hashes
- Cannot be read even if database is compromised

### 3. **Rate Limiting & Lockout**
- **Max 5 failed TOTP attempts** in a single flow
- After 5 failures: Account locked for **15 minutes**
- Attempts reset on successful verification

### 4. **Time Window Tolerance**
- TOTP verification allows ±1 time window (±60 seconds)
- Accounts for clock skew between server and client devices

### 5. **Email Verification Enforcement**
- `emailVerified` flag required to access any protected page
- ProtectedRoute component checks this before rendering
- Forces re-login if flag is missing

### 6. **Admin 2FA Enforcement**
- Admins **CANNOT disable 2FA** once enabled
- Mandatory 2FA for admin accounts
- Mentors can disable 2FA but need current code/recovery code

---

## 🚨 Troubleshooting

### Problem: "Invalid authenticator code"
**Causes:**
1. **Device clock is out of sync** (most common)
   - Solution: Go to phone settings → Date & Time → Enable "Automatic" sync
   
2. **TOTP_ENCRYPTION_KEY is not set or wrong**
   - Check `.env` file has `TOTP_ENCRYPTION_KEY`
   - Restart backend server after adding it
   
3. **User entered expired code** (TOTP refreshes every 30 seconds)
   - Tell user to wait for next code or use recovery code
   
4. **Database issue during verification**
   - Check MongoDB connection
   - Check server logs for detailed error

**Server-side check (Backend logs):**
```bash
# Look for these errors:
# "TOTP verification error: TOTP_ENCRYPTION_KEY must be at least 32 characters"
# "Error verifying code. Ensure TOTP_ENCRYPTION_KEY is set in .env"
```

### Problem: "Too many attempts. Try again in X minutes"
- User exceeded 5 failed TOTP attempts
- Account is locked for 15 minutes
- Solution: Wait and try again, or use a recovery code

### Problem: User lost authenticator device
1. User can log in with a **recovery code** (one-time use)
2. After login, user goes to Settings → "Regenerate Authenticator"
3. System generates new QR + recovery codes
4. User scans new QR and verifies

### Problem: "Email verification failed. Please try again."
- User verified TOTP but `emailVerified` flag didn't get set
- Rare database issue
- Solution: User should log out and log in again

---

## 📋 API Endpoints

### Public Endpoints

#### **POST /api/auth/signup**
```json
{
  "name": "John Intern",
  "email": "john@example.com",
  "password": "SecurePassword123",
  "confirm": "SecurePassword123"
}
```
**Response:**
```json
{
  "setupToken": "jwt_token",
  "qrCodeDataURL": "data:image/png;base64,...",
  "base32": "JBSWY3DPEBLW64TMMQ======",
  "recoveryCodes": ["abc12345", "def67890", ...],
  "user": { ... }
}
```

#### **POST /api/auth/verify-setup**
Verify authenticator code during signup.
```json
{
  "code": "123456",
  "setupToken": "jwt_token_from_signup"
}
```

#### **POST /api/auth/login**
```json
{
  "email": "john@example.com",
  "password": "SecurePassword123",
  "role": "intern"
}
```
**Response (if 2FA enabled):**
```json
{
  "twoFactorRequired": true,
  "challengeToken": "jwt_token",
  "user": { ... }
}
```

#### **POST /api/auth/login/totp**
Verify TOTP during login.
```json
{
  "code": "123456",
  "recoveryCode": null,
  "challengeToken": "jwt_token_from_login"
}
```

### Protected Endpoints (require JWT)

#### **POST /api/auth/totp/setup**
User regenerates authenticator secret.
**Response:** New QR code + recovery codes + setupToken

#### **POST /api/auth/totp/disable**
User disables 2FA (must verify with code/recovery code).
```json
{
  "code": "123456",
  "recoveryCode": null
}
```
**Admin accounts cannot use this endpoint.**

---

## 🧪 Testing 2FA Locally

### Manual Testing
1. **Create Account:**
   ```
   Navigate to /create-account
   Fill form → Get QR code
   ```

2. **Scan QR with Google Authenticator:**
   - Use physical phone with Authenticator app installed
   - Or use [Authenticator test tools](https://www.2fa.directory/)

3. **Get 6-digit code:**
   - Open Authenticator app → Find "Intern Management System"
   - Copy displayed 6-digit code

4. **Verify in browser:**
   - Paste code → Click "Verify"
   - Should redirect to dashboard

### Automated Testing (Optional)
Using **speakeasy** to generate valid codes in tests:
```javascript
import speakeasy from 'speakeasy';

const secret = 'JBSWY3DPEBLW64TMMQ======';
const code = speakeasy.totp({ secret, encoding: 'base32' });
console.log(code); // Valid code for this exact moment
```

---

## 📚 Technology Stack

| Layer | Technology |
|-------|-----------|
| **TOTP Library** | `speakeasy` (RFC 4226/6238) |
| **QR Code** | `qrcode` (QR 2D barcode generator) |
| **Encryption** | Node.js `crypto` (AES-256-GCM) |
| **Password Hashing** | `bcryptjs` (bcrypt algorithm) |
| **JWT** | `jsonwebtoken` (HS256 signing) |
| **Database** | MongoDB (encrypt secrets at rest) |

---

## 🔄 Workflow Diagram

```
Signup Flow:
[Create Account] → [Get QR + Recovery Codes] → [Scan with Authenticator] 
→ [Enter 6-digit Code] → [Verify] → [emailVerified=true] → [Dashboard]

Login Flow:
[Email + Password + Role] → [Check 2FA Status]
  ├─ If 2FA enabled: [Enter 6-digit Code] → [Verify] → [Dashboard]
  ├─ If 2FA disabled: [Force Setup] → [Scan QR] → [Verify] → [Dashboard]
  └─ If invalid creds: [Error 401] → [Retry]

Protected Access:
[Attempt Dashboard Access] → [Check emailVerified flag]
  ├─ If true: [Grant Access]
  └─ If false: [Redirect to Login]
```

---

## ✅ Checklist for Production

- [ ] Set strong `TOTP_ENCRYPTION_KEY` (32+ random chars)
- [ ] Set strong `JWT_SECRET` (32+ random chars)
- [ ] Enable HTTPS/SSL for all auth endpoints
- [ ] Set `NODE_ENV=production`
- [ ] Enable MongoDB encryption at rest
- [ ] Test 2FA with multiple devices
- [ ] Document recovery code storage for users
- [ ] Set up monitoring for 5-attempt lockouts
- [ ] Review and approve all auth API logs weekly
- [ ] Train support team on recovery code reset process

---

## 📞 Support

For issues or questions:
1. Check server logs: `npm run server` output
2. Check browser console: Dev Tools → Console
3. Review `.env` file: Ensure all keys are present and >= 32 chars
4. Test authenticator sync: Phone → Settings → Date & Time → Automatic
5. Clear browser cache and restart if experiencing session issues

---

**Last Updated:** January 2026  
**Version:** 1.0 - Production Ready
