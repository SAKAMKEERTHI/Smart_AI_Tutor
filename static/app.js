// Get elements
const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const quizToggle = document.getElementById("quizToggle");
const themeToggle = document.getElementById("themeToggle");
const viewBtn = document.getElementById("viewBtn");
const stopBtn = document.getElementById("stopBtn");
const voiceSelect = document.getElementById("voiceSelect");

let recognition;
let selectedVoice = null;

// ---------------------------
// Load available voices
// ---------------------------
function loadVoices() {
  const voices = window.speechSynthesis.getVoices();
  voiceSelect.innerHTML = '<option value="">Default Voice</option>';
  voices.forEach((v, i) => {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = `${v.name} (${v.lang})`;
    voiceSelect.appendChild(opt);
  });
}
window.speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();

voiceSelect.addEventListener("change", () => {
  const voices = window.speechSynthesis.getVoices();
  selectedVoice = voices[voiceSelect.value] || null;
});

// ---------------------------
// Add message to chat
// ---------------------------
function addMessage(text, sender = "bot") {
  const msg = document.createElement("div");
  msg.className = `msg ${sender}`;
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// ---------------------------
// Send question to backend
// ---------------------------
async function sendQuestion(q) {
  if (!q) return;
  addMessage(q, "user");
  userInput.value = "";

  try {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q }),
    });
    const data = await res.json();
    addMessage(data.answer, "bot");
    speakText(data.answer);
  } catch (err) {
    addMessage("⚠️ Error connecting to server.", "bot");
  }
}

// Button click or Enter key
sendBtn.addEventListener("click", () => sendQuestion(userInput.value.trim()));
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendQuestion(userInput.value.trim());
});

// ---------------------------
// Speak text aloud
// ---------------------------
function speakText(text) {
  if (!("speechSynthesis" in window)) return;
  const utter = new SpeechSynthesisUtterance(text);
  if (selectedVoice) utter.voice = selectedVoice;
  utter.rate = 1.0;
  utter.pitch = 1.0;
  utter.lang = "en-US";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

// ---------------------------
// Start voice input
// ---------------------------
function startVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    addMessage("🎤 Voice input not supported in this browser.", "bot");
    return;
  }
  recognition = new SR();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => addMessage("Listening... speak your question.", "bot");
  recognition.onresult = (e) => {
    const text = e.results[0][0].transcript;
    sendQuestion(text);
  };
  recognition.onerror = () => addMessage("Voice error. Try again.", "bot");
  recognition.onend = () => addMessage("Stopped listening.", "bot");

  recognition.start();
}

// ---------------------------
// Stop voice + speech
// ---------------------------
function stopVoice() {
  if (recognition) recognition.stop();
  window.speechSynthesis.cancel();
}

viewBtn.addEventListener("click", startVoice);
stopBtn.addEventListener("click", stopVoice);

// ---------------------------
// Quiz Mode Toggle
// ---------------------------
quizToggle.addEventListener("change", async () => {
  if (quizToggle.checked) {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "quiz_mode_trigger" }),
    });
    const data = await res.json();
    addMessage("🧠 Quiz Time!", "bot");
    addMessage(data.answer, "bot");
    speakText(data.answer);
  } else {
    addMessage("Quiz Mode turned off.", "bot");
  }
});

// ---------------------------
// Theme Toggle
// ---------------------------
themeToggle.addEventListener("change", () => {
  if (themeToggle.checked) {
    document.body.style.background = "#0f1216";
    document.body.style.color = "#fff";
    addMessage("🌙 Dark theme enabled.", "bot");
  } else {
    document.body.style.background = "#f8f9fb";
    document.body.style.color = "#000";
    addMessage("☀️ Light theme enabled.", "bot");
  }
});
