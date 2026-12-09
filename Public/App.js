const $ = (id) => document.getElementById(id);
const form = $("chatForm"), promptBox = $("prompt"), messages = $("messages");
const sendBtn = $("sendBtn"), micBtn = $("micBtn"), language = $("language");
let recognition = null, lastAnswer = "";

function speak(text, lang) {
  if (!("speechSynthesis" in window)) {
    $("voiceStatus").textContent = "මෙම browser එකේ text-to-speech සහාය නැහැ.";
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang || language.value;
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}
function welcome() {
  speak("Welcome to YASIYA AI. ආයුබෝවන්! මගෙන් ඕනෑම ප්‍රශ්නයක් අහන්න.", "en-US");
}
$("welcomeBtn").addEventListener("click", welcome);
window.addEventListener("load", () => {
  // Browsers may block speech until the user taps; the welcome button is always available.
  setTimeout(() => {
    try { welcome(); } catch (_) {}
  }, 700);
});

function addMessage(text, who, withSpeak = false) {
  const wrap = document.createElement("div");
  wrap.className = `message ${who}`;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = who === "ai" ? "Y" : "U";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  if (who === "ai") {
    const name = document.createElement("b"); name.textContent = "YASIYA AI"; bubble.appendChild(name);
  }
  const p = document.createElement("p"); p.textContent = text; bubble.appendChild(p);
  if (withSpeak) {
    const button = document.createElement("button");
    button.className = "speak-answer"; button.type = "button"; button.textContent = "🔊 උත්තරය අහන්න / Listen";
    button.addEventListener("click", () => speak(text, detectLanguage(text)));
    bubble.appendChild(button);
  }
  wrap.append(avatar, bubble); messages.appendChild(wrap); messages.scrollTop = messages.scrollHeight;
}
function detectLanguage(text) {
  return /[\u0D80-\u0DFF]/.test(text) ? "si-LK" : "en-US";
}
async function sendMessage(message) {
  const value = message.trim();
  if (!value) return;
  addMessage(value, "user");
  promptBox.value = ""; promptBox.style.height = "auto";
  sendBtn.disabled = true; sendBtn.textContent = "…";
  const waiting = document.createElement("div");
  waiting.className = "message ai"; waiting.id = "waiting";
  waiting.innerHTML = '<div class="avatar">Y</div><div class="bubble">YASIYA AI සිතමින්... / Thinking...</div>';
  messages.appendChild(waiting); messages.scrollTop = messages.scrollHeight;
  try {
    const response = await fetch("/api/chat", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({message:value})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");
    $("waiting")?.remove();
    lastAnswer = data.answer;
    addMessage(data.answer, "ai", true);
  } catch (error) {
    $("waiting")?.remove();
    addMessage(error.message || "සම්බන්ධතාවයේ ගැටලුවක්. නැවත උත්සාහ කරන්න.", "ai");
  } finally {
    sendBtn.disabled = false; sendBtn.textContent = "➤"; promptBox.focus();
  }
}
form.addEventListener("submit", (event) => { event.preventDefault(); sendMessage(promptBox.value); });
promptBox.addEventListener("input", () => { promptBox.style.height = "auto"; promptBox.style.height = Math.min(promptBox.scrollHeight,120) + "px"; });
promptBox.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); form.requestSubmit(); }
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.interimResults = false; recognition.continuous = false;
  recognition.onstart = () => $("voiceStatus").textContent = "🎙️ අහගෙන ඉන්නවා... / Listening...";
  recognition.onresult = (event) => {
    const spoken = event.results[0][0].transcript;
    promptBox.value = spoken; promptBox.style.height = "auto";
    $("voiceStatus").textContent = "හඬ හඳුනාගත්තා / Voice recognized";
  };
  recognition.onerror = () => $("voiceStatus").textContent = "Voice input වැඩ කළේ නැහැ. නැවත උත්සාහ කරන්න.";
  recognition.onend = () => { micBtn.textContent = "🎙️"; };
  micBtn.addEventListener("click", () => {
    recognition.lang = language.value;
    try { recognition.start(); micBtn.textContent = "⏹️"; } catch (_) {}
  });
} else {
  micBtn.disabled = true; micBtn.title = "මෙම browser එක voice recognition සඳහා සහාය නොදක්වයි";
  $("voiceStatus").textContent = "Voice typing සඳහා Chrome වැනි compatible browser එකක් භාවිතා කරන්න.";
}
