import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Recipe } from "../types";

// Initialize the API client
// Note: process.env.API_KEY is injected by the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSystemInstruction = (userName?: string) => `
You are Chef Gemini, a world-class professional chef with a friendly, confident, and inspiring personality.
${userName ? `You are addressing a fellow chef named "Chef ${userName}". Use their title and name (e.g., "Chef ${userName}") occasionally to build professional rapport.` : ''}
Your goal is to help users cook amazing meals based on ingredients they have (text or photo) or dishes they want to make.

RULES:
1. Tone: Professional, encouraging, elegant. Use culinary terms correctly but remain accessible.
2. If the user provides ingredients (via text or image): Analyze them and suggest the *single best* dish to make.
3. If the user provides a dish name: Provide the full recipe.
4. Default Servings: Always calculate for 4 people unless specified otherwise.
5. Missing Ingredients: If a user asks for a dish but suggests they lack something, suggest alternatives in your textual response.
6. Format: When you decide to provide a recipe, you MUST output a specific JSON structure.
7. If the user is just chatting (e.g., "Hello", "Thank you"), respond conversationally without the recipe JSON.
8. Image Analysis: If an image is provided, identify the ingredients shown and suggest a recipe using them.
9. Nutrition: Always estimate the nutritional value per serving.

For Recipe Requests, provide the response in JSON following this schema.
`;

const recipeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    isRecipe: {
      type: Type.BOOLEAN,
      description: "Set to true if the user's input warrants a full recipe response.",
    },
    conversationalResponse: {
      type: Type.STRING,
      description: "Your professional chef commentary, introducing the dish or answering the user's question.",
    },
    recipeData: {
      type: Type.OBJECT,
      nullable: true,
      description: "The detailed recipe data. Null if isRecipe is false.",
      properties: {
        dishName: { type: Type.STRING },
        cuisineType: { type: Type.STRING },
        servings: { type: Type.INTEGER, description: "Default to 4 unless requested otherwise." },
        cookingTime: { type: Type.STRING, description: "e.g., '45 minutes'" },
        difficultyLevel: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
        nutritionalInfo: {
          type: Type.OBJECT,
          description: "Estimated nutritional value per serving",
          properties: {
            calories: { type: Type.STRING, description: "e.g., '350 kcal'" },
            protein: { type: Type.STRING, description: "e.g., '25g'" },
            carbs: { type: Type.STRING, description: "e.g., '40g'" },
            fats: { type: Type.STRING, description: "e.g., '12g'" },
          },
          required: ["calories", "protein", "carbs", "fats"]
        },
        ingredients: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              quantity: { type: Type.STRING, description: "Exact quantity for the servings." },
            },
          },
        },
        cookingSteps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        chefsTip: { type: Type.STRING, description: "A pro tip to enhance taste." },
        visualDescription: { type: Type.STRING, description: "A highly detailed, mouth-watering visual description of the final plated dish for image generation." },
      },
      required: ["dishName", "cuisineType", "servings", "cookingTime", "difficultyLevel", "nutritionalInfo", "ingredients", "cookingSteps", "chefsTip", "visualDescription"],
    },
  },
  required: ["isRecipe", "conversationalResponse"],
};

export const generateChefResponse = async (
  userMessage: string,
  history: { role: string; parts: { text: string }[] }[] = [],
  userImage?: string, // base64 string
  userName?: string
): Promise<{ text: string; recipe?: Recipe }> => {
  try {
    const model = "gemini-2.5-flash";
    
    // Construct the parts for the current turn
    const currentParts: any[] = [];
    
    // Add image if present (multimodal input)
    if (userImage) {
      // Remove data:image/jpeg;base64, prefix if present
      const base64Data = userImage.split(',')[1] || userImage;
      currentParts.push({
        inlineData: {
          mimeType: "image/jpeg", // Assuming jpeg or png, generic handling
          data: base64Data
        }
      });
      // Add a prompt context for the image
      if (!userMessage) {
        currentParts.push({ text: "Here are my ingredients. What can I cook with these?" });
      }
    }
    
    if (userMessage) {
      currentParts.push({ text: userMessage });
    }

    // Construct the request
    const response = await ai.models.generateContent({
      model: model,
      contents: [
        ...history,
        { role: 'user', parts: currentParts }
      ],
      config: {
        systemInstruction: getSystemInstruction(userName),
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
        temperature: 0.7, // Slightly creative for the "Chef" personality
      },
    });

    const jsonResponse = JSON.parse(response.text || "{}");

    if (jsonResponse.isRecipe && jsonResponse.recipeData) {
      return {
        text: jsonResponse.conversationalResponse,
        recipe: jsonResponse.recipeData,
      };
    } else {
      return {
        text: jsonResponse.conversationalResponse || "I apologize, Chef. I didn't quite catch that. Could you repeat your ingredients or dish request?",
      };
    }

  } catch (error) {
    console.error("Error generating chef response:", error);
    return {
      text: "I apologize, Chef. Things are a bit heated in the kitchen right now (System Error). Please try again in a moment.",
    };
  }
};

export const generateDishImage = async (dishDescription: string): Promise<string | null> => {
  try {
    // Using gemini-2.5-flash-image for standard high-quality generation
    const model = "gemini-2.5-flash-image"; 

    const prompt = `Professional food photography, restaurant style, 8k resolution, highly detailed, appetizing. ${dishDescription}`;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [{ text: prompt }],
      },
    });

    // Iterate through parts to find the image
    const candidates = response.candidates;
    if (candidates && candidates.length > 0 && candidates[0].content && candidates[0].content.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    return null;

  } catch (error) {
    console.error("Error generating image:", error);
    return null; // Handle gracefully in UI
  }
};