from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad
import base64

#  Hardcoded 32-byte AES-256 Key (replace with your own)
SECRET_KEY = b'\xc0\xb8\xcf\xa3\xcf\xa3\x1cO\xa6%\x0f\xd2\x90\xb0\xde\x04:F\xf8\x1f\x8c\xf85\x02\x8d\x83\xb7\x92`\xb1,\xfe'
#  Hardcoded 16-byte IV (replace with your own)
IV = b'\xe95\xc3\t\xf7\xa1q\xc2\xc9\x9b\x91\x0f\x01\x15\x89r'

#  Ensure the key is exactly 32 bytes
if len(SECRET_KEY) != 32:
    raise ValueError("Key must be 32 bytes for AES-256")

#  Ensure the IV is exactly 16 bytes
if len(IV) != 16:
    raise ValueError("IV must be 16 bytes for AES-CBC")


def encrypt_text(text):
    """Encrypts text using AES-256 with a fixed IV."""
    if not text:
        return ""

    cipher = AES.new(SECRET_KEY, AES.MODE_CBC, IV)
    encrypted = cipher.encrypt(pad(text.encode('utf-8'), AES.block_size))
    
    # Combine IV and encrypted data
    encrypted_data = IV + encrypted
    return base64.b64encode(encrypted_data).decode('utf-8')


def decrypt_text(encrypted_text):
    """Decrypts text using AES-256 with a fixed IV."""
    if not encrypted_text:
        return ""

    try:
        encrypted_data = base64.b64decode(encrypted_text)

        if len(encrypted_data) < 16:
            raise ValueError("Invalid encrypted data")

        # Extract the IV and ciphertext
        iv = encrypted_data[:16]
        encrypted = encrypted_data[16:]

        # Use the hardcoded IV for decryption
        cipher = AES.new(SECRET_KEY, AES.MODE_CBC, iv)
        decrypted = unpad(cipher.decrypt(encrypted), AES.block_size).decode('utf-8')
        return decrypted

    except (ValueError, IndexError, base64.binascii.Error) as e:
        print(f"Decryption failed: {str(e)}")
        return ""

#  Example Usage
if __name__ == "__main__":
    while True:
        print("\n--- AES Encryption/Decryption ---")
        print("1. Encrypt Text")
        print("2. Decrypt Text")
        print("3. Exit")
        
        choice = input("Choose an option (1/2/3): ").strip()

        if choice == "1":
            plaintext = input("\nEnter text to encrypt: ")
            encrypted = encrypt_text(plaintext)
            print(f"\n Encrypted: {encrypted}")

        elif choice == "2":
            encrypted_text = input("\nEnter text to decrypt: ")
            decrypted = decrypt_text(encrypted_text)
            print(f"\n Decrypted: {decrypted}")

        elif choice == "3":
            print("\nExiting... ")
            break

        else:
            print("\n Invalid choice. Please select 1, 2, or 3.")