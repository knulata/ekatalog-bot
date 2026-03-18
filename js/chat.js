/* ===== Chat UI Rendering Engine ===== */

const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');

function getTimeStr() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function scrollToBottom() {
  requestAnimationFrame(() => {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  });
}

function addBotMessage(text, delay) {
  return new Promise(resolve => {
    const d = delay !== undefined ? delay : 600;
    const typing = showTypingIndicator();
    setTimeout(() => {
      removeTypingIndicator(typing);
      const el = document.createElement('div');
      el.className = 'bubble bot';
      el.innerHTML = formatText(text) + '<span class="time">' + getTimeStr() + '</span>';
      chatMessages.appendChild(el);
      scrollToBottom();
      resolve(el);
    }, d);
  });
}

function addUserMessage(text) {
  const el = document.createElement('div');
  el.className = 'bubble user';
  el.innerHTML = formatText(text) + '<span class="time">' + getTimeStr() + '</span>';
  chatMessages.appendChild(el);
  scrollToBottom();
  return el;
}

function showQuickReplies(options) {
  const container = document.createElement('div');
  container.className = 'quick-replies';
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'quick-reply-btn';
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      container.remove();
      addUserMessage(opt.label);
      if (opt.action) opt.action(opt.value !== undefined ? opt.value : opt.label);
    });
    container.appendChild(btn);
  });
  chatMessages.appendChild(container);
  scrollToBottom();
  return container;
}

function showTypingIndicator() {
  const el = document.createElement('div');
  el.className = 'typing-indicator';
  el.innerHTML = '<span></span><span></span><span></span>';
  chatMessages.appendChild(el);
  scrollToBottom();
  return el;
}

function removeTypingIndicator(el) {
  if (el && el.parentNode) el.parentNode.removeChild(el);
}

function addSummaryCard(html) {
  const el = document.createElement('div');
  el.className = 'summary-card';
  el.innerHTML = html;
  chatMessages.appendChild(el);
  scrollToBottom();
  return el;
}

function addProfileCard(html) {
  const el = document.createElement('div');
  el.className = 'profile-card';
  el.innerHTML = html;
  chatMessages.appendChild(el);
  scrollToBottom();
  return el;
}

function addProductCard(html) {
  const el = document.createElement('div');
  el.className = 'product-card';
  el.innerHTML = html;
  chatMessages.appendChild(el);
  scrollToBottom();
  return el;
}

function addElement(html) {
  const el = document.createElement('div');
  el.innerHTML = html;
  const child = el.firstElementChild || el;
  chatMessages.appendChild(child);
  scrollToBottom();
  return child;
}

function formatText(text) {
  // Bold: *text*
  let out = text.replace(/\*([^*]+)\*/g, '<strong>$1</strong>');
  // Line breaks
  out = out.replace(/\n/g, '<br>');
  return out;
}

function setInputEnabled(enabled) {
  chatInput.disabled = !enabled;
  sendBtn.disabled = !enabled;
  if (enabled) chatInput.focus();
}

function setInputPlaceholder(text) {
  chatInput.placeholder = text;
}

function hideInput() {
  document.getElementById('chatInputArea').style.display = 'none';
}

function showInput() {
  document.getElementById('chatInputArea').style.display = 'flex';
}

// Enter key handler
chatInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
});

function clearChat() {
  chatMessages.innerHTML = '';
}

function copyToClipboard(text, btnEl) {
  navigator.clipboard.writeText(text).then(() => {
    const orig = btnEl.textContent;
    btnEl.textContent = 'Tersalin!';
    btnEl.classList.add('copied');
    setTimeout(() => {
      btnEl.textContent = orig;
      btnEl.classList.remove('copied');
    }, 1500);
  });
}
