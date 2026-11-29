const language = document.getElementById('language');
const micButton = document.getElementById('micButton');
const statusEl = document.getElementById('status');
const questionInput = document.getElementById('question');
const questionForm = document.getElementById('questionForm');
const heardText = document.getElementById('heardText');
const answerText = document.getElementById('answerText');
const speakButton = document.getElementById('speakButton');
let latestReply = '';

const samples = {
  farmer: 'For farming decisions, check local soil and seasonal conditions and confirm recommendations with your local agriculture extension office. This demo can show how a voice assistant might organize trusted information, but it does not provide live crop or weather data.',
  student: 'Tell me the subject and topic you want to learn. I can demonstrate a simple explanation, a worked example, and a few practice questions. This is sample prototype text, not a connected AI tutor.',
  services: 'Government schemes can have changing eligibility rules and deadlines. Use this demo to explore the kind of help you need, then verify details on the relevant official government portal before applying.',
  accessibility: 'Try selecting a language, using the microphone if your browser supports speech recognition, or type a question in the box. The app is designed to keep controls large and steps simple.'
};
function sampleReply(question) {
  const q = question.toLowerCase();
  if (q.includes('farmer') || q.includes('crop') || q.includes('weather')) return samples.farmer;
  if (q.includes('student') || q.includes('learn') || q.includes('study')) return samples.student;
  if (q.includes('scheme') || q.includes('government')) return samples.services;
  return 'Thanks for your question! This Bharat Voice prototype is currently in demo mode and is not connected to a live AI service. In a full version, it would understand your question, find trusted information, and reply in your selected language.';
}
function showAnswer(question) {
  const clean = question.trim(); if (!clean) return;
  heardText.textContent = clean;
  latestReply = sampleReply(clean);
  answerText.textContent = latestReply;
  speakButton.disabled = false;
  statusEl.textContent = 'Demo response created. You can listen to it below.';
}
questionForm.addEventListener('submit', (e) => { e.preventDefault(); showAnswer(questionInput.value); });
document.querySelectorAll('.topic').forEach(button => button.addEventListener('click', () => {
  const topic = button.dataset.topic;
  const prompt = {farmer:'How can Bharat Voice help farmers?',student:'How can Bharat Voice help students learn?',services:'How can I learn about government schemes?',accessibility:'How can I use this app more easily?'}[topic];
  questionInput.value = prompt; showAnswer(prompt);
}));
speakButton.addEventListener('click', () => {
  if (!latestReply || !('speechSynthesis' in window)) { statusEl.textContent = 'Speech playback is not available in this browser.'; return; }
  speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(latestReply); utterance.lang = language.value;
  speechSynthesis.speak(utterance);
});
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
  micButton.addEventListener('click', () => statusEl.textContent = 'Speech recognition is not supported in this browser. Please type your question instead.');
} else {
  const recognition = new SpeechRecognition(); recognition.interimResults = false; recognition.maxAlternatives = 1;
  micButton.addEventListener('click', () => { recognition.lang = language.value; statusEl.textContent = 'Listening… speak now.'; micButton.classList.add('listening'); recognition.start(); });
  recognition.onresult = (event) => { const transcript = event.results[0][0].transcript; questionInput.value = transcript; showAnswer(transcript); };
  recognition.onerror = (event) => { statusEl.textContent = `Speech recognition issue (${event.error}). Try again or type your question.`; };
  recognition.onend = () => micButton.classList.remove('listening');
}
