const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Array to hold the conversation history for the backend
let conversation = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Add user's message to UI and conversation history
  appendMessage('user', userMessage);
  conversation.push({ role: "user", text: userMessage });

  input.value = '';

  // 2. Show temporary bot reply
  const thinkingMessageNode = appendMessage('bot', 'Gemini is thinking...');

  try {
    // 3. Send the POST request to the backend
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }, // Add commas
      body: JSON.stringify({ conversation: conversation })
    });

    const data = await response.json();

    // 4. Handle the API response
    if (response.ok && data.result) {
      thinkingMessageNode.textContent = data.result;
      // Save the model's reply to history
      conversation.push({ role: "model", text: data.result });
    } else {
      thinkingMessageNode.textContent = 'Sorry, no response received.';
      console.error('Server error:', data.error);
    }

  } catch (error) {
    thinkingMessageNode.textContent = 'Failed to get response from server.';
    console.error('Fetch error:', error);
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;

  return msg; // Return the created DOM element so we can update it later
}