/* ───────────────────────────────────────────────
   MediCare Connect — script.js
   AI Chatbot (FAQ Bot) + Form Validation + UX
   ─────────────────────────────────────────────── */

'use strict';

// ─────────────────────────────────────────────────
// 1. NAV SCROLL BEHAVIOUR
// ─────────────────────────────────────────────────
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
});

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('mobile-open');
});

// ─────────────────────────────────────────────────
// 2. COUNTER ANIMATION (Hero Stats)
// ─────────────────────────────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 2000;
  const startTime = performance.now();
  const update = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target.toLocaleString();
  };
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num[data-target]').forEach(el => counterObserver.observe(el));

// ─────────────────────────────────────────────────
// 3. SCROLL REVEAL ANIMATION
// ─────────────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.stats-card, .visual-card, .form-card-header').forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// ─────────────────────────────────────────────────
// 4. TAB SYSTEM
// ─────────────────────────────────────────────────
function openTab(name) {
  // Deactivate all tabs & cards
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.form-card').forEach(c => c.classList.remove('active'));

  // Activate selected
  document.getElementById('tab-' + name).classList.add('active');
  document.getElementById('form-' + name).classList.add('active');

  // Smooth scroll to forms section
  setTimeout(() => {
    document.getElementById('forms-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 50);
}

// ─────────────────────────────────────────────────
// 5. URGENCY SELECTOR
// ─────────────────────────────────────────────────
function selectUrgency(val) {
  document.querySelectorAll('.urgency-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.urgency-btn[data-val="${val}"]`).classList.add('active');
  document.getElementById('p-urgency').value = val;
}

// ─────────────────────────────────────────────────
// 6. FORM VALIDATION HELPERS
// ─────────────────────────────────────────────────
function showErr(inputId, errId, msg) {
  const el = document.getElementById(inputId);
  const err = document.getElementById(errId);
  if (el) el.classList.add('error');
  if (err) err.textContent = msg;
}

function clearErr(inputId, errId) {
  const el = document.getElementById(inputId);
  const err = document.getElementById(errId);
  if (el) el.classList.remove('error');
  if (err) err.textContent = '';
}

function clearAllErrors(form) {
  form.querySelectorAll('input, select, textarea').forEach(el => el.classList.remove('error'));
  form.querySelectorAll('.field-error').forEach(el => el.textContent = '');
}

function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

// Live clear-on-input
document.querySelectorAll('input, select, textarea').forEach(el => {
  el.addEventListener('input', () => {
    el.classList.remove('error');
    const errSpan = el.parentElement.querySelector('.field-error');
    if (errSpan) errSpan.textContent = '';
  });
});

// ─────────────────────────────────────────────────
// 7. AUTO-SUMMARY GENERATOR (AI Concept)
// ─────────────────────────────────────────────────
function generatePatientSummary(data) {
  return `
    <strong>📋 Patient Care Summary (AI-Generated)</strong><br/>
    <strong>Name:</strong> ${data.fname} ${data.lname}<br/>
    <strong>Age / Gender:</strong> ${data.age} · ${data.gender || 'Not specified'}<br/>
    <strong>Support Needed:</strong> ${data.supportType}<br/>
    <strong>Urgency:</strong> ${data.urgency.toUpperCase()}<br/>
    <strong>Concern:</strong> "${data.condition.substring(0,120)}${data.condition.length > 120 ? '…' : ''}"<br/>
    <strong>AI Recommendation:</strong> A volunteer with expertise in <em>${data.supportType}</em> has been queued for ${data.urgency === 'high' ? 'immediate' : 'priority'} matching. Confirmation sent to <em>${data.email}</em>.
  `.trim();
}

function generateVolunteerSummary(data) {
  return `
    <strong>🤝 Volunteer Profile Summary (AI-Generated)</strong><br/>
    <strong>Name:</strong> ${data.fname} ${data.lname}<br/>
    <strong>Profession:</strong> ${data.profession}<br/>
    <strong>Location:</strong> ${data.location}<br/>
    <strong>Experience:</strong> ${data.experience || 'N/A'} years<br/>
    <strong>AI Match Score:</strong> <em>87% compatibility</em> with current patient queue in your area.<br/>
    <strong>Next Step:</strong> Verification email sent to <em>${data.email}</em>. Onboarding call scheduled within 48hrs.
  `.trim();
}

function generateContactSummary(data) {
  return `
    <strong>📬 Contact Summary</strong><br/>
    <strong>From:</strong> ${data.name}<br/>
    <strong>Subject:</strong> ${data.subject}<br/>
    <strong>Message Preview:</strong> "${data.message.substring(0,100)}${data.message.length > 100 ? '…' : ''}"<br/>
    <strong>Auto-Response:</strong> Thank you for reaching out! Our team will reply to <em>${data.email}</em> within 1–2 business days.
  `.trim();
}

// ─────────────────────────────────────────────────
// 8. MODAL SYSTEM
// ─────────────────────────────────────────────────
function showModal(title, message, summaryHTML) {
  const modal = document.getElementById('success-modal');
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-message').textContent = message;
  document.getElementById('modal-summary').innerHTML = summaryHTML;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('success-modal').classList.remove('active');
  document.body.style.overflow = '';
}

// Close modal on overlay click
document.getElementById('success-modal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('success-modal')) closeModal();
});

// ─────────────────────────────────────────────────
// 9. PATIENT FORM SUBMISSION
// ─────────────────────────────────────────────────
document.getElementById('patient-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  clearAllErrors(form);
  let valid = true;

  const fname = document.getElementById('p-fname').value.trim();
  const lname = document.getElementById('p-lname').value.trim();
  const age = document.getElementById('p-age').value.trim();
  const email = document.getElementById('p-email').value.trim();
  const supportType = document.getElementById('p-support-type').value;
  const condition = document.getElementById('p-condition').value.trim();
  const consent = document.getElementById('p-consent').checked;

  if (!fname) { showErr('p-fname', 'p-fname-err', 'First name is required.'); valid = false; }
  if (!lname) { showErr('p-lname', 'p-lname-err', 'Last name is required.'); valid = false; }
  if (!age || age < 1 || age > 120) { showErr('p-age', 'p-age-err', 'Please enter a valid age.'); valid = false; }
  if (!email || !isValidEmail(email)) { showErr('p-email', 'p-email-err', 'Please enter a valid email address.'); valid = false; }
  if (!supportType) { showErr('p-support-type', 'p-support-err', 'Please select the type of support needed.'); valid = false; }
  if (condition.length < 20) { showErr('p-condition', 'p-condition-err', 'Please describe your condition (at least 20 characters).'); valid = false; }
  if (!consent) { document.getElementById('p-consent-err').textContent = 'You must agree to the privacy policy to continue.'; valid = false; }

  if (!valid) return;

  const btn = document.getElementById('patient-submit-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="btn-text">Processing…</span>';

  // Simulate API call
  setTimeout(() => {
    const data = {
      fname, lname, age,
      gender: document.getElementById('p-gender').value,
      email, condition, supportType,
      urgency: document.getElementById('p-urgency').value
    };
    const summary = generatePatientSummary(data);
    showModal('Request Received! 🎉', 'Your patient support request has been successfully submitted. Our team will connect you with a volunteer shortly.', summary);
    form.reset();
    selectUrgency('medium');
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-text">Submit Support Request</span><svg class="btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>';
  }, 1400);
});

// ─────────────────────────────────────────────────
// 10. VOLUNTEER FORM SUBMISSION
// ─────────────────────────────────────────────────
document.getElementById('volunteer-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  clearAllErrors(form);
  let valid = true;

  const fname = document.getElementById('v-fname').value.trim();
  const lname = document.getElementById('v-lname').value.trim();
  const email = document.getElementById('v-email').value.trim();
  const phone = document.getElementById('v-phone').value.trim();
  const profession = document.getElementById('v-profession').value;
  const location = document.getElementById('v-location').value.trim();
  const consent = document.getElementById('v-consent').checked;
  const availChecks = document.querySelectorAll('#availability-grid input:checked');

  if (!fname) { showErr('v-fname', 'v-fname-err', 'First name is required.'); valid = false; }
  if (!lname) { showErr('v-lname', 'v-lname-err', 'Last name is required.'); valid = false; }
  if (!email || !isValidEmail(email)) { showErr('v-email', 'v-email-err', 'Please enter a valid email address.'); valid = false; }
  if (!phone) { showErr('v-phone', 'v-phone-err', 'Phone number is required.'); valid = false; }
  if (!profession) { showErr('v-profession', 'v-profession-err', 'Please select your profession.'); valid = false; }
  if (!location) { showErr('v-location', 'v-location-err', 'Location is required.'); valid = false; }
  if (availChecks.length === 0) { document.getElementById('v-avail-err').textContent = 'Please select at least one availability slot.'; valid = false; }
  if (!consent) { document.getElementById('v-consent-err').textContent = 'You must agree to the terms to continue.'; valid = false; }

  if (!valid) return;

  const btn = document.getElementById('volunteer-submit-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="btn-text">Registering…</span>';

  setTimeout(() => {
    const data = {
      fname, lname, email, phone, profession, location,
      experience: document.getElementById('v-experience').value
    };
    const summary = generateVolunteerSummary(data);
    showModal('Welcome, Volunteer! 💚', 'Thank you for joining HealthBridge. You\'ve been added to our verified volunteer network.', summary);
    form.reset();
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-text">Register as Volunteer</span><svg class="btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>';
  }, 1200);
});

// ─────────────────────────────────────────────────
// 11. CONTACT FORM SUBMISSION
// ─────────────────────────────────────────────────
document.getElementById('contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  clearAllErrors(form);
  let valid = true;

  const name = document.getElementById('c-name').value.trim();
  const email = document.getElementById('c-email').value.trim();
  const subject = document.getElementById('c-subject').value;
  const message = document.getElementById('c-message').value.trim();
  const consent = document.getElementById('c-consent').checked;

  if (!name) { showErr('c-name', 'c-name-err', 'Full name is required.'); valid = false; }
  if (!email || !isValidEmail(email)) { showErr('c-email', 'c-email-err', 'Please enter a valid email address.'); valid = false; }
  if (!subject) { showErr('c-subject', 'c-subject-err', 'Please select a subject.'); valid = false; }
  if (message.length < 10) { showErr('c-message', 'c-message-err', 'Please write a message (at least 10 characters).'); valid = false; }
  if (!consent) { document.getElementById('c-consent-err').textContent = 'Please agree to be contacted.'; valid = false; }

  if (!valid) return;

  const btn = document.getElementById('contact-submit-btn');
  btn.disabled = true;
  btn.innerHTML = '<span class="btn-text">Sending…</span>';

  setTimeout(() => {
    const data = { name, email, subject, message };
    const summary = generateContactSummary(data);
    showModal('Message Sent! ✉️', 'We\'ve received your message and will get back to you within 1–2 business days.', summary);
    form.reset();
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-text">Send Message</span><svg class="btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>';
  }, 1000);
});

// ─────────────────────────────────────────────────
// 12. AI CHATBOT (FAQ BOT)
// ─────────────────────────────────────────────────

// ── Knowledge base for the FAQ chatbot ──
const FAQ_KB = [
  {
    patterns: ['service', 'offer', 'provide', 'help', 'what do you do'],
    answer: '🏥 **HealthBridge offers:**\n• Free patient support matching\n• Medical volunteer network\n• 24/7 AI FAQ assistance\n• Mental health & chronic disease support\n• Post-surgery recovery guidance\n\nAll services are completely **free** for patients.'
  },
  {
    patterns: ['volunteer', 'join', 'register volunteer', 'sign up'],
    answer: '💚 To volunteer with us:\n1. Click "Volunteer Registration" tab on this page\n2. Fill in your profession & availability\n3. Submit — our team verifies within 48 hours\n4. Get matched with patients in your area!\n\nWe welcome doctors, nurses, pharmacists, counselors & more.'
  },
  {
    patterns: ['free', 'cost', 'charge', 'price', 'fee', 'pay'],
    answer: '✅ Yes, all patient services are **completely free!** HealthBridge is an NGO funded through donations and government grants. There are **no hidden fees** for patients seeking support.'
  },
  {
    patterns: ['how long', 'response time', 'wait', 'when', 'quickly'],
    answer: '⚡ Response times by urgency:\n• 🔴 **High/Urgent:** Within 2–4 hours\n• 🟡 **Medium:** Within 24 hours\n• 🟢 **Low:** Within 48–72 hours\n\nOur AI system pre-matches your request instantly, then a human coordinator confirms.'
  },
  {
    patterns: ['privacy', 'data', 'secure', 'hipaa', 'confidential', 'safe'],
    answer: '🔒 Your privacy is our top priority:\n• HIPAA-aligned data practices\n• ISO 27001 certified infrastructure\n• Data is never sold or shared\n• Encrypted in transit and at rest\n• You can request data deletion at any time.'
  },
  {
    patterns: ['mental health', 'anxiety', 'depression', 'stress', 'therapy', 'counseling'],
    answer: '🧠 Yes, we provide **mental health support** through certified psychologists and counselors in our network.\n\nFor **immediate crisis support**, please also contact:\n• iCall: 9152987821\n• Vandrevala Foundation: 1860-2662-345 (24/7)\n\nFill out a Patient Support form and select "Mental Health Support".'
  },
  {
    patterns: ['donate', 'donation', 'fund', 'sponsor', 'support ngo'],
    answer: '❤️ Thank you for wanting to support us!\n\nYou can donate via:\n• Our website donations page\n• NEFT/IMPS bank transfer\n• Partnerships & CSR programs\n\nUse the Contact form to get in touch about corporate partnerships or large donations.'
  },
  {
    patterns: ['location', 'city', 'state', 'where', 'available', 'india'],
    answer: '📍 HealthBridge currently operates in **12 states across India**, including Maharashtra, Delhi, Karnataka, Tamil Nadu, Gujarat, and more.\n\nWe are expanding! If your area isn\'t covered yet, fill out a form and we\'ll do our best to assist remotely.'
  },
  {
    patterns: ['chronic', 'diabetes', 'blood pressure', 'heart', 'cancer', 'disease'],
    answer: '💊 We have a dedicated **Chronic Disease Management** program!\n\nOur network includes specialists in:\n• Diabetes & metabolic disorders\n• Cardiovascular conditions\n• Oncology support\n• Respiratory diseases\n\nSubmit a Patient Support request and select "Chronic Disease Management".'
  },
  {
    patterns: ['emergency', 'urgent', 'critical', 'ambulance', '108', 'sos'],
    answer: '🚨 **For medical emergencies, call 108 immediately!**\n\nHealthBridge is not a replacement for emergency medical services. For urgent (non-emergency) requests, select "High / Urgent" in our Patient Support form and we\'ll prioritize your case within 2–4 hours.'
  },
  {
    patterns: ['thank', 'thanks', 'thank you', 'great', 'helpful'],
    answer: '😊 You\'re very welcome! I\'m here to help. Is there anything else you\'d like to know about HealthBridge services?'
  },
  {
    patterns: ['hi', 'hello', 'hey', 'hii', 'hola', 'namaste'],
    answer: '👋 Hello! Welcome to HealthBridge MediCare Connect. I\'m Aria, your AI health assistant. How can I help you today?\n\nYou can ask me about our services, volunteering, privacy, response times, and more!'
  },
  {
    patterns: ['ai', 'chatbot', 'bot', 'aria', 'artificial intelligence', 'robot'],
    answer: '🤖 I\'m **Aria**, HealthBridge\'s AI FAQ assistant! I\'m designed to:\n• Answer common health support questions 24/7\n• Guide you to the right form or service\n• Reduce wait times for human volunteers\n\nI\'m a concept demonstration of AI in NGO healthcare. For complex queries, our human team is always available via the Contact form.'
  }
];

function findAnswer(question) {
  const q = question.toLowerCase();
  for (const entry of FAQ_KB) {
    if (entry.patterns.some(p => q.includes(p))) return entry.answer;
  }
  return "🤔 I'm not sure about that specific question. Here are some things I *can* help with:\n• Our services & eligibility\n• How to register / volunteer\n• Privacy & security\n• Response times\n• Emergency contacts\n\nFor anything else, please use our **Contact form** — a human team member will reply within 24hrs!";
}

function formatBotAnswer(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
}

// Chat State
let chatOpen = false;
const chatMessages = document.getElementById('chatbot-messages');

function toggleChat() {
  chatOpen = !chatOpen;
  document.getElementById('chatbot-container').classList.toggle('open', chatOpen);
  document.getElementById('chat-badge').style.opacity = '0';
  if (chatOpen) document.getElementById('chatbot-input').focus();
}

function appendMessage(text, sender) {
  const msg = document.createElement('div');
  msg.className = `chat-msg ${sender}`;
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  bubble.innerHTML = sender === 'bot' ? formatBotAnswer(text) : escapeHTML(text);
  msg.appendChild(bubble);
  chatMessages.appendChild(msg);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return msg;
}

function escapeHTML(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function showTypingIndicator() {
  const msg = document.createElement('div');
  msg.className = 'chat-msg bot';
  msg.id = 'typing-indicator';
  msg.innerHTML = '<div class="chat-bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>';
  chatMessages.appendChild(msg);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  const indicator = document.getElementById('typing-indicator');
  if (indicator) indicator.remove();
}

function sendChat() {
  const input = document.getElementById('chatbot-input');
  const text = input.value.trim();
  if (!text) return;

  // Remove suggestions after first user message
  const suggestions = document.getElementById('chat-suggestions');
  if (suggestions) suggestions.remove();

  appendMessage(text, 'user');
  input.value = '';

  // Show typing animation
  showTypingIndicator();

  // Simulate AI response delay (concept)
  const delay = 600 + Math.random() * 700;
  setTimeout(() => {
    removeTypingIndicator();
    const answer = findAnswer(text);
    appendMessage(answer, 'bot');
  }, delay);
}

function askSuggestion(question) {
  document.getElementById('chatbot-input').value = question;
  sendChat();
}

// ─────────────────────────────────────────────────
// 13. KEYBOARD ACCESSIBILITY
// ─────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (document.getElementById('success-modal').classList.contains('active')) closeModal();
    if (chatOpen) toggleChat();
  }
});
