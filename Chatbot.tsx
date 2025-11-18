
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createChat, sendMessageToChat } from '../../services/geminiService';
import type { ChatState, ChatMessage } from '../../types';
import Spinner from '../ui/Spinner';

const Chatbot: React.FC = () => {
  const [chatState, setChatState] = useState<ChatState>({ chat: null, history: [] });
  const [userInput, setUserInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const chat = createChat();
    setChatState({ chat, history: [] });
  }, []);
  
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatState.history]);

  const handleSend = useCallback(async () => {
    if (!userInput.trim() || !chatState.chat) return;

    const newUserMessage: ChatMessage = { role: 'user', parts: [{ text: userInput }] };
    setChatState(prevState => ({
      ...prevState,
      history: [...prevState.history, newUserMessage],
    }));
    setUserInput('');
    setLoading(true);

    try {
      const response = await sendMessageToChat(chatState.chat, userInput);
      const modelMessage: ChatMessage = { role: 'model', parts: [{ text: response.text }] };
      setChatState(prevState => ({
        ...prevState,
        history: [...prevState.history, modelMessage],
      }));
    } catch (e) {
      const errorMessage: ChatMessage = { role: 'model', parts: [{ text: 'Sorry, something went wrong.' }] };
      setChatState(prevState => ({
        ...prevState,
        history: [...prevState.history, errorMessage],
      }));
    } finally {
      setLoading(false);
    }
  }, [userInput, chatState.chat]);

  return (
    <div className="p-6 md:p-8 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-rose-300 mb-4">Conversational AI</h2>
      <p className="text-gray-400 mb-6">Engage in a conversation with Gemini. Ask questions, get explanations, or brainstorm ideas.</p>
      
      <div ref={chatContainerRef} className="flex-grow bg-gray-800/50 p-4 rounded-lg overflow-y-auto mb-4 space-y-4">
        {chatState.history.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xl px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-rose-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
              <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-700 text-gray-200 px-4 py-2 rounded-lg"><Spinner /></div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && handleSend()}
          placeholder="Type your message..."
          className="flex-grow p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none transition-all"
          disabled={loading}
        />
        <button
          onClick={handleSend}
          disabled={loading || !userInput.trim()}
          className="px-6 py-3 bg-rose-600 text-white font-semibold rounded-lg hover:bg-rose-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
