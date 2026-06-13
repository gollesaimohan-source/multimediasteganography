// Secure Multimedia Steganography System

// Detect if running locally
const isLocalhost = window.location.hostname === 'localhost' || 
                    window.location.hostname === '127.0.0.1' ||
                    window.location.hostname === '';
const isStegoServer = window.location.port === '3030' || window.location.hostname.includes('192.168');

// Set API URL
let API_BASE = '/api';
if (isLocalhost && !isStegoServer) {
  API_BASE = 'http://localhost:3030/api';
}

// DOM elements
const navBtns = document.querySelectorAll('.nav-btn');
const pages = document.querySelectorAll('.page');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');

// File type configurations
const fileTypes = {
  image: {
    icon: '📷',
    label: 'Image',
    extension: '.png',
    contentType: 'image/png'
  },
  audio: {
    icon: '🎵',
    label: 'Audio',
    extension: '.wav',
    contentType: 'audio/wav'
  },
  video: {
    icon: '🎬',
    label: 'Video',
    extension: '.mkv',
    contentType: 'video/x-matroska'
  }
};

// Detect file type from File object
function getFileType(file) {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('audio/')) return 'audio';
  if (file.type.startsWith('video/')) return 'video';
  const ext = (file.name || '').toLowerCase().split('.').pop();
  const imageExts = ['jpg', 'jpeg', 'png', 'webp', 'bmp', 'gif', 'tiff', 'tif', 'svg', 'ico', 'avif', 'heic', 'heif', 'psd', 'raw', 'cr2', 'nef'];
  const audioExts = ['mp3', 'wav', 'ogg', 'flac', 'aac', 'm4a', 'wma', 'opus', 'aiff', 'aif', 'aifc', 'au', 'ra', 'wv'];
  const videoExts = ['mp4', 'avi', 'mov', 'mkv', 'webm', 'wmv', 'flv', 'm4v', '3gp', 'ts', 'mts', 'm2ts', 'asf', 'rm', 'rmvb', 'vob', 'ogv'];
  if (imageExts.includes(ext)) return 'image';
  if (audioExts.includes(ext)) return 'audio';
  if (videoExts.includes(ext)) return 'video';
  return 'unknown';
}

// Theme functions
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'bright';
  document.documentElement.setAttribute('data-theme', savedTheme);
  themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'bright';
  const newTheme = currentTheme === 'dark' ? 'bright' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
}

// Page navigation
function showPage(pageName) {
  pages.forEach(page => {
    page.style.display = page.id === `${pageName}-page` ? 'block' : 'none';
  });
  navBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === pageName);
  });
}

// Password toggle
function togglePassword(targetId) {
  const input = document.getElementById(targetId);
  const btn = document.querySelector(`[data-target="${targetId}"]`);
  if (input && btn) {
    input.type = input.type === 'password' ? 'text' : 'password';
    btn.textContent = input.type === 'password' ? '👁️' : '🔒';
  }
}

// File upload preview
function setupFileUpload(isEncode) {
  const prefix = isEncode ? 'encode' : 'decode';
  const container = document.getElementById(`${prefix}FileUpload`);
  const placeholder = document.getElementById(`${prefix}UploadPlaceholder`);
  const previewContainer = document.getElementById(`${prefix}PreviewContainer`);
  const input = document.getElementById(`${prefix}File`);

  if (!container || !input) return;

  input.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (event) => {
      // Hide all previews first
      ['Image', 'Audio', 'Video'].forEach(mediaType => {
        const preview = document.getElementById(`${prefix}${mediaType}Preview`);
        if (preview) {
          preview.style.display = 'none';
          preview.src = '';
        }
      });

      // Detect file type and show appropriate preview
      const fileType = getFileType(file);
      let previewElement;

      if (fileType === 'image') {
        previewElement = document.getElementById(`${prefix}ImagePreview`);
        previewElement.src = event.target.result;
      } else if (fileType === 'audio') {
        previewElement = document.getElementById(`${prefix}AudioPreview`);
        previewElement.src = event.target.result;
      } else if (fileType === 'video') {
        previewElement = document.getElementById(`${prefix}VideoPreview`);
        previewElement.src = event.target.result;
      }

      if (previewElement) {
        previewElement.style.display = 'block';
        previewContainer.style.display = 'block';
        placeholder.style.display = 'none';
      }
    };

    reader.readAsDataURL(file);
  });

  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    container.classList.add('dragover');
  });

  container.addEventListener('dragleave', () => {
    container.classList.remove('dragover');
  });

  container.addEventListener('drop', (e) => {
    e.preventDefault();
    container.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) {
      input.files = e.dataTransfer.files;
      input.dispatchEvent(new Event('change'));
    }
  });
}

// Setup secret file upload (for hiding files inside media)
function setupSecretFileUpload() {
  const container = document.getElementById('secretFileUpload');
  const placeholder = document.getElementById('secretUploadPlaceholder');
  const previewContainer = document.getElementById('secretFilePreviewContainer');
  const input = document.getElementById('secretFile');

  if (!container || !input) return;

  input.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Show file info
    document.getElementById('secretFileName').textContent = `File: ${file.name}`;
    document.getElementById('secretFileSize').textContent = `Size: ${formatFileSize(file.size)}`;

    previewContainer.style.display = 'block';
    placeholder.style.display = 'none';
  });

  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    container.classList.add('dragover');
  });

  container.addEventListener('dragleave', () => {
    container.classList.remove('dragover');
  });

  container.addEventListener('drop', (e) => {
    e.preventDefault();
    container.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) {
      input.files = e.dataTransfer.files;
      input.dispatchEvent(new Event('change'));
    }
  });
}

// Format file size
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Convert file to base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // Remove data URL prefix (e.g., "data:image/png;base64,")
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
}

// Setup data type selector
function setupDataTypeSelector() {
  const radioButtons = document.querySelectorAll('input[name="dataType"]');
  const textGroup = document.getElementById('textMessageGroup');
  const fileGroup = document.getElementById('secretFileGroup');
  const messageInput = document.getElementById('encodeMessage');
  const secretFileInput = document.getElementById('secretFile');

  radioButtons.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'text') {
        textGroup.style.display = 'block';
        fileGroup.style.display = 'none';
        messageInput.required = true;
        secretFileInput.required = false;
      } else {
        textGroup.style.display = 'none';
        fileGroup.style.display = 'block';
        messageInput.required = false;
        secretFileInput.required = true;
      }
    });
  });
}

// Show result message
function showResult(id, success, message) {
  const card = document.getElementById(id);
  const icon = card.querySelector('.result-icon');
  const msg = card.querySelector('.result-message');
  
  card.className = 'result-card ' + (success ? 'success' : 'error');
  icon.textContent = success ? '✅' : '❌';
  msg.textContent = message;
  card.style.display = 'block';
}

// Encode function
async function encode(e) {
  e.preventDefault();

  const btn = document.getElementById('encodeBtn');
  const btnText = btn.querySelector('.btn-text');
  const btnLoader = btn.querySelector('.btn-loader');

  hideResult('encodeResult');
  document.getElementById('stegoResult').style.display = 'none';

  btn.disabled = true;
  btnText.style.display = 'none';
  btnLoader.style.display = 'inline';

  try {
    // Get the selected data type
    const dataType = document.querySelector('input[name="dataType"]:checked').value;
    let messageToSend = '';

    // Prepare the data to send
    if (dataType === 'file') {
      const secretFile = document.getElementById('secretFile').files[0];
      if (!secretFile) {
        showResult('encodeResult', false, 'Please select a file to hide.');
        return;
      }

      // Convert file to base64 with metadata
      const base64Data = await fileToBase64(secretFile);
      // Format: FILE::filename::mimetype::base64data
      messageToSend = `FILE::${secretFile.name}::${secretFile.type}::${base64Data}`;
    } else {
      // Plain text message
      messageToSend = document.getElementById('encodeMessage').value;
    }

    // Get carrier file type
    const carrierFile = document.getElementById('encodeFile').files[0];
    const carrierFileType = getFileType(carrierFile);

    // Create FormData
    const formData = new FormData();
    const password = document.getElementById('encodePassword').value;

    formData.append('file', carrierFile);
    formData.append('message', messageToSend);
    formData.append('password', password);
    if (carrierFileType !== 'unknown') {
      formData.append('carrierType', carrierFileType); // Add carrier type for validation
    }

    let url = `${API_BASE}/encode`;
    if (!isLocalhost && !isStegoServer) url += '?XTransformPort=3030';

    const response = await fetch(url, {
      method: 'POST',
      body: formData
    });

    if (response.ok) {
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      // Get file type from the uploaded file
      const fileInput = document.getElementById('encodeFile');
      const uploadedFile = fileInput.files[0];
      const fileType = getFileType(uploadedFile);
      const config = fileTypes[fileType] || fileTypes.image;

      // Use lossless output extension for download
      const outputExtension = config.extension;

      // Hide all stego previews
      ['stegoImage', 'stegoAudio', 'stegoVideo'].forEach(id => {
        document.getElementById(id).style.display = 'none';
      });

      // Show appropriate preview
      let previewElement;
      if (fileType === 'image') {
        previewElement = document.getElementById('stegoImage');
        previewElement.src = blobUrl;
      } else if (fileType === 'audio') {
        previewElement = document.getElementById('stegoAudio');
        previewElement.src = blobUrl;
      } else if (fileType === 'video') {
        previewElement = document.getElementById('stegoVideo');
        previewElement.src = blobUrl;
      }

      if (previewElement) {
        previewElement.style.display = 'block';
      }

      // Update title and description
      const dataTypeText = dataType === 'file' ? 'file' : 'message';
      document.getElementById('stegoTitle').textContent = `Stego ${config.label} Ready`;
      document.getElementById('stegoDescription').textContent =
        `Your ${dataTypeText} has been encrypted and hidden in this ${config.label.toLowerCase()} (${outputExtension.substring(1).toUpperCase()}) using AES-256-GCM encryption and LSB steganography. This lossless format ensures reliable decoding.`;

      document.getElementById('stegoResult').style.display = 'block';

      document.getElementById('downloadStego').onclick = () => {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `stego_${Date.now()}${outputExtension}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      };

      showResult('encodeResult', true, `${dataTypeText.charAt(0).toUpperCase() + dataTypeText.slice(1)} encoded successfully!`);
    } else {
      const error = await response.json();
      showResult('encodeResult', false, error.error || 'Encoding failed');
    }
  } catch (error) {
    console.error(error);
    showResult('encodeResult', false, 'Network error. Please try again.');
  } finally {
    btn.disabled = false;
    btnText.style.display = 'inline';
    btnLoader.style.display = 'none';
  }
}

// Decode function
async function decode(e) {
  e.preventDefault();

  const btn = document.getElementById('decodeBtn');
  const btnText = btn.querySelector('.btn-text');
  const btnLoader = btn.querySelector('.btn-loader');

  hideResult('decodeResult');
  document.getElementById('decodedMessageCard').style.display = 'none';

  btn.disabled = true;
  btnText.style.display = 'none';
  btnLoader.style.display = 'inline';

  try {
    let url = `${API_BASE}/decode`;
    if (!isLocalhost && !isStegoServer) url += '?XTransformPort=3030';

    const response = await fetch(url, {
      method: 'POST',
      body: new FormData(e.target)
    });

    const data = await response.json();

    if (data.success) {
      const decodedData = data.message;

      // Check if the decoded data is a file
      if (decodedData.startsWith('FILE::')) {
        // Parse file data: FILE::filename::mimetype::base64data
        const parts = decodedData.split('::');
        if (parts.length >= 4) {
          const filename = parts[1];
          const mimetype = parts[2];
          const base64Data = parts[3];

          // Show file download
          document.getElementById('decodedMessage').style.display = 'none';
          document.getElementById('decodedFileContainer').style.display = 'block';
          document.getElementById('decodedFileInfo').textContent =
            `Hidden file found: ${filename} (${formatFileSize(Math.round(base64Data.length * 0.75))})`;

          // Setup download button
          const downloadBtn = document.getElementById('downloadDecodedFile');
          downloadBtn.onclick = () => {
            // Convert base64 back to blob
            const byteCharacters = atob(base64Data);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: mimetype });
            const blobUrl = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(blobUrl);
          };
        }
      } else {
        // Plain text message
        document.getElementById('decodedMessage').textContent = decodedData;
        document.getElementById('decodedMessage').style.display = 'block';
        document.getElementById('decodedFileContainer').style.display = 'none';
      }

      document.getElementById('decodedMessageCard').style.display = 'block';
      showResult('decodeResult', true, 'Data decoded successfully!');
    } else {
      showResult('decodeResult', false, data.error || 'Decoding failed');
    }
  } catch (error) {
    console.error(error);
    showResult('decodeResult', false, 'Network error. Please try again.');
  } finally {
    btn.disabled = false;
    btnText.style.display = 'inline';
    btnLoader.style.display = 'none';
  }
}

function hideResult(id) {
  document.getElementById(id).style.display = 'none';
}

// Convert video to MKV function
async function convertVideo(e) {
  e.preventDefault();
  
  const btn = document.getElementById('convertBtn');
  const btnText = btn.querySelector('.btn-text');
  const btnLoader = btn.querySelector('.btn-loader');
  
  hideResult('convertResult');
  
  btn.disabled = true;
  btnText.style.display = 'none';
  btnLoader.style.display = 'inline';

  try {
    let url = `${API_BASE}/convert-video`;
    if (!isLocalhost && !isStegoServer) url += '?XTransformPort=3030';

    const response = await fetch(url, {
      method: 'POST',
      body: new FormData(e.target)
    });

    if (response.ok) {
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      // Show download button
      document.getElementById('convertResult').innerHTML = `
        <div class="result-content">
          <span class="result-icon">✅</span>
          <span class="result-message">Video converted successfully!</span>
          <button id="downloadConverted" class="btn btn-primary" style="margin-top: 1rem;">Download MKV File</button>
        </div>
      `;
      document.getElementById('convertResult').style.display = 'block';
      
      // Setup download button
      document.getElementById('downloadConverted').onclick = () => {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `converted_${Date.now()}.mkv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      };
    } else {
      const error = await response.json();
      showResult('convertResult', false, error.error || 'Conversion failed');
    }
  } catch (error) {
    console.error(error);
    showResult('convertResult', false, 'Network error. Please try again.');
  } finally {
    btn.disabled = false;
    btnText.style.display = 'inline';
    btnLoader.style.display = 'none';
  }
}

// Setup convert file upload
function setupConvertUpload() {
  const container = document.getElementById('convertFileUpload');
  const placeholder = document.getElementById('convertUploadPlaceholder');
  const previewContainer = document.getElementById('convertPreviewContainer');
  const input = document.getElementById('convertFile');
  const preview = document.getElementById('convertPreview');

  if (!container || !input || !preview) return;

  input.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    
    reader.onload = (event) => {
      preview.style.display = 'block';
      preview.src = event.target.result;
      previewContainer.style.display = 'block';
      placeholder.style.display = 'none';
    };
    
    reader.readAsDataURL(file);
  });

  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    container.classList.add('dragover');
  });

  container.addEventListener('dragleave', () => {
    container.classList.remove('dragover');
  });

  container.addEventListener('drop', (e) => {
    e.preventDefault();
    container.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) {
      input.files = e.dataTransfer.files;
      input.dispatchEvent(new Event('change'));
    }
  });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  themeToggle.addEventListener('click', toggleTheme);

  navBtns.forEach(btn => {
    btn.addEventListener('click', (e) => showPage(e.target.dataset.page));
  });

  document.querySelectorAll('.hero-buttons .btn').forEach(btn => {
    btn.addEventListener('click', (e) => showPage(e.target.dataset.page));
  });

  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', () => togglePassword(btn.dataset.target));
  });

  setupFileUpload(true);  // encode
  setupFileUpload(false); // decode
  setupConvertUpload();  // convert
  setupSecretFileUpload();  // secret file upload
  setupDataTypeSelector();  // data type selector

  document.getElementById('encodeForm').addEventListener('submit', encode);
  document.getElementById('decodeForm').addEventListener('submit', decode);
  document.getElementById('convertForm').addEventListener('submit', convertVideo);

  // Messenger DOM element event listeners
  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) loginBtn.addEventListener('click', loginUser);

  const registerBtn = document.getElementById('registerBtn');
  if (registerBtn) registerBtn.addEventListener('click', registerUser);

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logoutUser);

  const startChatBtn = document.getElementById('startChatBtn');
  if (startChatBtn) startChatBtn.addEventListener('click', startPrivateChat);

  const attachStegoBtn = document.getElementById('attachStegoBtn');
  if (attachStegoBtn) attachStegoBtn.addEventListener('click', toggleStegoPanel);

  const closeStegoPanelBtn = document.getElementById('closeStegoPanelBtn');
  if (closeStegoPanelBtn) closeStegoPanelBtn.addEventListener('click', () => {
    document.getElementById('stegoAttachmentPanel').style.display = 'none';
  });

  const chatInputForm = document.getElementById('chatInputForm');
  if (chatInputForm) chatInputForm.addEventListener('submit', sendTextMessage);

  const chatStegoForm = document.getElementById('chatStegoForm');
  if (chatStegoForm) chatStegoForm.addEventListener('submit', sendStegoFile);

  setupChatDataTypeSelector();
});

// Messenger State Variables
let currentUsername = localStorage.getItem('messenger_username') || '';
let currentUserToken = localStorage.getItem('messenger_token') || '';
let currentChatRecipient = 'global';
let messengerPollInterval = null;
let knownMessagesCount = 0;
let activeChatRecipients = ['global']; // Sidebar chat destinations

function initMessenger() {
  const savedUsername = localStorage.getItem('messenger_username');
  const savedToken = localStorage.getItem('messenger_token');
  
  if (savedUsername && savedToken) {
    currentUsername = savedUsername;
    currentUserToken = savedToken;
    
    document.getElementById('authFormContainer').style.display = 'none';
    document.getElementById('profileStatusContainer').style.display = 'block';
    document.getElementById('profileStatus').textContent = `Logged in as: ${currentUsername}`;
    
    enableChatInputs(true);
    renderChatList();
    fetchMessages();
    startMessengerPolling();
  } else {
    document.getElementById('authFormContainer').style.display = 'block';
    document.getElementById('profileStatusContainer').style.display = 'none';
    enableChatInputs(false);
  }
}

function startMessengerPolling() {
  if (messengerPollInterval) clearInterval(messengerPollInterval);
  
  // Update messages and active list every 3 seconds
  messengerPollInterval = setInterval(() => {
    if (currentUsername && currentUserToken) {
      fetchMessages();
      updateActiveChats();
    }
  }, 3000);
}

function stopMessengerPolling() {
  if (messengerPollInterval) {
    clearInterval(messengerPollInterval);
    messengerPollInterval = null;
  }
}

function enableChatInputs(enabled) {
  const msgInput = document.getElementById('chatMessageInput');
  const sendBtn = document.getElementById('sendMsgBtn');
  const attachBtn = document.getElementById('attachStegoBtn');
  
  if (msgInput) msgInput.disabled = !enabled;
  if (sendBtn) sendBtn.disabled = !enabled;
  if (attachBtn) attachBtn.disabled = !enabled;
  
  if (!enabled) {
    document.getElementById('messagesFeed').innerHTML = 
      '<div class="feed-placeholder">Please register or login to start messaging.</div>';
  }
}

async function registerUser() {
  const usernameInput = document.getElementById('messengerUsername');
  const passwordInput = document.getElementById('messengerPassword');
  
  const username = usernameInput ? usernameInput.value.trim() : '';
  const password = passwordInput ? passwordInput.value : '';
  
  if (!username) {
    alert('Please enter a username');
    return;
  }
  if (!password || password.length < 6) {
    alert('Password must be at least 6 characters long');
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    const data = await response.json();
    if (data.success) {
      currentUsername = data.username;
      currentUserToken = data.token;
      localStorage.setItem('messenger_username', currentUsername);
      localStorage.setItem('messenger_token', currentUserToken);
      
      if (passwordInput) passwordInput.value = '';
      initMessenger();
    } else {
      alert(data.error || 'Registration failed');
    }
  } catch (e) {
    console.error('Registration error:', e);
    alert('Network error during registration');
  }
}

async function loginUser() {
  const usernameInput = document.getElementById('messengerUsername');
  const passwordInput = document.getElementById('messengerPassword');
  
  const username = usernameInput ? usernameInput.value.trim() : '';
  const password = passwordInput ? passwordInput.value : '';
  
  if (!username || !password) {
    alert('Please enter both username and password');
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    const data = await response.json();
    if (data.success) {
      currentUsername = data.username;
      currentUserToken = data.token;
      localStorage.setItem('messenger_username', currentUsername);
      localStorage.setItem('messenger_token', currentUserToken);
      
      if (passwordInput) passwordInput.value = '';
      initMessenger();
    } else {
      alert(data.error || 'Login failed');
    }
  } catch (e) {
    console.error('Login error:', e);
    alert('Network error during login');
  }
}

async function logoutUser() {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${currentUserToken}` }
    });
  } catch (e) {
    console.error('Logout request failed:', e);
  }
  
  // Clear local state
  currentUsername = '';
  currentUserToken = '';
  localStorage.removeItem('messenger_username');
  localStorage.removeItem('messenger_token');
  
  const usernameInput = document.getElementById('messengerUsername');
  const passwordInput = document.getElementById('messengerPassword');
  if (usernameInput) usernameInput.value = '';
  if (passwordInput) passwordInput.value = '';
  
  stopMessengerPolling();
  enableChatInputs(false);
  
  // Show auth fields
  document.getElementById('authFormContainer').style.display = 'block';
  document.getElementById('profileStatusContainer').style.display = 'none';
  
  // Reset chats
  activeChatRecipients = ['global'];
  currentChatRecipient = 'global';
  document.getElementById('chatHeaderTitle').textContent = 'Global Lobby';
  renderChatList();
}

function renderChatList() {
  const chatListContainer = document.getElementById('chatList');
  if (!chatListContainer) return;
  
  chatListContainer.innerHTML = '';
  
  activeChatRecipients.forEach(rec => {
    const item = document.createElement('div');
    item.className = `chat-item ${currentChatRecipient === rec ? 'active' : ''}`;
    item.dataset.recipient = rec;
    
    const isGlobal = rec === 'global';
    item.innerHTML = `
      <span class="chat-icon">${isGlobal ? '👥' : '👤'}</span>
      <span class="chat-name">${isGlobal ? 'Global Lobby' : rec}</span>
    `;
    
    item.addEventListener('click', () => {
      selectChat(rec);
    });
    
    chatListContainer.appendChild(item);
  });
}

function selectChat(recipient) {
  currentChatRecipient = recipient;
  const isGlobal = recipient === 'global';
  document.getElementById('chatHeaderTitle').textContent = isGlobal ? 'Global Lobby' : recipient;
  const headerIcon = document.querySelector('.chat-header-icon');
  if (headerIcon) headerIcon.textContent = isGlobal ? '👥' : '👤';
  
  renderChatList();
  fetchMessages(true); // force scroll to bottom
}

function startPrivateChat() {
  const recipientInput = document.getElementById('newChatRecipient');
  const recipient = recipientInput.value.trim();
  if (!recipient) {
    alert('Please enter a recipient username');
    return;
  }
  if (recipient.toLowerCase() === 'global') {
    alert('Cannot start a private chat with "global"');
    return;
  }
  if (recipient.toLowerCase() === currentUsername.toLowerCase()) {
    alert('Cannot start a private chat with yourself');
    return;
  }
  
  const normalizedRecipient = recipient.toLowerCase();
  if (!activeChatRecipients.includes(normalizedRecipient)) {
    activeChatRecipients.push(normalizedRecipient);
  }
  recipientInput.value = '';
  selectChat(normalizedRecipient);
}

async function updateActiveChats() {
  if (!currentUserToken) return;
  try {
    const response = await fetch(`${API_BASE}/active-users`, {
      headers: { 'Authorization': `Bearer ${currentUserToken}` }
    });
    
    if (response.status === 401 || response.status === 403) {
      logoutUser();
      return;
    }
    
    const data = await response.json();
    if (data.success) {
      let changed = false;
      data.users.forEach(user => {
        if (user !== currentUsername && !activeChatRecipients.includes(user)) {
          activeChatRecipients.push(user);
          changed = true;
        }
      });
      if (changed) {
        renderChatList();
      }
    }
  } catch (e) {
    console.error('Error fetching active chats:', e);
  }
}

async function fetchMessages(forceScroll = false) {
  if (!currentUsername || !currentUserToken) return;
  try {
    const response = await fetch(`${API_BASE}/messages?username=${encodeURIComponent(currentUsername)}`, {
      headers: { 'Authorization': `Bearer ${currentUserToken}` }
    });
    
    if (response.status === 401 || response.status === 403) {
      logoutUser();
      return;
    }
    
    const data = await response.json();
    if (data.success) {
      const allMessages = data.messages;
      const filtered = allMessages.filter(msg => {
        if (currentChatRecipient === 'global') {
          return msg.recipient === 'global';
        } else {
          return (msg.sender === currentUsername && msg.recipient === currentChatRecipient) ||
                 (msg.sender === currentChatRecipient && msg.recipient === currentUsername);
        }
      });
      
      const feed = document.getElementById('messagesFeed');
      if (!feed) return;
      const isAtBottom = feed.scrollHeight - feed.scrollTop <= feed.clientHeight + 100;
      
      if (filtered.length !== knownMessagesCount || forceScroll) {
        knownMessagesCount = filtered.length;
        renderMessages(filtered);
        if (isAtBottom || forceScroll) {
          feed.scrollTop = feed.scrollHeight;
        }
      }
    }
  } catch (e) {
    console.error('Error fetching messages:', e);
  }
}

function renderMessages(messages) {
  const feed = document.getElementById('messagesFeed');
  if (!feed) return;
  feed.innerHTML = '';
  
  if (messages.length === 0) {
    feed.innerHTML = '<div class="feed-placeholder">No messages in this chat yet. Start the conversation!</div>';
    return;
  }

  messages.forEach(msg => {
    const isSent = msg.sender === currentUsername;
    const bubble = document.createElement('div');
    bubble.className = `message-bubble ${isSent ? 'sent' : 'received'}`;
    
    const timeStr = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    let contentHtml = '';
    if (msg.type === 'file') {
      const isStego = msg.isStego;
      const sizeStr = formatFileSize(msg.fileSize);
      let fileIcon = '📄';
      if (msg.fileType === 'image') fileIcon = '📷';
      else if (msg.fileType === 'audio') fileIcon = '🎵';
      else if (msg.fileType === 'video') fileIcon = '🎬';

      contentHtml = `
        <div class="message-attachment">
          <div class="attachment-info">
            <span class="attachment-icon">${fileIcon}</span>
            <div class="attachment-details">
              <span class="attachment-name">${msg.content}</span>
              <span class="attachment-size">${sizeStr}</span>
              ${isStego ? '<span class="attachment-tag">Encrypted Stego</span>' : ''}
            </div>
          </div>
          <div class="attachment-actions">
            <button class="attachment-btn-sm download-attachment-btn">📥 Download</button>
            ${isStego ? `<button class="attachment-btn-sm decode-attachment-btn">🔓 Decode</button>` : ''}
          </div>
          ${isStego ? `
          <div class="quick-decode-container" style="display: none;" id="decode_panel_${msg.id}">
            <div class="quick-decode-input-row">
              <input type="password" class="quick-decode-input" placeholder="Enter password..." id="decode_pwd_${msg.id}">
              <button class="quick-decode-btn" data-msg-id="${msg.id}" data-url="${msg.fileUrl}">Decode</button>
            </div>
            <div class="quick-decode-result" style="display: none;" id="decode_res_${msg.id}"></div>
          </div>
          ` : ''}
        </div>
      `;
    } else {
      contentHtml = `<p class="message-text">${escapeHtml(msg.content)}</p>`;
    }

    bubble.innerHTML = `
      <div class="message-meta">
        <span class="message-sender">${isSent ? 'You' : msg.sender}</span>
        <span class="message-time">${timeStr}</span>
      </div>
      ${contentHtml}
    `;

    // Attach download and decode handlers
    if (msg.type === 'file') {
      const dlBtn = bubble.querySelector('.download-attachment-btn');
      if (dlBtn) {
        dlBtn.addEventListener('click', () => {
          const a = document.createElement('a');
          a.href = msg.fileUrl;
          a.download = msg.content;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        });
      }

      if (msg.isStego) {
        const decToggleBtn = bubble.querySelector('.decode-attachment-btn');
        const decPanel = bubble.querySelector(`#decode_panel_${msg.id}`);
        if (decToggleBtn && decPanel) {
          decToggleBtn.addEventListener('click', () => {
            decPanel.style.display = decPanel.style.display === 'none' ? 'flex' : 'none';
          });
        }

        const decSubmitBtn = bubble.querySelector(`.quick-decode-btn`);
        if (decSubmitBtn) {
          decSubmitBtn.addEventListener('click', () => {
            performQuickDecode(msg.id, msg.fileUrl);
          });
        }
      }
    }

    feed.appendChild(bubble);
  });
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

async function sendTextMessage(e) {
  e.preventDefault();
  const input = document.getElementById('chatMessageInput');
  const text = input.value.trim();
  if (!text || !currentUserToken) return;
  
  input.disabled = true;
  try {
    const response = await fetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentUserToken}`
      },
      body: JSON.stringify({
        sender: currentUsername,
        recipient: currentChatRecipient,
        message: text
      })
    });
    
    if (response.status === 401 || response.status === 403) {
      logoutUser();
      return;
    }

    const data = await response.json();
    if (data.success) {
      input.value = '';
      fetchMessages(true);
    } else {
      alert(data.error || 'Failed to send message');
    }
  } catch (err) {
    console.error('Error sending message:', err);
  } finally {
    input.disabled = false;
    input.focus();
  }
}

async function performQuickDecode(msgId, fileUrl) {
  const passwordInput = document.getElementById(`decode_pwd_${msgId}`);
  const password = passwordInput ? passwordInput.value.trim() : '';
  const resultDiv = document.getElementById(`decode_res_${msgId}`);
  
  if (!resultDiv) return;

  if (!password) {
    resultDiv.textContent = 'Password is required';
    resultDiv.className = 'quick-decode-result error';
    resultDiv.style.display = 'block';
    return;
  }

  resultDiv.textContent = 'Decoding...';
  resultDiv.className = 'quick-decode-result';
  resultDiv.style.display = 'block';

  try {
    const fileResponse = await fetch(fileUrl);
    const fileBlob = await fileResponse.blob();
    const originalFilename = fileUrl.split('/').pop();
    
    const file = new File([fileBlob], originalFilename, { type: fileBlob.type });
    const formData = new FormData();
    formData.append('file', file);
    formData.append('password', password);

    let url = `${API_BASE}/decode`;
    if (!isLocalhost && !isStegoServer) url += '?XTransformPort=3030';

    const decodeResponse = await fetch(url, {
      method: 'POST',
      body: formData
    });
    const decodeData = await decodeResponse.json();

    if (decodeData.success) {
      const decodedMessage = decodeData.message;
      if (decodedMessage.startsWith('FILE::')) {
        const parts = decodedMessage.split('::');
        if (parts.length >= 4) {
          const filename = parts[1];
          const mimetype = parts[2];
          const base64Data = parts[3];

          resultDiv.innerHTML = `
            <div><strong>Hidden File Found!</strong></div>
            <div>Name: ${filename}</div>
            <button class="attachment-btn-sm" id="download_quick_${msgId}" style="margin-top: 6px; background: var(--success-color); color: white;">📥 Download File</button>
          `;
          resultDiv.className = 'quick-decode-result success';

          const quickDl = document.getElementById(`download_quick_${msgId}`);
          if (quickDl) {
            quickDl.onclick = () => {
              const byteCharacters = atob(base64Data);
              const byteNumbers = new Array(byteCharacters.length);
              for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
              }
              const byteArray = new Uint8Array(byteNumbers);
              const blob = new Blob([byteArray], { type: mimetype });
              const dlUrl = URL.createObjectURL(blob);

              const a = document.createElement('a');
              a.href = dlUrl;
              a.download = filename;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(dlUrl);
            };
          }
        } else {
          resultDiv.textContent = 'Invalid file package';
          resultDiv.className = 'quick-decode-result error';
        }
      } else {
        resultDiv.innerHTML = `<strong>Decoded message:</strong> <br>${escapeHtml(decodedMessage)}`;
        resultDiv.className = 'quick-decode-result success';
      }
    } else {
      resultDiv.textContent = decodeData.error || 'Failed to decode. Wrong password?';
      resultDiv.className = 'quick-decode-result error';
    }
  } catch (err) {
    console.error(err);
    resultDiv.textContent = 'Network or decoding error';
    resultDiv.className = 'quick-decode-result error';
  }
}

function toggleStegoPanel() {
  const panel = document.getElementById('stegoAttachmentPanel');
  if (!panel) return;
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
}

function setupChatDataTypeSelector() {
  const radioButtons = document.querySelectorAll('input[name="chatDataType"]');
  const textGroup = document.getElementById('chatTextMessageGroup');
  const fileGroup = document.getElementById('chatSecretFileGroup');
  const messageInput = document.getElementById('chatSecretMessage');
  const secretFileInput = document.getElementById('chatSecretFile');

  if (!radioButtons || !textGroup || !fileGroup) return;

  radioButtons.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'text') {
        textGroup.style.display = 'block';
        fileGroup.style.display = 'none';
        if (messageInput) messageInput.required = true;
        if (secretFileInput) secretFileInput.required = false;
      } else {
        textGroup.style.display = 'none';
        fileGroup.style.display = 'block';
        if (messageInput) messageInput.required = false;
        if (secretFileInput) secretFileInput.required = true;
      }
    });
  });
}

async function sendStegoFile(e) {
  e.preventDefault();
  
  const carrierFile = document.getElementById('chatCarrierFile').files[0];
  const password = document.getElementById('chatStegoPassword').value;
  const dataType = document.querySelector('input[name="chatDataType"]:checked').value;
  
  if (!carrierFile) {
    alert('Please select a carrier file');
    return;
  }
  if (!password) {
    alert('Password is required');
    return;
  }
  if (!currentUserToken) {
    alert('Unauthorized: session not found');
    return;
  }

  const btn = document.getElementById('sendStegoSubmitBtn');
  const btnText = btn.querySelector('.btn-text');
  const btnLoader = btn.querySelector('.btn-loader');
  
  btn.disabled = true;
  btnText.style.display = 'none';
  btnLoader.style.display = 'inline';

  try {
    let messageToSend = '';
    if (dataType === 'file') {
      const secretFile = document.getElementById('chatSecretFile').files[0];
      if (!secretFile) {
        alert('Please select a file to hide');
        return;
      }
      const base64Data = await fileToBase64(secretFile);
      messageToSend = `FILE::${secretFile.name}::${secretFile.type}::${base64Data}`;
    } else {
      messageToSend = document.getElementById('chatSecretMessage').value;
      if (!messageToSend.trim()) {
        alert('Secret message is required');
        return;
      }
    }

    const carrierFileType = getFileType(carrierFile);

    const encodeFormData = new FormData();
    encodeFormData.append('file', carrierFile);
    encodeFormData.append('message', messageToSend);
    encodeFormData.append('password', password);
    if (carrierFileType !== 'unknown') {
      encodeFormData.append('carrierType', carrierFileType);
    }

    let encodeUrl = `${API_BASE}/encode`;
    if (!isLocalhost && !isStegoServer) encodeUrl += '?XTransformPort=3030';

    const encodeResponse = await fetch(encodeUrl, {
      method: 'POST',
      body: encodeFormData
    });

    if (!encodeResponse.ok) {
      const err = await encodeResponse.json();
      throw new Error(err.error || 'Encoding failed');
    }

    const stegoBlob = await encodeResponse.blob();
    const config = fileTypes[carrierFileType] || fileTypes.image;
    const outputExtension = config.extension;
    const stegoFile = new File([stegoBlob], `stego_${Date.now()}${outputExtension}`, { type: stegoBlob.type });

    const chatFormData = new FormData();
    chatFormData.append('sender', currentUsername);
    chatFormData.append('recipient', currentChatRecipient);
    chatFormData.append('file', stegoFile);
    chatFormData.append('fileType', carrierFileType);
    chatFormData.append('isStego', 'true');

    const chatResponse = await fetch(`${API_BASE}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${currentUserToken}`
      },
      body: chatFormData
    });
    
    if (chatResponse.status === 401 || chatResponse.status === 403) {
      logoutUser();
      return;
    }

    const chatData = await chatResponse.json();

    if (chatData.success) {
      document.getElementById('chatStegoForm').reset();
      document.getElementById('stegoAttachmentPanel').style.display = 'none';
      document.getElementById('chatTextMessageGroup').style.display = 'block';
      document.getElementById('chatSecretFileGroup').style.display = 'none';
      
      fetchMessages(true);
    } else {
      alert(chatData.error || 'Failed to send stego file to chat');
    }

  } catch (err) {
    console.error(err);
    alert(err.message || 'Error creating or sending stego');
  } finally {
    btn.disabled = false;
    btnText.style.display = 'inline';
    btnLoader.style.display = 'none';
  }
}

// Modify showPage helper to support initializing messenger
const originalShowPage = showPage;
showPage = function(pageName) {
  originalShowPage(pageName);
  if (pageName === 'messenger') {
    initMessenger();
  } else {
    stopMessengerPolling();
  }
};

