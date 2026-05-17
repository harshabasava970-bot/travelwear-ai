/**
 * Chatbot Page – With Clothing, Food & Places tabs and improved UI
 */
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, RefreshCw, Shirt, UtensilsCrossed, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const TABS = [
  { id: 'all', label: 'All', icon: Sparkles, color: 'indigo' },
  { id: 'clothing', label: 'Clothing', icon: Shirt, color: 'purple' },
  { id: 'food', label: 'Food', icon: UtensilsCrossed, color: 'orange' },
  { id: 'places', label: 'Places', icon: MapPin, color: 'green' },
];

const TAB_STARTERS = {
  clothing: [
    'What should I wear in Manali in December?',
    'Do I need a jacket in Ooty?',
    'What clothes for Goa beaches?',
    'Best outfit for a rainy trip to Kerala?',
    'What to wear in Dubai summer?',
  ],
  food: [
    'Best food to try in Goa?',
    'Famous dishes in Rajasthan?',
    'Must-eat food in Kerala?',
    'Street food in Delhi?',
    'What to eat in Manali?',
  ],
  places: [
    'Top places to visit in Kerala?',
    'Best tourist spots in Rajasthan?',
    'Must-see places in Goa?',
    'Famous attractions in Mumbai?',
    'What to visit in Ooty?',
  ],
  all: [
    'What should I wear in Manali next week?',
    'Best food to try in Goa?',
    'Top places to visit in Kerala?',
    'What to pack for a beach trip?',
    'Famous dishes in Rajasthan?',
    'Must-visit places in Dubai?',
  ],
};

const ChatbotPage = () => {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hi! I'm TravelWear AI ✈️\n\nI'm your complete travel companion! Ask me about:\n\n👗 **Clothing** – What to wear at your destination\n🍽️ **Food** – Local cuisine & must-try dishes\n📍 **Places** – Top tourist spots & hidden gems\n🎒 **Packing** – What to pack for your trip\n\nJust type your question or pick a category below!",
    timestamp: new Date().toISOString(),
    type: 'welcome',
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [suggestions, setSuggestions] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => {
    api.get('/chatbot/suggestions').then(({ data }) => setSuggestions(data.suggestions || [])).catch(() => {});
  }, []);

  const sendMessage = async (text) => {
    const messageText = text || input.trim();
    if (!messageText) return;
    setMessages((prev) => [...prev, { role: 'user', content: messageText, timestamp: new Date().toISOString() }]);
    setInput('');
    setLoading(true);
    try {
      const conversationHistory = messages.slice(-6).map(({ role, content }) => ({ role, content }));
      const { data } = await api.post('/chatbot/message', { message: messageText, conversationHistory });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply, timestamp: data.timestamp }]);
    } catch {
      toast.error('Chatbot unavailable. Please try again.');
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting. Please try again in a moment.",
        timestamp: new Date().toISOString(), error: true,
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: "Chat cleared! Ask me about clothing, food, or places for your next trip! ✈️",
      timestamp: new Date().toISOString(),
    }]);
  };

  // Format message content with basic markdown-like rendering
  const formatContent = (content) => {
    return content.split('\n').map((line, i) => {
      // Bold text **text**
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <React.Fragment key={i}>
          {parts.map((part, j) =>
            j % 2 === 1 ? <strong key={j} className="text-white font-semibold">{part}</strong> : part
          )}
          {i < content.split('\n').length - 1 && <br />}
        </React.Fragment>
      );
    });
  };

  const currentStarters = TAB_STARTERS[activeTab] || TAB_STARTERS.all;

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <div className="max-w-4xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-sm font-medium mb-5">
            <Sparkles className="w-4 h-4" /> Your Complete Travel AI Assistant
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">💬 AI Travel Assistant</h1>
          <p className="text-slate-400 text-lg">Ask about clothing, food recommendations, and places to visit</p>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                activeTab === id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-700/60 border border-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Chat Container */}
        <div className="bg-slate-900/70 border border-slate-700/50 rounded-3xl overflow-hidden shadow-2xl flex flex-col" style={{ height: '65vh' }}>

          {/* Chat Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50 bg-slate-900/50">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-slate-900" />
              </div>
              <div>
                <div className="text-white font-bold">TravelWear AI</div>
                <div className="text-green-400 text-xs font-medium">● Online · Clothing · Food · Places</div>
              </div>
            </div>
            <button onClick={clearChat}
              className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 rounded-xl transition-all text-sm">
              <RefreshCw className="w-4 h-4" /> Clear
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-9 h-9 rounded-2xl flex-shrink-0 flex items-center justify-center shadow-lg flex-shrink-0 ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                    : 'bg-gradient-to-br from-slate-700 to-slate-600'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                </div>
                <div className={`max-w-[80%] px-5 py-4 text-sm leading-relaxed shadow-lg ${
                  msg.role === 'user' ? 'chat-bubble-user text-white' : 'chat-bubble-bot text-slate-200'
                }`}>
                  {formatContent(msg.content)}
                  <div className={`text-xs mt-2 ${msg.role === 'user' ? 'text-white/40' : 'text-slate-600'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="chat-bubble-bot px-5 py-4">
                  <div className="flex gap-1.5 items-center">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                    <span className="text-slate-500 text-xs ml-2">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-slate-700/50 p-5 bg-slate-900/50">
            <div className="flex gap-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                placeholder={
                  activeTab === 'food' ? 'Ask about local food & restaurants...' :
                  activeTab === 'places' ? 'Ask about places to visit...' :
                  activeTab === 'clothing' ? 'Ask about what to wear...' :
                  'Ask about clothing, food, or places...'
                }
                disabled={loading}
                className="flex-1 px-5 py-3.5 bg-slate-800/80 border border-slate-600 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm disabled:opacity-50 transition-all"
              />
              <button
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                className="px-5 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 text-white rounded-2xl transition-all shadow-lg shadow-indigo-500/25 flex-shrink-0"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Starters based on active tab */}
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-slate-400 text-sm font-medium">
              {activeTab === 'food' ? '🍽️ Food questions to try:' :
               activeTab === 'places' ? '📍 Places questions to try:' :
               activeTab === 'clothing' ? '👗 Clothing questions to try:' :
               '✨ Try asking:'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {currentStarters.map((s, i) => (
              <button key={i} onClick={() => sendMessage(s)} disabled={loading}
                className="px-4 py-2.5 bg-slate-800/60 hover:bg-slate-700/80 border border-slate-700 hover:border-indigo-500/50 text-slate-300 hover:text-white text-sm rounded-xl transition-all disabled:opacity-50">
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
          {[
            { icon: '👗', title: 'Clothing Advice', desc: 'Weather-based outfit recommendations for any destination', color: 'border-purple-500/20 bg-purple-500/5', tab: 'clothing' },
            { icon: '🍽️', title: 'Food Guide', desc: 'Local cuisine, must-try dishes & restaurant recommendations', color: 'border-orange-500/20 bg-orange-500/5', tab: 'food' },
            { icon: '📍', title: 'Places to Visit', desc: 'Top tourist spots, hidden gems & sightseeing guides', color: 'border-green-500/20 bg-green-500/5', tab: 'places' },
          ].map(({ icon, title, desc, color, tab }) => (
            <button key={tab} onClick={() => { setActiveTab(tab); inputRef.current?.focus(); }}
              className={`text-left p-5 rounded-2xl border ${color} hover:scale-105 transition-all`}>
              <div className="text-3xl mb-3">{icon}</div>
              <div className="text-white font-semibold mb-1">{title}</div>
              <div className="text-slate-400 text-xs leading-relaxed">{desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
