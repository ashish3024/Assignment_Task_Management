const CryptoJS = require('crypto-js');

const SECRET_KEY = process.env.AES_SECRET_KEY || 'default-32-char-secret-key-here!';

/**
 * Encrypt a string value using AES
 * @param {string} text - plaintext to encrypt
 * @returns {string} - encrypted string
 */
const encrypt = (text) => {
  if (!text) return text;
  return CryptoJS.AES.encrypt(String(text), SECRET_KEY).toString();
};

/**
 * Decrypt an AES-encrypted string
 * @param {string} cipherText - encrypted string
 * @returns {string} - decrypted plaintext
 */
const decrypt = (cipherText) => {
  if (!cipherText) return cipherText;
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    return null;
  }
};

module.exports = { encrypt, decrypt };
