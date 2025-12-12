
import { GoogleGenAI } from "@google/genai";
import { HealthProfile, AnalysisResult } from "../types";

const processImageForGemini = (base64String: string) => {
  // Remove data URL prefix if present (e.g., "data:image/jpeg;base64,")
  const base64Data = base64String.split(',')[1] || base64String;
  // Detect mime type
  const mimeMatch = base64String.match(/^data:(.*);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  return { data: base64Data, mimeType };
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const analyzeFoodImage = async (
  imageBase64: string,
  profile: HealthProfile
): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const imageData = processImageForGemini(imageBase64);
  
  const prompt = `
You are VitaLens, an expert nutritionist and food safety analyst AI. Analyze the food product image provided.

User Health Profile:
- Age Group: ${profile.ageGroup}
- Health Conditions: ${profile.conditions.join(', ') || 'None'}
- Dietary Preferences: ${profile.dietaryPreferences.join(', ') || 'None'}
- Fitness Goal: ${profile.fitnessGoal}

=== ANALYSIS STRUCTURE (4 STAGES) ===

**STAGE 1: NUTRITION EXTRACTION**
- Extract ALL visible nutritional values with units (calories, fat, sugar, sodium, protein, carbs, fiber, etc.)
- Highlight any nutrients that are HIGH or concerning (e.g., high sugar, high sodium, high saturated fat)
- Mark which nutrients are beneficial vs concerning

**STAGE 2: INGREDIENT ANALYSIS**
- List all ingredients found on the label
- Flag any harmful or concerning ingredients
- Categorize: Safe ingredients vs Concerning ingredients

**STAGE 3: HARMFUL ELEMENTS CHECK**
- Check for these toxic/harmful additives: High Fructose Corn Syrup, Artificial Colors (Red 40, Yellow 5, Blue 1), Aspartame, MSG, Trans Fats, Sodium Nitrate/Nitrite, BHA/BHT, Partially Hydrogenated Oils
- Check if any ingredients conflict with user's health conditions

**STAGE 4: FINAL VERDICT & RECOMMENDATION**
Based on analysis, provide ONE of these verdicts:

🟢 **SAFE**: 
- Simply say "This product is suitable for you"
- Do NOT mention any warnings or concerns
- Keep it positive and brief

🟡 **CAUTION**: 
- State "Consume in moderation"
- Specify exact recommended intake: "Limit to X servings per day" or "Maximum X grams per week"
- Mention the specific reason for caution

🔴 **AVOID - DO NOT EAT**: 
- Directly state "Do not eat this product"
- Give clear reason: "Because it contains [X] which conflicts with your [condition]"
- No alternatives needed, just a firm warning

=== RESPONSE FORMAT (JSON) ===

{
  "productInfo": {
    "name": "string",
    "brand": "string",
    "category": "string",
    "servingSize": "string"
  },
  
  "stage1_nutrition": {
    "allNutrients": {
      "calories": "value with unit",
      "totalFat": "value with unit",
      "saturatedFat": "value with unit",
      "transFat": "value with unit",
      "sodium": "value with unit",
      "totalCarbs": "value with unit",
      "sugar": "value with unit",
      "fiber": "value with unit",
      "protein": "value with unit"
    },
    "harmfulNutrients": [
      { "name": "Sugar", "value": "18g", "issue": "Very high - exceeds daily limit" }
    ],
    "beneficialNutrients": ["Protein", "Fiber"]
  },
  
  "stage2_ingredients": {
    "allIngredients": ["ingredient1", "ingredient2"],
    "safeIngredients": ["ingredient1"],
    "concerningIngredients": [
      { "name": "Palm Oil", "reason": "High in saturated fats" }
    ]
  },
  
  "stage3_harmfulElements": {
    "toxicAdditives": [
      { "name": "Red 40", "reason": "Artificial color linked to hyperactivity" }
    ],
    "conflictsWithConditions": [
      { "ingredient": "Sugar 18g", "condition": "Diabetes", "risk": "Will spike blood sugar" }
    ]
  },
  
  "stage4_verdict": {
    "verdict": "SAFE" | "CAUTION" | "AVOID",
    "message": "string",
    "dailyLimit": "string (only for CAUTION, e.g., 'Maximum 1 serving per day')",
    "reason": "string (only for CAUTION and AVOID)"
  }
}
  `;

  let attempts = 0;
  const maxAttempts = 3;

  while (attempts < maxAttempts) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: imageData.mimeType,
                data: imageData.data
              }
            },
            { text: prompt }
          ]
        },
        config: {
          responseMimeType: "application/json"
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      
      const result = JSON.parse(text) as AnalysisResult;

      // Basic sanitization to ensure structure exists
      if (!result.productInfo) result.productInfo = { name: "Unknown Product", brand: "", category: "Food", servingSize: "" };
      if (!result.stage1_nutrition) result.stage1_nutrition = { allNutrients: {}, harmfulNutrients: [], beneficialNutrients: [] };
      if (!result.stage2_ingredients) result.stage2_ingredients = { allIngredients: [], safeIngredients: [], concerningIngredients: [] };
      if (!result.stage3_harmfulElements) result.stage3_harmfulElements = { toxicAdditives: [], conflictsWithConditions: [] };
      if (!result.stage4_verdict) result.stage4_verdict = { verdict: "CAUTION", message: "Analysis incomplete", reason: "Could not determine verdict" };

      // Ensure nutrition values are strings
      for (const key in result.stage1_nutrition.allNutrients) {
         result.stage1_nutrition.allNutrients[key] = String(result.stage1_nutrition.allNutrients[key]);
      }

      return result;

    } catch (error: any) {
      attempts++;
      console.error(`Gemini Analysis Attempt ${attempts} failed:`, error);
      
      if (attempts >= maxAttempts) {
        throw new Error("Failed to analyze the image. Please try again or use a clearer image.");
      }
      
      await wait(1000 * attempts);
    }
  }

  throw new Error("Unexpected error occurred.");
};
