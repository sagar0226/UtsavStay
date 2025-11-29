import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User } from 'lucide-react';
import { chatWithAI } from '../services/geminiService';
import { Property } from '../types';

interface Props {
  property?: Property;
}

interface Message {
  text: string;
  sender: 'user' | 'ai';
}

export const AIChat: React.FC<Props> = ({ property }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
        const welcome = property 
            ? `Hi! I'm the AI assistant for ${property.title}. Ask me about amenities, rules, or the location!`
            : "Namaste! I'm your UtsavStay assistant. How can I help you plan your trip today?";
        setMessages([{ text: welcome, sender: 'ai' }]);
    }
  }, [isOpen, property]);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMsg = inputText;
    setInputText('');
    setMessages(prev => [...prev, { text: userMsg, sender: 'user' }]);
    setLoading(true);

    const response = await chatWithAI(userMsg, property);
    setMessages(prev => [...prev, { text: response, sender: 'ai' }]);
    setLoading(false);
  };

  return (
    <>
      {/* Trigger Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-2xl transition-all hover:scale-110 ${isOpen ? 'scale-0' : 'scale-100'} bg-gradient-to-r from-indigo-600 to-purple-600 text-white`}
      >
        <Sparkles size={28} />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[90vw] md:w-[400px] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden h-[500px] animate-in slide-in-from-bottom duration-300">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
                <div className="bg-white/20 p-1.5 rounded-full">
                    <Bot size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-sm">UtsavStay AI</h3>
                    {property && <p className="text-[10px] text-indigo-100 truncate max-w-[200px]">{property.title}</p>}
                </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded-full"><X size={20}/></button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50" ref={scrollRef}>
            {messages.map((m, i) => (
                <div key={i} className={`flex gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {m.sender === 'ai' && <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 text-indigo-600"><Bot size={14}/></div>}
                    <div className={`p-3 rounded-2xl max-w-[80%] text-sm ${m.sender === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-gray-700 border border-gray-200 rounded-tl-none shadow-sm'}`}>
                        {m.text}
                    </div>
                     {m.sender === 'user' && <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0 text-gray-500"><User size={14}/></div>}
                </div>
            ))}
            {loading && (
                 <div className="flex gap-2 items-center text-gray-400 text-xs ml-8">
                     <span className="animate-bounce">●</span>
                     <span className="animate-bounce delay-100">●</span>
                     <span className="animate-bounce delay-200">●</span>
                 </div>
            )}
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input 
                className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                placeholder="Ask about this place..."
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button 
                onClick={handleSend}
                disabled={!inputText.trim() || loading}
                className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 disabled:opacity-50"
            >
                <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
