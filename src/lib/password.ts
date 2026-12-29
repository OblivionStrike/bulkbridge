import { pbkdf2 } from '@noble/hashes/pbkdf2.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, hexToBytes, randomBytes } from '@noble/hashes/utils.js'

// Demo accounts live in this browser, so only a salted hash is kept, never the password.
// (A library, because the browser's own crypto.subtle is missing on plain-http addresses
// such as a phone opening the dev server over Wi-Fi.)
export interface PasswordHash { salt: string; hash: string }

const derive = (password: string, salt: Uint8Array) => bytesToHex(pbkdf2(sha256, password, salt, { c: 20_000, dkLen: 32 }))

export function hashPassword(password: string): PasswordHash {
  const salt = randomBytes(16)
  return { salt: bytesToHex(salt), hash: derive(password, salt) }
}

export const checkPassword = (password: string, saved: PasswordHash) => derive(password, hexToBytes(saved.salt)) === saved.hash
