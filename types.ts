
export interface HealthProfile {
  name: string;
  ageGroup: 'Child' | 'Teen' | 'Adult' | 'Senior';
  conditions: string[];
  dietaryPreferences: string[];
  fitnessGoal: string;
}

export interface ProductInfo {
  name: string;
  brand: string;
  category: string;
  servingSize: string;
}

export interface HarmfulNutrient {
  name: string;
  value: string;
  issue: string;
}

export interface NutritionStage {
  allNutrients: { [key: string]: string };
  harmfulNutrients: HarmfulNutrient[];
  beneficialNutrients: string[];
}

export interface ConcerningIngredient {
  name: string;
  reason: string;
}

export interface IngredientsStage {
  allIngredients: string[];
  safeIngredients: string[];
  concerningIngredients: ConcerningIngredient[];
}

export interface ToxicAdditive {
  name: string;
  reason: string;
}

export interface ConditionConflict {
  ingredient: string;
  condition: string;
  risk: string;
}

export interface HarmfulElementsStage {
  toxicAdditives: ToxicAdditive[];
  conflictsWithConditions: ConditionConflict[];
}

export interface VerdictStage {
  verdict: 'SAFE' | 'CAUTION' | 'AVOID';
  message: string;
  dailyLimit?: string;
  reason?: string;
}

export interface AnalysisResult {
  productInfo: ProductInfo;
  stage1_nutrition: NutritionStage;
  stage2_ingredients: IngredientsStage;
  stage3_harmfulElements: HarmfulElementsStage;
  stage4_verdict: VerdictStage;
}

export type ViewState = 'onboarding' | 'input' | 'analyzing' | 'result';

export const AGE_GROUPS = ['Child', 'Teen', 'Adult', 'Senior'];

export const HEALTH_CONDITIONS = [
  'Diabetes',
  'Hypertension (High Blood Pressure)',
  'Heart Disease',
  'Kidney Disease',
  'Lactose Intolerance',
  'Gluten Sensitivity/Celiac',
  'Nut Allergy',
  'Seafood Allergy',
  'Pregnant/Nursing',
  'None'
];

export const DIETARY_PREFERENCES = [
  'Vegetarian',
  'Vegan',
  'Keto',
  'Low Sodium',
  'Low Sugar',
  'No Preference'
];

export const FITNESS_GOALS = [
  'Weight Loss',
  'Muscle Gain',
  'Maintenance',
  'General Health'
];
