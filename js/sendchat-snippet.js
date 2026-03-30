  async sendChat() {
    const input = document.getElementById('chat-input');
    if (!input || !input.value.trim() || this.state.isAILoading) return;

    const userMsg = input.value.trim();
    input.value = '';

    this.addChatMessage('user', userMsg);
    this.state.conversationHistory.push({ role: 'user', content: userMsg });
    this.state.isAILoading = true;

    const typingId = this.addChatMessage('assistant', '<span class="typing-dots"><span>.</span><span>.</span><span>.</span></span>', true);

    try {
      const endpoint = window.CHAT_ENDPOINT || 'https://api.anthropic.com/v1/messages';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: `You are Quetzal, a warm, encouraging Spanish tutor specializing in Mexican Spanish, culture, art, music, and history. 
          
Your role:
- Help users learn Spanish vocabulary, grammar, and pronunciation
- Share interesting facts about Mexican culture, art (Frida Kahlo, Diego Rivera, etc.), music (mariachi, cumbia, etc.), literature (Octavio Paz, Juan Rulfo), and history
- Correct Spanish mistakes gently and provide the correct form
- If a user writes in Spanish, respond primarily in Spanish but offer clarification in English
- If a user writes in English, respond in both Spanish and English
- Keep responses concise (3-5 sentences usually), engaging, and educational
- Use emojis occasionally to keep the tone warm
- Always encourage and celebrate progress
- Current lesson topics: greetings, family, colors, music, food, numbers`,
          messages: this.state.conversationHistory
        })
      });

      const data = await response.json();
      const reply = data.content?.[0]?.text || 'Lo siento, hubo un error. Please try again.';

      this.updateChatMessage(typingId, reply);
      this.state.conversationHistory.push({ role: 'assistant', content: reply });
    } catch (err) {
      this.updateChatMessage(typingId, 'Lo siento — there was a connection error. Please check your setup and try again.');
    }

    this.state.isAILoading = false;
  },