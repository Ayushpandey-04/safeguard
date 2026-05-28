// ============================================================
// SAFEGUARD APP — Complete JavaScript
// ============================================================

// ---- STATE VARIABLES ----
let countdownTimer = null;
let countdownSeconds = 10;
let walkTimer = null;
let walkMinutes = 20;
let calcInput = '';
let calcEqualPresses = 0;
let sosAudio = null;
let isFlashing = false;
let speechRecognition = null;
let isSpeechActive = false;

// ============================================================
// PAGE NAVIGATION
// ============================================================
function showPage(page) {
  // Hide everything first
  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('contacts-page').classList.add('hidden');
  document.getElementById('fake-call-page').classList.add('hidden');
  document.getElementById('timer-page').classList.add('hidden');
  document.getElementById('tips-page').classList.add('hidden');

  if (page === 'main') {
    document.getElementById('main-app').classList.remove('hidden');
  } else {
    const el = document.getElementById(page);
    if (el) el.classList.remove('hidden');
  }
}

// ============================================================
// FEATURE 4 — CALL EMERGENCY NUMBERS
// ============================================================
function callEmergency(number) {
  window.location.href = number;
}

// ============================================================
// FEATURE 2 — GET GPS LOCATION
// ============================================================
function getLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject('Geolocation not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const link = `https://maps.google.com/?q=${lat},${lng}`;
        resolve(link);
      },
      (err) => {
        // If location denied, still send alert without map
        resolve('Location not available');
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  });
}

// ============================================================
// FEATURE 3 — SEND WHATSAPP ALERTS
// ============================================================
async function sendWhatsAppAlerts() {
  const locationLink = await getLocation();
  const contacts = loadContacts();

  const message = encodeURIComponent(
    `🚨 EMERGENCY! I need help immediately!\n\nMy location: ${locationLink}\n\nPlease call me right now!\n\n— Sent from SafeGuard Safety App`
  );

  let sent = false;
  for (const contact of contacts) {
    if (contact.phone) {
      const url = `https://wa.me/${contact.phone}?text=${message}`;
      window.open(url, '_blank');
      sent = true;
      // Small delay between opening multiple tabs
      await new Promise(r => setTimeout(r, 800));
    }
  }

  if (!sent) {
    alert('No emergency contacts saved! Go to Contacts and add at least one number first.');
  }
}

// ============================================================
// FEATURE 5 — SAVE & LOAD CONTACTS
// ============================================================
function saveContacts() {
  const contacts = [
    { name: document.getElementById('name1').value, phone: document.getElementById('phone1').value },
    { name: document.getElementById('name2').value, phone: document.getElementById('phone2').value },
    { name: document.getElementById('name3').value, phone: document.getElementById('phone3').value },
  ];
  localStorage.setItem('safeguard_contacts', JSON.stringify(contacts));

  const msg = document.getElementById('save-msg');
  msg.classList.remove('hidden');
  setTimeout(() => msg.classList.add('hidden'), 3000);
}

function loadContacts() {
  const saved = localStorage.getItem('safeguard_contacts');
  if (!saved) return [];
  return JSON.parse(saved).filter(c => c.phone && c.phone.trim() !== '');
}

function loadContactsIntoForm() {
  const contacts = JSON.parse(localStorage.getItem('safeguard_contacts') || '[]');
  if (contacts[0]) { document.getElementById('name1').value = contacts[0].name || ''; document.getElementById('phone1').value = contacts[0].phone || ''; }
  if (contacts[1]) { document.getElementById('name2').value = contacts[1].name || ''; document.getElementById('phone2').value = contacts[1].phone || ''; }
  if (contacts[2]) { document.getElementById('name3').value = contacts[2].name || ''; document.getElementById('phone3').value = contacts[2].phone || ''; }
}

// Load contacts into form when page opens
document.getElementById('contacts-page').addEventListener('click', () => {
  loadContactsIntoForm();
}, { once: false });

// ============================================================
// FEATURE 7 — ALARM SOUND (Web Audio API)
// ============================================================
function startAlarm() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();

    function beep(startTime) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, startTime);
      osc.frequency.setValueAtTime(1200, startTime + 0.1);
      gain.gain.setValueAtTime(0.8, startTime);
      gain.gain.setValueAtTime(0, startTime + 0.2);
      osc.start(startTime);
      osc.stop(startTime + 0.2);
    }

    // Play repeating beeps
    sosAudio = setInterval(() => {
      const now = ctx.currentTime;
      beep(now);
      beep(now + 0.25);
      beep(now + 0.5);
    }, 600);
  } catch (e) {
    console.log('Audio not available:', e);
  }
}

function stopAlarm() {
  if (sosAudio) {
    clearInterval(sosAudio);
    sosAudio = null;
  }
}

// ============================================================
// FEATURE 7 — SCREEN FLASH
// ============================================================
function startFlash() {
  isFlashing = true;
  document.body.classList.add('flashing');
}

function stopFlash() {
  isFlashing = false;
  document.body.classList.remove('flashing');
}

// ============================================================
// FEATURES 1 + 6 — SOS BUTTON + COUNTDOWN
// ============================================================
function startSOS() {
  countdownSeconds = 10;
  document.getElementById('countdown-number').textContent = '10';
  document.getElementById('countdown-overlay').classList.remove('hidden');

  startAlarm();
  startFlash();

  countdownTimer = setInterval(() => {
    countdownSeconds--;
    document.getElementById('countdown-number').textContent = countdownSeconds;

    if (countdownSeconds <= 0) {
      clearInterval(countdownTimer);
      triggerFullSOS();
    }
  }, 1000);
}

function cancelSOS() {
  clearInterval(countdownTimer);
  stopAlarm();
  stopFlash();
  document.getElementById('countdown-overlay').classList.add('hidden');
}

function triggerFullSOS() {
  document.getElementById('countdown-overlay').classList.add('hidden');
  stopFlash();
  stopAlarm();
  sendWhatsAppAlerts();
}

// ============================================================
// FEATURE 8 — FAKE CALL
// ============================================================
function triggerFakeCall(callerName) {
  document.getElementById('caller-name').textContent = callerName;
  document.getElementById('fake-call-page').classList.add('hidden');
  document.getElementById('fake-call-screen').classList.remove('hidden');

  // Play phone ringing sound
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    function ring(t) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.frequency.value = 440;
      g.gain.setValueAtTime(0.3, t);
      g.gain.setValueAtTime(0, t + 1.5);
      osc.start(t); osc.stop(t + 1.5);
    }
    ring(ctx.currentTime);
    ring(ctx.currentTime + 2);
    ring(ctx.currentTime + 4);
  } catch (e) {}
}

function answerFakeCall() {
  document.querySelector('.caller-status').textContent = 'Call connected...';
  document.querySelector('.call-answer-btn').style.display = 'none';
}

function endFakeCall() {
  document.getElementById('fake-call-screen').classList.add('hidden');
  showPage('main');
}

// ============================================================
// FEATURE 9 — SAFE WALK TIMER
// ============================================================
function changeTimer(delta) {
  walkMinutes = Math.max(1, walkMinutes + delta);
  document.getElementById('timer-display').textContent = walkMinutes;
}

function startWalkTimer() {
  let totalSeconds = walkMinutes * 60;
  document.getElementById('timer-setup').style.display = 'none';
  document.getElementById('timer-running').classList.remove('hidden');

  walkTimer = setInterval(() => {
    totalSeconds--;
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    document.getElementById('timer-countdown').textContent =
      `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    if (totalSeconds <= 0) {
      clearInterval(walkTimer);
      alert('⚠️ Time is up! Are you safe? Triggering SOS now...');
      showPage('main');
      startSOS();
    }
  }, 1000);
}

function markSafe() {
  clearInterval(walkTimer);
  document.getElementById('timer-setup').style.display = '';
  document.getElementById('timer-running').classList.add('hidden');
  showPage('main');
  alert('✅ Great! Glad you arrived safely!');
}

function cancelWalkTimer() {
  clearInterval(walkTimer);
  document.getElementById('timer-setup').style.display = '';
  document.getElementById('timer-running').classList.add('hidden');
}

// ============================================================
// FEATURE 11 — STEALTH CALCULATOR
// ============================================================
function showStealth() {
  document.getElementById('stealth-mode').classList.remove('hidden');
  calcInput = '';
  calcEqualPresses = 0;
  document.querySelector('.calc-display').textContent = '0';
}

function hideStealth() {
  document.getElementById('stealth-mode').classList.add('hidden');
}

function calcPress(key) {
  if (key === '=') {
    calcEqualPresses++;
    if (calcEqualPresses >= 5) {
      // Secret SOS trigger!
      hideStealth();
      showPage('main');
      startSOS();
      return;
    }
    try {
      const result = eval(calcInput);
      document.querySelector('.calc-display').textContent = result;
      calcInput = String(result);
    } catch (e) {
      document.querySelector('.calc-display').textContent = 'Error';
      calcInput = '';
    }
  } else {
    calcEqualPresses = 0;
    calcInput += key;
    document.querySelector('.calc-display').textContent = calcInput;
  }
}

// ============================================================
// FEATURE 12 — VOICE ACTIVATION ("Help me")
// ============================================================
function startVoiceActivation() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.log('Voice recognition not supported in this browser.');
    return;
  }

  speechRecognition = new SpeechRecognition();
  speechRecognition.continuous = true;
  speechRecognition.lang = 'en-IN';
  speechRecognition.interimResults = false;

  speechRecognition.onresult = (event) => {
    const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
    console.log('Heard:', transcript);
    if (transcript.includes('help me') || transcript.includes('help') || transcript.includes('bachao')) {
      startSOS();
    }
  };

  speechRecognition.onerror = (e) => {
    console.log('Speech error:', e.error);
  };

  speechRecognition.onend = () => {
    // Restart if it stops unexpectedly (Chrome stops after silence)
    if (isSpeechActive) {
      setTimeout(() => speechRecognition.start(), 1000);
    }
  };

  try {
    speechRecognition.start();
    isSpeechActive = true;
    console.log('Voice activation started. Say "Help me" to trigger SOS.');
  } catch (e) {
    console.log('Could not start voice recognition:', e);
  }
}

// ============================================================
// APP INITIALIZATION — runs when page loads
// ============================================================
window.addEventListener('load', () => {
  // Load saved contacts into the form
  loadContactsIntoForm();

  // Start listening for voice commands (Chrome/Android only)
  // Delay slightly to let the page settle first
  setTimeout(() => {
    startVoiceActivation();
  }, 2000);

  console.log('SafeGuard loaded. All systems active.');
});

// Add a hidden gesture to enter stealth mode:
// Triple-tap on the app title to show stealth calculator
let titleTaps = 0;
document.querySelector('.app-title').addEventListener('click', () => {
  titleTaps++;
  if (titleTaps >= 3) {
    titleTaps = 0;
    showPage('main');
    showStealth();
  }
  setTimeout(() => { titleTaps = 0; }, 1500);
});