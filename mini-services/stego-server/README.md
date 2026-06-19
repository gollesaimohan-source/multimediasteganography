# 🔐 Secure Multimedia Steganography System

**Live Demo:** [https://multimediasteganography.onrender.com](https://multimediasteganography.onrender.com)

> Hide secret messages or **any file** inside images, audio, or video — encrypted and invisible — with a built-in secure messenger.

---

## ✨ Features

### 🖼️ Multimedia Steganography
- **Images** — JPEG, PNG, WebP, BMP, GIF, TIFF, AVIF, and more
- **Audio** — MP3, WAV, AAC, M4A, OGG, FLAC, and more
- **Video** — MP4, AVI, MOV, MKV, WebM, WMV, and more

### 🔒 Security
- **AES-256-GCM** encryption on all hidden data
- **Password-protected** encoding and decoding
- **Lossless output** (PNG / WAV / MKV) so hidden data survives encoding

### 💬 Inbuilt Secure Messenger
- Register and login with a username and password
- Send and receive messages privately with other registered users
- Attach steganography files directly inside chat
- **PBKDF2 password hashing** for secure credential storage
- Token-based session management

### 📁 Hide Any Data
- Text messages, passwords, notes
- Files — images, PDFs, documents, audio, video, archives, etc.

---

## 🚀 Quick Start (Local)

```bash
# 1. Navigate to this folder
cd mini-services/stego-server

# 2. Install dependencies
npm install

# 3. Start the server
node index.js

# 4. Open in browser
http://localhost:3030/
```

---

## 🎯 How to Use

### Hiding a Text Message
1. Go to **Encode** tab
2. Upload a carrier file (image / audio / video)
3. Select **📝 Text Message**
4. Enter your secret message and a password
5. Click **Encode & Encrypt**
6. Download the stego file

### Hiding a File
1. Go to **Encode** tab
2. Upload a carrier file
3. Select **📁 File**
4. Upload the file to hide and enter a password
5. Click **Encode & Encrypt**
6. Download the stego file

### Extracting Hidden Data
1. Go to **Decode** tab
2. Upload the stego file (must be same type as carrier)
3. Enter the password
4. Click **Decode & Decrypt**
5. View your message or download the hidden file

### Using the Messenger
1. Go to **Messenger** tab
2. **Register** a new account or **Login**
3. Select a user to chat with
4. Send messages or attach stego files

---

## ⚠️ Important: Carrier Type Rule

> You **MUST** use the same file type for encoding and decoding.

| Encode With | Output | Decode With |
|-------------|--------|-------------|
| Any image | PNG (lossless) | PNG |
| Any audio | WAV (lossless) | WAV |
| Any video | MKV (lossless) | MKV |

---

## 📁 Project Structure

```
stego-server/
├── index.js                      # Express server + Auth + Messenger API
├── package.json                  # Dependencies
├── Dockerfile                    # Docker config
├── modules/
│   ├── encryption.js             # AES-256-GCM encryption
│   ├── steganography.js          # Image LSB steganography
│   ├── audio-steganography.js    # Audio steganography
│   ├── video-steganography.js    # Video steganography
│   └── payload-envelope.js       # Data packaging
├── public/
│   ├── index.html                # Main UI (Encode / Decode / Messenger)
│   ├── styles.css                # Styling
│   ├── app.js                    # Frontend logic + Auth + Messenger
│   └── logo.svg                  # Logo
└── data/                         # Auto-created (not in git)
    ├── users.json                # Registered users (hashed passwords)
    └── messages.json             # Messenger messages
```

---

## 🌐 Deploy to Render

| Setting | Value |
|---------|-------|
| **Root Directory** | `mini-services/stego-server` |
| **Build Command** | `npm install` |
| **Start Command** | `node index.js` |

---

## 📊 Capacity Guidelines

| Carrier | Approx. Hidden Data Capacity |
|---------|------------------------------|
| Image (1920×1080 RGB) | ~1.5 MB |
| Audio (1 min, 44.1kHz stereo) | ~5 MB |
| Video (1 min, 1080p) | ~2 MB |

---

## 🔧 Troubleshooting

| Error | Cause | Fix |
|-------|-------|-----|
| `Invalid file type for decoding` | Wrong carrier type | Use same file type as encoding |
| `Message too large` | Data exceeds capacity | Use a larger carrier file |
| `No valid hidden message found` | Wrong password or file | Check password and stego file |
| `Network error` | Server not running | Start server on port 3030 |

---

## Need Help?

1. ✅ Server is running on port 3030
2. ✅ Using same file type for encode/decode
3. ✅ Using same password for encode/decode
4. ✅ Check browser console (F12) for errors

---

**Built with:** Node.js · Express · AES-256-GCM · LSB Steganography · PBKDF2 Auth
