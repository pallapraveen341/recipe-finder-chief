import React, { useState, useEffect } from 'react';
import { Recipe } from '../types';
import { Clock, Users, BarChart, ChefHat, Flame, Wheat, Droplet, Beef, Minus, Plus, Utensils, PieChart } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
  imageUrl?: string;
  isImageLoading?: boolean;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, imageUrl, isImageLoading }) => {
  const [currentServings, setCurrentServings] = useState(recipe.servings);

  // Reset servings if recipe changes
  useEffect(() => {
    setCurrentServings(recipe.servings);
  }, [recipe]);

  const updateServings = (diff: number) => {
    const newSize = Math.max(1, currentServings + diff);
    setCurrentServings(newSize);
  };

  // Helper to scale ingredient strings
  const scaleQuantity = (qtyStr: string, original: number, current: number): string => {
    if (original === current) return qtyStr;
    const ratio = current / original;

    // Regex to match leading numbers (integers, decimals, or fractions like 1/2)
    const match = qtyStr.match(/^(\d+(\.\d+)?|\d+\/\d+)\s*(.*)$/);
    
    if (!match) return qtyStr; // Return original if no number found (e.g. "Salt to taste")

    let num = 0;
    const numberPart = match[1];
    const textPart = match[3];

    if (numberPart.includes('/')) {
      const [n, d] = numberPart.split('/');
      num = parseFloat(n) / parseFloat(d);
    } else {
      num = parseFloat(numberPart);
    }

    const scaled = num * ratio;
    
    // Format: remove trailing zeros, max 2 decimals. 
    // If it's effectively an integer, show as integer.
    const formatted = parseFloat(scaled.toFixed(2));
    
    return `${formatted} ${textPart}`;
  };

  // Helper to parse nutrient strings (e.g., "25g" -> 25)
  const parseNutrient = (val: string) => {
    if (!val) return 0;
    const match = val.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[0]) : 0;
  };

  const proteinVal = recipe.nutritionalInfo ? parseNutrient(recipe.nutritionalInfo.protein) : 0;
  const carbsVal = recipe.nutritionalInfo ? parseNutrient(recipe.nutritionalInfo.carbs) : 0;
  const fatsVal = recipe.nutritionalInfo ? parseNutrient(recipe.nutritionalInfo.fats) : 0;
  
  // Calculate total for percentages (avoid div by 0)
  const totalMacros = (proteinVal + carbsVal + fatsVal) || 100;

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-stone-200 mt-4 max-w-2xl mx-auto transform transition-all hover:scale-[1.01] duration-300">
      
      {/* Image Section */}
      <div className="relative h-64 sm:h-80 w-full bg-stone-200 flex items-center justify-center overflow-hidden group">
        {isImageLoading ? (
          <div className="flex flex-col items-center text-stone-500 animate-pulse">
            <ChefHat className="w-12 h-12 mb-2 animate-bounce" />
            <span className="font-serif italic text-lg">Plating your dish...</span>
          </div>
        ) : imageUrl ? (
          <>
             <img 
              src={imageUrl} 
              alt={recipe.dishName} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </>
        ) : (
          <div className="flex flex-col items-center text-stone-400">
            <span className="font-serif italic">Image unavailable</span>
          </div>
        )}
        
        {/* Floating Cuisine Badge */}
        <div className="absolute top-4 right-4 bg-chef-gold text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-md z-10">
          {recipe.cuisineType}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6 sm:p-8">
        <h2 className="text-3xl sm:text-4xl font-serif font-bold text-chef-dark mb-2 text-center leading-tight">
          {recipe.dishName}
        </h2>

        {/* Meta Data with Interactive Servings */}
        <div className="flex justify-center gap-4 sm:gap-8 my-6 text-stone-600 border-b border-stone-100 pb-6">
          
          {/* Servings Control */}
          <div className="flex flex-col items-center min-w-[80px]">
            <div className="flex items-center gap-1 mb-1 text-chef-accent">
               <Users className="w-4 h-4" />
               <span className="text-xs uppercase tracking-wide font-bold">Servings</span>
            </div>
            
            <div className="flex items-center gap-2 bg-stone-100 rounded-lg p-1 border border-stone-200 shadow-inner">
              <button 
                onClick={() => updateServings(-1)} 
                disabled={currentServings <= 1}
                className="p-1 hover:bg-white hover:text-chef-accent rounded-md transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <Minus size={14} strokeWidth={3}/>
              </button>
              <span className="font-serif text-lg font-bold w-6 text-center text-chef-dark">{currentServings}</span>
              <button 
                onClick={() => updateServings(1)} 
                className="p-1 hover:bg-white hover:text-chef-accent rounded-md transition-colors"
              >
                <Plus size={14} strokeWidth={3}/>
              </button>
            </div>
          </div>

          <div className="w-px bg-stone-200 h-12 self-center"></div>

          <div className="flex flex-col items-center min-w-[80px] justify-center">
            <div className="flex items-center gap-1 mb-2 text-chef-accent">
               <Clock className="w-4 h-4" />
               <span className="text-xs uppercase tracking-wide font-bold">Time</span>
            </div>
            <span className="font-serif text-lg text-stone-800">{recipe.cookingTime}</span>
          </div>

          <div className="w-px bg-stone-200 h-12 self-center"></div>

          <div className="flex flex-col items-center min-w-[80px] justify-center">
             <div className="flex items-center gap-1 mb-2 text-chef-accent">
               <BarChart className="w-4 h-4" />
               <span className="text-xs uppercase tracking-wide font-bold">Difficulty</span>
             </div>
            <span className={`font-serif text-lg ${
              recipe.difficultyLevel === 'Easy' ? 'text-green-600' :
              recipe.difficultyLevel === 'Medium' ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {recipe.difficultyLevel}
            </span>
          </div>
        </div>

        {/* Nutritional Profile with Chart */}
        {recipe.nutritionalInfo && (
          <div className="mb-8">
             <h3 className="text-xs uppercase tracking-widest font-bold text-stone-400 mb-4 text-center">Nutritional Profile (Per Serving)</h3>
             
             <div className="bg-stone-50 rounded-xl p-5 border border-stone-100 shadow-sm">
                <div className="flex flex-col md:flex-row gap-6">
                  
                  {/* Left Column: Data Grid */}
                  <div className="w-full md:w-1/2 grid grid-cols-2 gap-3">
                      <div className="flex flex-col items-center justify-center bg-white p-3 rounded-xl border border-stone-100 shadow-sm">
                         <div className="bg-orange-100 p-1.5 rounded-full mb-1">
                           <Flame className="w-4 h-4 text-orange-600" />
                         </div>
                         <span className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">Calories</span>
                         <span className="font-serif font-bold text-stone-800 text-lg">{recipe.nutritionalInfo.calories}</span>
                      </div>
                      
                      <div className="flex flex-col items-center justify-center bg-white p-3 rounded-xl border border-stone-100 shadow-sm">
                         <div className="bg-red-100 p-1.5 rounded-full mb-1">
                           <Beef className="w-4 h-4 text-red-600" />
                         </div>
                         <span className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">Protein</span>
                         <span className="font-serif font-bold text-stone-800 text-lg">{recipe.nutritionalInfo.protein}</span>
                      </div>
                      
                      <div className="flex flex-col items-center justify-center bg-white p-3 rounded-xl border border-stone-100 shadow-sm">
                         <div className="bg-yellow-100 p-1.5 rounded-full mb-1">
                           <Wheat className="w-4 h-4 text-yellow-600" />
                         </div>
                         <span className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">Carbs</span>
                         <span className="font-serif font-bold text-stone-800 text-lg">{recipe.nutritionalInfo.carbs}</span>
                      </div>
                      
                      <div className="flex flex-col items-center justify-center bg-white p-3 rounded-xl border border-stone-100 shadow-sm">
                         <div className="bg-blue-100 p-1.5 rounded-full mb-1">
                           <Droplet className="w-4 h-4 text-blue-600" />
                         </div>
                         <span className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">Fats</span>
                         <span className="font-serif font-bold text-stone-800 text-lg">{recipe.nutritionalInfo.fats}</span>
                      </div>
                  </div>

                  {/* Divider for desktop */}
                  <div className="hidden md:block w-px bg-stone-200"></div>

                  {/* Right Column: Chart */}
                  <div className="w-full md:w-1/2 flex flex-col justify-center">
                      <h4 className="text-sm font-serif font-bold text-stone-600 mb-4 flex items-center gap-2">
                        <PieChart className="w-4 h-4 text-chef-gold" />
                        Macro Balance
                      </h4>
                      
                      <div className="space-y-4">
                        {/* Protein Bar */}
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-bold text-stone-600">Protein</span>
                            <span className="text-stone-400">{Math.round((proteinVal / totalMacros) * 100)}%</span>
                          </div>
                          <div className="w-full bg-stone-200 rounded-full h-2 overflow-hidden">
                            <div className="bg-red-500 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(proteinVal / totalMacros) * 100}%` }}></div>
                          </div>
                        </div>

                        {/* Carbs Bar */}
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-bold text-stone-600">Carbs</span>
                            <span className="text-stone-400">{Math.round((carbsVal / totalMacros) * 100)}%</span>
                          </div>
                          <div className="w-full bg-stone-200 rounded-full h-2 overflow-hidden">
                            <div className="bg-yellow-500 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(carbsVal / totalMacros) * 100}%` }}></div>
                          </div>
                        </div>

                        {/* Fats Bar */}
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-bold text-stone-600">Fats</span>
                            <span className="text-stone-400">{Math.round((fatsVal / totalMacros) * 100)}%</span>
                          </div>
                          <div className="w-full bg-stone-200 rounded-full h-2 overflow-hidden">
                            <div className="bg-blue-500 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: `${(fatsVal / totalMacros) * 100}%` }}></div>
                          </div>
                        </div>
                      </div>
                  </div>
                </div>
             </div>
          </div>
        )}

        {/* Ingredients - Redesigned */}
        <div className="mb-8">
          <h3 className="text-xl font-serif font-bold text-chef-dark mb-4 flex items-center">
            <span className="w-8 h-px bg-chef-gold mr-3"></span>
            Mise en Place
            <span className="text-xs font-sans font-normal text-stone-400 ml-2 uppercase tracking-wide">(Ingredients)</span>
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recipe.ingredients.map((ing, idx) => (
              <div 
                key={idx} 
                className="bg-stone-50 p-3 rounded-xl border border-stone-100 hover:border-chef-gold/50 hover:bg-white hover:shadow-sm transition-all duration-200 group flex items-center gap-3"
              >
                <div className="bg-white p-2 rounded-full text-chef-gold border border-stone-100 group-hover:border-chef-gold/20">
                   <Utensils className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                   <span className="font-serif font-bold text-chef-dark text-lg leading-none mb-1">
                      {scaleQuantity(ing.quantity, recipe.servings, currentServings)}
                   </span>
                   <span className="text-stone-500 text-sm font-medium leading-tight group-hover:text-stone-700 transition-colors">
                      {ing.name}
                   </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Steps */}
        <div className="mb-8">
          <h3 className="text-xl font-serif font-bold text-chef-dark mb-4 flex items-center">
             <span className="w-8 h-px bg-chef-gold mr-3"></span>
             Preparation
          </h3>
          <ol className="space-y-6">
            {recipe.cookingSteps.map((step, idx) => (
              <li key={idx} className="flex gap-4 group">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-stone-100 text-chef-dark font-serif font-bold flex items-center justify-center border border-stone-300 group-hover:border-chef-gold group-hover:text-chef-gold transition-colors">
                  {idx + 1}
                </span>
                <p className="text-stone-600 leading-relaxed pt-1 group-hover:text-stone-800 transition-colors">{step}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Chef's Tip */}
        <div className="bg-chef-cream/50 p-6 rounded-xl border border-chef-gold/20 relative mt-8">
          <ChefHat className="absolute -top-3 -left-3 w-8 h-8 text-chef-gold bg-white rounded-full p-1 border border-chef-gold shadow-sm" />
          <h4 className="font-serif font-bold text-chef-dark mb-2 text-lg pl-2">Chef's Secret</h4>
          <p className="italic text-stone-700 font-serif pl-2">"{recipe.chefsTip}"</p>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;