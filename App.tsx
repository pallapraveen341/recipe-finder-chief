import React, { useState } from 'react';
import ChatInterface from './components/ChatInterface';
import { ChefHat, User, BookOpen, LogOut } from 'lucide-react';
import { AppState, UserProfile } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LOGIN);
  const [user, setUser] = useState<UserProfile | null>(null);

  const handleLogin = (name: string) => {
    // Simulated Login
    setUser({
      name,
      dietaryPreferences: [],
      favorites: []
    });
    setAppState(AppState.CHAT);
  };

  return (
    <div className="h-screen w-full flex flex-col bg-stone-50">
      {/* Header */}
      <header className="bg-chef-dark text-white px-6 py-4 shadow-lg flex justify-between items-center z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-chef-gold rounded-full flex items-center justify-center shadow-inner">
            <ChefHat className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-wide">
              Chef <span className="text-chef-gold">G.E.M.I.N.I.</span>
            </h1>
            <p className="text-xs text-stone-400 tracking-wider uppercase hidden sm:block">Culinary Intelligence</p>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-4">
             <div className="hidden sm:flex flex-col items-end mr-2">
                <span className="text-sm font-medium text-chef-cream">Chef {user.name}</span>
                <span className="text-xs text-chef-gold">Sous-Chef</span>
             </div>
             <button className="p-2 bg-stone-800 rounded-full hover:bg-stone-700 transition-colors" title="My Cookbook">
                <BookOpen className="w-4 h-4 text-stone-300" />
             </button>
             <button 
                onClick={() => { setUser(null); setAppState(AppState.LOGIN); }}
                className="p-2 bg-stone-800 rounded-full hover:bg-stone-700 transition-colors"
                title="Sign Out"
             >
                <LogOut className="w-4 h-4 text-stone-300" />
             </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative">
        {appState === AppState.LOGIN ? (
          <div className="h-full flex items-center justify-center p-4 bg-[url('https://images.unsplash.com/photo-1556910103-1c02745a30bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center">
             <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
             
             <div className="bg-white/95 backdrop-blur-md p-8 sm:p-12 rounded-3xl shadow-2xl max-w-md w-full relative z-10 border border-stone-200">
                <div className="text-center mb-8">
                   <div className="w-16 h-16 bg-chef-gold rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <ChefHat className="text-white w-9 h-9" />
                   </div>
                   <h2 className="text-3xl font-serif font-bold text-chef-dark mb-2">Welcome to the Kitchen</h2>
                   <p className="text-stone-600">Enter your name to begin your culinary journey.</p>
                </div>

                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const name = formData.get('name') as string;
                    if(name) handleLogin(name);
                  }} 
                  className="space-y-6"
                >
                  <div>
                    <label htmlFor="name" className="block text-sm font-bold text-stone-700 uppercase tracking-wide mb-2">Chef Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
                      <input 
                        name="name"
                        type="text" 
                        placeholder="e.g. Gordon" 
                        required
                        className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-chef-gold focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>
                  
                  <button 
                    type="submit"
                    className="w-full bg-chef-dark text-white font-bold py-3 rounded-xl hover:bg-stone-800 transform hover:scale-[1.02] transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    Enter Kitchen <ChefHat className="w-5 h-5" />
                  </button>
                  
                  <div className="text-center mt-4">
                     <p className="text-xs text-stone-400">By entering, you agree to cook delicious meals.</p>
                  </div>
                </form>
             </div>
          </div>
        ) : (
          <ChatInterface user={user} />
        )}
      </main>
    </div>
  );
};

export default App;