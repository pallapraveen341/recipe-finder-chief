import React, { useState, useRef, useEffect } from 'react';
import { generateChefResponse, generateDishImage } from '../services/geminiService';
import { ChatMessage, Recipe, UserProfile } from '../types';
import RecipeCard from './RecipeCard';
import { Send, Loader2, ChefHat, UtensilsCrossed, Sparkles, Camera, X, Image as ImageIcon } from 'lucide-react';

interface ChatInterfaceProps {
  user: UserProfile | null;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'init',
  role: 'assistant',
  content: "Bon Appétit! I am Chef Gemini. Whether you have a random assortment of ingredients or a specific dish in mind, I am here to guide you. What are we cooking today?",
  timestamp: Date.now(),
};

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize with greeting if empty
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = {
        ...INITIAL_MESSAGE,
        content: user 
          ? `Welcome to my kitchen, Chef ${user.name}! What ingredients do we have to work with today?` 
          : INITIAL_MESSAGE.content
      };
      setMessages([greeting]);
    }
  }, [user, messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      userImage: selectedImage || undefined,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    
    // Clear input state immediately
    const currentInput = input;
    const currentImage = selectedImage;
    setInput('');
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    
    setIsLoading(true);

    try {
      // Prepare history for API (excluding detailed recipe objects to save context window, keeping text)
      const apiHistory = messages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      // 1. Get Text & Recipe Data
      const response = await generateChefResponse(
        currentInput, 
        apiHistory, 
        currentImage || undefined, 
        user?.name
      );
      
      const assistantMsgId = Date.now().toString();
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: response.text,
        recipe: response.recipe,
        isImageLoading: !!response.recipe, // Start loading image if recipe exists
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, assistantMsg]);

      // 2. If Recipe exists, fetch Image in parallel
      if (response.recipe) {
        // We don't await this immediately to let the text show up first
        generateDishImage(response.recipe.visualDescription || response.recipe.dishName).then((base64Image) => {
          setMessages(prev => 
            prev.map(msg => 
              msg.id === assistantMsgId 
                ? { ...msg, imageUrl: base64Image || undefined, isImageLoading: false } 
                : msg
            )
          );
        });
      }

    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: "I seem to have dropped the soufflé. Please try asking again.",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-stone-50">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[95%] sm:max-w-[85%] md:max-w-[75%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              
              {/* Avatar */}
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-md ${msg.role === 'user' ? 'bg-stone-800 text-white' : 'bg-white text-chef-gold border border-chef-gold'}`}>
                 {msg.role === 'user' ? <UtensilsCrossed size={18} /> : <ChefHat size={20} />}
              </div>

              {/* Bubble */}
              <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-5 py-3 rounded-2xl shadow-sm text-sm sm:text-base leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user' 
                    ? 'bg-stone-800 text-white rounded-tr-none' 
                    : 'bg-white text-stone-800 rounded-tl-none border border-stone-200'
                }`}>
                  {msg.userImage && (
                    <div className="mb-3 rounded-lg overflow-hidden border border-stone-600 bg-black/20">
                      <img src={msg.userImage} alt="User upload" className="max-w-full h-auto max-h-64 object-contain mx-auto" />
                    </div>
                  )}
                  {msg.content}
                </div>
                
                {/* Recipe Card Render */}
                {msg.recipe && (
                  <div className="w-full mt-2">
                     <RecipeCard 
                        recipe={msg.recipe} 
                        imageUrl={msg.imageUrl} 
                        isImageLoading={msg.isImageLoading} 
                     />
                  </div>
                )}
                
                <span className="text-xs text-stone-400 mt-1 px-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none shadow-sm border border-stone-200 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-chef-gold" />
                <span className="text-stone-500 text-sm font-serif italic">Chef Gemini is creating...</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-stone-200 p-4 sm:p-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
        
        {/* Image Preview */}
        {selectedImage && (
          <div className="max-w-4xl mx-auto mb-3 flex items-start animate-fade-in">
            <div className="relative group">
              <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-xl border border-stone-200 shadow-sm" />
              <button 
                onClick={clearImage}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
              >
                <X size={12} />
              </button>
            </div>
            <div className="ml-3 text-xs text-stone-500 italic mt-2">
              Photo added. Chef Gemini will analyze ingredients.
            </div>
          </div>
        )}

        <div className="max-w-4xl mx-auto relative flex items-end gap-2 bg-stone-50 border border-stone-300 rounded-3xl px-4 py-3 focus-within:ring-2 focus-within:ring-chef-gold/50 focus-within:border-chef-gold transition-all">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-stone-400 hover:text-chef-gold hover:bg-chef-gold/10 rounded-full transition-colors"
            title="Upload ingredients photo"
          >
            <Camera className="w-5 h-5" />
          </button>
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleImageSelect}
            accept="image/*"
            className="hidden"
          />

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={selectedImage ? "Add any notes about this photo..." : `Ask Chef Gemini for a recipe...`}
            className="flex-1 bg-transparent border-none outline-none resize-none max-h-32 min-h-[24px] py-1 text-stone-800 placeholder-stone-400"
            rows={1}
            style={{ height: 'auto', minHeight: '24px' }}
            onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${Math.min(target.scrollHeight, 128)}px`;
            }}
          />
          <button 
            onClick={handleSend}
            disabled={(!input.trim() && !selectedImage) || isLoading}
            className={`p-2 rounded-full transition-all duration-200 ${
              (input.trim() || selectedImage) && !isLoading
                ? 'bg-chef-gold text-white shadow-md hover:bg-[#b5952f] hover:scale-105'
                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
            }`}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <div className="text-center mt-2">
           <p className="text-xs text-stone-400 flex items-center justify-center gap-1">
             <Sparkles size={12} className="text-chef-gold" />
             AI-generated recipes and images. Use caution in the kitchen.
           </p>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;