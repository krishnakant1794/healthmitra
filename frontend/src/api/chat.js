import api from './api';

const USE_MOCK_APIS = import.meta.env.VITE_USE_MOCK_APIS === 'true';

const mockChatResponse = (text) => {
  console.log(`MOCK: Responding to chat message: "${text}"`);
  return {
    success: true,
    response: `Namaste! I am the HealthMitra Virtual Assistant. For "${text}", please consult a specialist. (Mock Response)`,
    isMock: true,
  };
};

export const sendMessage = async (message, history = [], language = 'en') => {
  if (USE_MOCK_APIS) {
    return mockChatResponse(message);
  }

  try {
    const response = await api.post('/chat', { 
      message, 
      history, 
      language 
    });
    return response.data;
  } catch (error) {
    console.error('Error sending message to Virtual Assistant:', error);
    return { success: false, response: 'Sorry, I am unable to connect to the assistant right now.' };
  }
};

// NOTE: Whisper (Speech-to-Text) would be implemented by sending an audio file 
// (e.g., recorded blob) to a dedicated backend endpoint like: 
// POST /chat/voice-to-text -> receives audio, calls Whisper, returns text.
export const voiceToText = async (audioBlob) => {
  if (USE_MOCK_APIS) {
    return 'I have a headache and a fever, can you analyze my symptoms?'; // Mock text
  }

  const formData = new FormData();
  formData.append('audio', audioBlob, 'voice.webm'); // Assuming webm format from browser recording

  try {
    const response = await api.post('/chat/voice-to-text', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.text;
  } catch (error) {
    console.error('Error converting voice to text:', error);
    return 'Voice-to-text conversion failed.';
  }
};