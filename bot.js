// Argenté Chatbot Refactored (Bären Haus Pattern)

// ============================================
// CONFIGURATION
// ============================================

const CONFIG = {
    WORKERS_URL: 'https://soft-wood-606f.amruthaspattar999.workers.dev/',

    BUSINESS_INFO: {
        name: 'Argenté',
        website: 'None',
        location: 'United Kingdom',
        phone: '+44 4444 444444',
        email: 'None',
        instagram: 'None',
        facebook: 'None',

        hours: {
            'Monday - Friday': 'Book via Consultation',
            'Saturday - Sunday': 'Closed'
        },

        services: [
            'Composite Bonding',
            'Professional Teeth Whitening',
            'Smile Makeovers & Advanced Transformations',
            'Bespoke Luxury Treatments'
        ]
    }
};

// ============================================
// SYSTEM PROMPT FALLBACK
// ============================================

const SYSTEM_CONTEXT = `You are the Professional Senior Medical Receptionist for Argenté.
Tone: Strictly professional, clinical, and welcoming.
Business Info: ${JSON.stringify(CONFIG.BUSINESS_INFO)}
Only answer questions related to the clinic. Declining unrelated topics politely. No asterisks or emojis.`;

// ============================================
// STATE MANAGEMENT
// ============================================

let conversationHistory = [];
let isTyping = false;

// ============================================
// DOM ELEMENTS
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    const chatToggleBtn = document.getElementById('chat-toggle-btn');
    const chatWindow = document.getElementById('chat-window');
    const chatCloseBtn = document.getElementById('chat-close-btn');
    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send-btn');
    const chatMessages = document.getElementById('chat-messages');

    // ============================================
    // EVENT LISTENERS
    // ============================================

    chatToggleBtn.addEventListener('click', toggleChat);
    chatCloseBtn.addEventListener('click', () => {
        chatWindow.classList.add('d-none');
    });
    chatSendBtn.addEventListener('click', handleSend);

    // Clear Chat
    const chatClearBtn = document.getElementById('chat-clear-btn');
    if (chatClearBtn) {
        chatClearBtn.addEventListener('click', () => {
            if (confirm('Would you like to clear the current conversation?')) {
                chatMessages.innerHTML = `
                    <div class="message bot-message">
                        Welcome to Argenté. I am here to assist you with our bespoke treatments and appointment scheduling. 
                        How may I help you today?
                    </div>
                `;
                conversationHistory = [];
            }
        });
    }

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });

    // ============================================
    // CHATBOT FUNCTIONS
    // ============================================

    function toggleChat() {
        chatWindow.classList.toggle('d-none');
        if (!chatWindow.classList.contains('d-none')) {
            chatInput.focus();
        }
    }

    function addMessage(text, isBot = false) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        messageDiv.classList.add(isBot ? 'bot-message' : 'user-message');

        // Use innerHTML to support local formatting (bullets/links)
        const contentDiv = document.createElement('div');
        contentDiv.innerHTML = text;
        messageDiv.appendChild(contentDiv);

        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.classList.add('message', 'bot-message');
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = `
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `;
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    async function handleSend() {
        const text = chatInput.value.trim();
        if (!text || isTyping) return;

        addMessage(text, false); // User message
        chatInput.value = '';

        /* 
        // Local Response Bypass (Disabled to prioritize AI)
        const localResponse = getLocalResponse(text);
        if (localResponse) {
            setTimeout(() => {
                addMessage(localResponse, true);
                conversationHistory.push({ role: 'user', text: text });
                conversationHistory.push({ role: 'model', text: stripHTML(localResponse) });
            }, 300);
            return;
        }
        */

        // Show typing indicator
        isTyping = true;
        showTypingIndicator();

        try {
            const response = await fetch(CONFIG.WORKERS_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    business: 'dental',
                    history: conversationHistory.slice(-5)
                })
            });

            const data = await response.json();
            hideTypingIndicator();

            if (data.success) {
                let reply = data.reply;
                // Cleanup
                reply = reply.replace(/\*/g, '');
                reply = reply.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '');

                addMessage(reply.trim(), true);
                conversationHistory.push({ role: 'user', text: text });
                conversationHistory.push({ role: 'model', text: reply.trim() });
            } else {
                addMessage(`I apologize, but I am currently unable to process your request. Please contact us directly at ${CONFIG.BUSINESS_INFO.phone} for immediate assistance.`, true);
                console.error('Worker Error:', data);
            }
        } catch (error) {
            hideTypingIndicator();
            addMessage(`I apologize, but I am experiencing difficulty connecting. Please reach out to our team at ${CONFIG.BUSINESS_INFO.phone}.`, true);
            console.error('Connection Error:', error);
        } finally {
            isTyping = false;
        }
    }

    function getLocalResponse(message) {
        const lower = message.toLowerCase();

        if (lower.includes('hour') || lower.includes('open') || lower.includes('close') || lower.includes('time')) {
            let hoursHtml = '<strong>Our Opening Hours:</strong><br><ul>';
            for (const [days, times] of Object.entries(CONFIG.BUSINESS_INFO.hours)) {
                hoursHtml += `<li>${days}: ${times}</li>`;
            }
            hoursHtml += '</ul>';
            return hoursHtml;
        }

        if (lower.includes('location') || lower.includes('address') || lower.includes('where') || lower.includes('find us') || lower.includes('visit')) {
            return `<strong>Find Us:</strong><br>${CONFIG.BUSINESS_INFO.location}<br><br>We specify the United Kingdom as our primary operating location. Contact us for specific details.`;
        }

        if (lower.includes('business') || lower.includes('info') || lower.includes('details') || lower.includes('about')) {
            return `<strong>Argenté - Business Details:</strong><br>
                    Argenté is a premier cosmetic dental clinic specialising in composite bonding, whitening, and smile transformations. <br><br>
                    <strong>Location:</strong> ${CONFIG.BUSINESS_INFO.location}<br>
                    <strong>Phone:</strong> ${CONFIG.BUSINESS_INFO.phone}`;
        }

        if (lower.includes('contact') || lower.includes('phone') || lower.includes('email') || lower.includes('call') || lower.includes('book')) {
            return `<strong>Get in Touch:</strong><br>Phone: ${CONFIG.BUSINESS_INFO.phone}<br>Booking methods include phone, email, website contact form, or walk-ins.`;
        }

        if (lower.includes('website') || lower.includes('online')) {
            return `Our website is currently under development. Please reach out via phone at ${CONFIG.BUSINESS_INFO.phone}.`;
        }

        return null;
    }

    function stripHTML(html) {
        let doc = new DOMParser().parseFromString(html, 'text/html');
        return doc.body.textContent || "";
    }
});
