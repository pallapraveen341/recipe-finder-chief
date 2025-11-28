export interface Ingredient {
  name: string;
  quantity: string;
}

export interface NutritionalInfo {
  calories: string;
  protein: string;
  carbs: string;
  fats: string;
}

export interface Recipe {
  dishName: string;
  cuisineType: string;
  servings: number;
  cookingTime: string;
  difficultyLevel: 'Easy' | 'Medium' | 'Hard';
  ingredients: Ingredient[];
  cookingSteps: string[];
  chefsTip: string;
  visualDescription: string;
  nutritionalInfo: NutritionalInfo;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string; // Plain text content
  recipe?: Recipe; // Optional structured recipe data
  imageUrl?: string; // Optional generated image URL (AI)
  userImage?: string; // Optional user uploaded image
  isImageLoading?: boolean;
  timestamp: number;
}

export interface UserProfile {
  name: string;
  dietaryPreferences: string[];
  favorites: Recipe[];
}

export enum AppState {
  LOGIN,
  CHAT,
}