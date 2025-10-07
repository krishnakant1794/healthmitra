import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ChatBubbleLeftRightIcon, PaperAirplaneIcon, MicrophoneIcon, UserIcon, BoltIcon, SpeakerWaveIcon } from '@heroicons/react/24/outline';
import Card from '../components/common/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { sendMessage, voiceToText } from '../api/chat';
import { symptomAnalyzer } from '../api/analyzer';

const ChatBubble = ({ message, sender, isVoice, language }) => (
  <div className={`flex ${sender === 'user' ? 'justify-end' : 'justify-start'}`}>
    <Card className={`max-w-xs md:max-w-md p-3 text-sm rounded-xl ${
      sender === 'user' 
        ? 'bg-brand-cyan text-gray-800 rounded-br-none' 
        : 'bg-gray-100 text-gray-800 rounded-tl-none'
    }`}>
      <div className="flex items-start space-x-2">
        {sender !== 'user' && <BoltIcon className="h-4 w-4 text-brand-cyan flex-shrink-0 mt-1" />}
        <p className="break-words">
          {isVoice && <SpeakerWaveIcon className="h-4 w-4 inline mr-1 text-red-500" />}
          {message}
          {sender === 'user' && <UserIcon className="h-4 w-4 text-gray-700 inline ml-2" />}
        </p>
      </div>
    </Card>
  </div>
);

const VirtualAssistant = () => {
  const { t, i18n } = useTranslation();
  const [input, setInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const currentLang = i18n.language;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSendMessage = async (messageText) => {
    if (!messageText.trim()) return;

    // 1. Add user message
    const newMessage = { message: messageText, sender: 'user', timestamp: new Date() };
    setChatHistory(prev => [...prev, newMessage]);
    setInput('');
    setIsLoading(true);

    try {
      let response;
      // Heuristic: If the message looks like a symptom list, try the analyzer first.
      if (messageText.toLowerCase().includes('symptom') || messageText.toLowerCase().includes('fever')) {
        const analysis = await symptomAnalyzer(messageText, currentLang);
        if (analysis.success) {
          response = { 
            response: `Symptom Analysis Result (${currentLang}):\nIssue: ${analysis.analysis.issue}\nRisk: ${analysis.analysis.risk}\nSuggestions: ${analysis.analysis.suggestions.join(' | ')}\nDisclaimer: ${analysis.analysis.disclaimer}`,
            isMock: analysis.analysis.disclaimer.includes('mock')
          };
        }
      }
      
      // If not analyzed or if we want a follow-up chat response
      if (!response) {
        // Send to GPT endpoint for general query/follow-up
        const chatResponse = await sendMessage(messageText, chatHistory, currentLang);
        response = chatResponse;
      }
      
      // 2. Add AI response
      const aiResponse = { 
        message: response.response, 
        sender: 'ai', 
        timestamp: new Date(), 
        isMock: response.isMock 
      };
      setChatHistory(prev => [...prev, aiResponse]);
      
    } catch (error) {
      const errorMsg = { message: 'An error occurred while getting the response.', sender: 'ai' };
      setChatHistory(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorderRef.current.onstop = async () => {
        setIsRecording(false);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        // Stop all tracks on the stream
        stream.getTracks().forEach(track => track.stop()); 

        setIsLoading(true);
        // Call backend for Whisper
        const transcribedText = await voiceToText(audioBlob);
        setIsLoading(false);
        
        // If successful, send the transcribed text as a message
        if (transcribedText && !transcribedText.includes('failed')) {
          handleSendMessage(transcribedText);
        } else {
           const errorMsg = { message: transcribedText || 'Could not process audio.', sender: 'ai' };
           setChatHistory(prev => [...prev, errorMsg]);
        }
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error recording audio:', error);
      alert('Could not start microphone. Check permissions.');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 h-[calc(100vh-160px)] flex flex-col">
      <h1 className="text-3xl font-bold flex items-center space-x-2 text-gray-800 flex-shrink-0">
        <ChatBubbleLeftRightIcon className="h-7 w-7 text-brand-cyan" />
        {t('virtual_assistant')}
      </h1>

      <Card className="flex-grow p-4 flex flex-col overflow-hidden">
        {/* Chat Messages Area */}
        <div className="flex-grow overflow-y-auto space-y-4 p-2 mb-4">
          <ChatBubble 
            message={`Hello! I am HealthMitra's Virtual Assistant, ready to help you. Ask me about your symptoms or general health. I can also reply in Hindi! (Current language: ${currentLang})`} 
            sender="ai" 
          />
          {chatHistory.map((msg, index) => (
            <ChatBubble 
              key={index} 
              message={msg.message} 
              sender={msg.sender} 
              isVoice={msg.isVoice}
              language={currentLang}
            />
          ))}
          {isLoading && <ChatBubble message="Typing..." sender="ai" />}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex items-center space-x-3 flex-shrink-0 pt-4 border-t">
          <Input 
            type="text"
            placeholder={t('type_your_message') || 'Type your message or symptoms...'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(input)}
            className="flex-grow"
          />
          
          <Button 
            onClick={isRecording ? stopRecording : startRecording}
            variant={isRecording ? 'danger' : 'secondary'}
            className={`p-3 rounded-full ${isRecording ? 'animate-pulse' : ''}`}
            aria-label={isRecording ? 'Stop Recording' : 'Start Voice Input'}
            disabled={isLoading}
          >
            <MicrophoneIcon className="h-6 w-6" />
          </Button>

          <Button 
            onClick={() => handleSendMessage(input)}
            className="p-3 rounded-full"
            aria-label="Send Message"
            disabled={isLoading || !input.trim()}
          >
            <PaperAirplaneIcon className="h-6 w-6 transform -rotate-45" />
          </Button>
        </div>
        
        {isRecording && <p className="text-sm text-red-500 mt-2">Recording... Click mic to stop.</p>}
      </Card>
    </div>
  );
};

export default VirtualAssistant;