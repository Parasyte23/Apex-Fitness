const CHAT_STORAGE_KEY = 'apex_ai_chat_history';
let chatHistory = JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY) || '[]');

function appendChatBubble(sender, htmlContent) {
    const container = document.getElementById('ai-chat-messages');
    if (!container) return null;

    const bubble = document.createElement('div');
    const isUser = sender === 'user';

    bubble.style.alignSelf = isUser ? 'flex-end' : 'flex-start';
    bubble.style.maxWidth = '85%';
    bubble.style.padding = '12px 16px';
    bubble.style.borderRadius = '12px';
    bubble.style.fontSize = '14px';
    bubble.style.lineHeight = '1.5';
    bubble.style.background = isUser ? 'var(--accent-orange)' : 'var(--bg-secondary)';
    bubble.style.color = isUser ? '#FFFFFF' : 'var(--text-primary)';
    bubble.style.border = isUser ? 'none' : '1px solid var(--border-color)';

    bubble.innerHTML = htmlContent;
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
    return bubble;
}

// Restore saved messages on page load
function loadSavedChatHistory() {
    chatHistory.forEach(msg => {
        if (msg.role === 'user') {
            appendChatBubble('user', DOMPurify.sanitize(msg.content));
        } else {
            appendChatBubble('ai', `<strong style="color: var(--accent-cyan); display:block; margin-bottom:4px;">Apex AI</strong>${DOMPurify.sanitize(msg.content)}`);
        }
    });
}

export async function sendAiMessage() {
    const input = document.getElementById('ai-chat-input');
    const message = input.value.trim();
    if (!message) return;

    input.value = '';
    appendChatBubble('user', DOMPurify.sanitize(message));

    const loadingBubble = appendChatBubble('ai', `<i class="fa-solid fa-spinner fa-spin" style="color: var(--accent-cyan);"></i> Apex AI is thinking...`);

    try {
        const response = await fetch('https://apex-fitness-6g0g.onrender.com/api/ai/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, history: chatHistory })
        });

        const data = await response.json();

        if (response.ok) {
            const rawReply = data.replyHtml || data.planHtml || "<p>AI returned an empty response. Please try again.</p>";
            const cleanHtml = DOMPurify.sanitize(rawReply);

            loadingBubble.innerHTML = `<strong style="color: var(--accent-cyan); display:block; margin-bottom:4px;">Apex AI</strong>${cleanHtml}`;

            // Save to history & browser localStorage
            chatHistory.push({ role: 'user', content: message });
            chatHistory.push({ role: 'assistant', content: cleanHtml });
            if (chatHistory.length > 30) chatHistory = chatHistory.slice(-30);
            localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatHistory));
        } else {
            loadingBubble.innerHTML = `<span style="color: var(--danger);">Error: ${data.message || 'AI failed to respond.'}</span>`;
        }
    } catch (error) {
        console.error("AI Chat Error:", error);
        loadingBubble.innerHTML = `<span style="color: var(--danger);">Network error. Backend may be waking up.</span>`;
    }

    const container = document.getElementById('ai-chat-messages');
    if (container) container.scrollTop = container.scrollHeight;
}

export function sendQuickPrompt(text) {
    const input = document.getElementById('ai-chat-input');
    if (input) {
        input.value = text;
        sendAiMessage();
    }
}

export function clearAiChat() {
    chatHistory = [];
    localStorage.removeItem(CHAT_STORAGE_KEY);
    const container = document.getElementById('ai-chat-messages');
    if (container) {
        container.innerHTML = `
            <div style="align-self: flex-start; max-width: 85%; background: var(--bg-secondary); border: 1px solid var(--border-color); padding: 12px 16px; border-radius: 12px; font-size: 14px;">
                <strong style="color: var(--accent-cyan);">Apex AI:</strong> Chat cleared! Ask me anything about workouts or Indian diet plans.
            </div>`;
    }
}

window.sendAiMessage = sendAiMessage;
window.sendQuickPrompt = sendQuickPrompt;
window.clearAiChat = clearAiChat;

loadSavedChatHistory();