import CryptoJS from 'crypto-js';
 
class EncryptionManager {

        // Hardcoded 32-byte AES-256 Key (matches Dart code)
    static _encryptionKey = CryptoJS.enc.Hex.parse("c0b8cfa3cfa31c4fa6250fd290b0de043a46f81f8cf835028d83b79260b12cfe");
    
    // Hardcoded 16-byte IV (matches Dart code)
    static _iv = CryptoJS.enc.Hex.parse("e935c309f7a171c2c99b910f01158972");
 
 
 
  // Encrypt function (matches Dart implementation)
  static encryptData(plainText) {
    if (!plainText || plainText.length === 0) {
      return '';
    }

    try {
      const key = EncryptionManager._encryptionKey;
      const iv = EncryptionManager._iv;

      // Encrypt the plaintext
      const encrypted = CryptoJS.AES.encrypt(plainText, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        //padding: CryptoJS.pad.Pkcs7,
      });

          // Combine IV and ciphertext as in Dart code (IV + encrypted data)
          const combined = CryptoJS.lib.WordArray.create()
          .concat(this._iv)
          .concat(encrypted.ciphertext);

    

      return CryptoJS.enc.Base64.stringify(combined);
    } catch (error) {
      throw new Error(`Encryption failed: ${error.message}`);
    }
    }
  
}
 
export default EncryptionManager;