// Set the Partner Hub login. Stores only a salted PBKDF2-SHA256 hash — the
// password itself is never saved.
//
//   npm run partner-password -- <username> <password>
//
// Writes public/partner-data/credentials.json (served from the protected
// partner-data folder — direct requests are refused by its .htaccess). The
// PHP endpoint (public/api/partner-hub.php) and the local dev/preview server
// both verify logins against this file. Rebuild and upload dist/ afterwards.
import crypto from 'crypto'
import fs from 'fs'

const [username, password] = process.argv.slice(2)
if (!username || !password) {
  console.error('Usage: npm run partner-password -- <username> <password>')
  process.exit(2)
}
if (password.length < 12) console.warn('Warning: use at least 12 characters — this login protects partner contacts.')

const ITERATIONS = 310000 // OWASP guidance for PBKDF2-HMAC-SHA256
const salt = crypto.randomBytes(16)
const hash = crypto.pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256')

const out = {
  algorithm: 'pbkdf2-sha256',
  iterations: ITERATIONS,
  username: username.trim().toLowerCase(),
  salt: salt.toString('base64'),
  hash: hash.toString('base64'),
}
fs.writeFileSync('public/partner-data/credentials.json', JSON.stringify(out, null, 2) + '\n')
console.log(`Partner Hub login set for ${out.username}. Rebuild (npm run build) and upload dist/.`)
