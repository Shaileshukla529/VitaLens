import React, { useState } from 'react';
import { HealthProfile, AGE_GROUPS, FITNESS_GOALS, DIETARY_PREFERENCES } from '../types';
import { Check, ChevronRight, RefreshCw, X } from 'lucide-react';

interface ProfileFormProps {
  initialProfile: HealthProfile | null;
  onSave: (profile: HealthProfile) => void;
}

const COMMON_CONDITIONS = [
  'Diabetes',
  'Hypertension',
  'Heart Disease',
  'Lactose Intolerance',
  'Gluten Sensitivity',
  'None'
];

const EXTENDED_DIETARY_PREFERENCES = [
  ...DIETARY_PREFERENCES.filter(d => d !== 'No Preference'),
  'Custom'
];

const ProfileForm: React.FC<ProfileFormProps> = ({ initialProfile, onSave }) => {
  const [formData, setFormData] = useState<HealthProfile>(
    initialProfile || {
      name: '',
      ageGroup: 'Adult',
      conditions: [],
      dietaryPreferences: ['No Preference'],
      fitnessGoal: 'General Health',
    }
  );
  
  const [customDiet, setCustomDiet] = useState('');
  const [isCustomDietSelected, setIsCustomDietSelected] = useState(false);

  const toggleCondition = (condition: string) => {
    setFormData(prev => {
      if (condition === 'None') return { ...prev, conditions: ['None'] };
      
      const newConditions = prev.conditions.filter(c => c !== 'None');
      if (prev.conditions.includes(condition)) {
        return { ...prev, conditions: newConditions.filter(c => c !== condition) };
      } else {
        return { ...prev, conditions: [...newConditions, condition] };
      }
    });
  };

  const removeCondition = (condition: string) => {
    setFormData(prev => ({
       ...prev,
       conditions: prev.conditions.filter(c => c !== condition)
    }));
  };

  const toggleDiet = (diet: string) => {
    if (diet === 'Custom') {
      setIsCustomDietSelected(true);
      return;
    }

    if (diet === 'No Preference') {
      setIsCustomDietSelected(false);
      setCustomDiet('');
      setFormData(prev => ({ ...prev, dietaryPreferences: ['No Preference'] }));
      return;
    }
    
    setFormData(prev => {
      const newDiets = prev.dietaryPreferences.filter(d => d !== 'No Preference');
      if (prev.dietaryPreferences.includes(diet)) {
        const filtered = newDiets.filter(d => d !== diet);
        // If removing the last diet, fallback to No Preference could be an option, but usually empty is allowed
        return { ...prev, dietaryPreferences: filtered.length === 0 ? ['No Preference'] : filtered };
      } else {
        return { ...prev, dietaryPreferences: [...newDiets, diet] };
      }
    });
  };

  const addCustomDiet = () => {
    if (customDiet.trim() && !formData.dietaryPreferences.includes(customDiet.trim())) {
       setFormData(prev => ({
        ...prev,
        dietaryPreferences: [...prev.dietaryPreferences.filter(d => d !== 'No Preference'), customDiet.trim()]
      }));
      setCustomDiet('');
    }
  };

  const cancelCustomDiet = () => {
    setCustomDiet('');
    setIsCustomDietSelected(false);
  };

  const removeDiet = (diet: string) => {
     setFormData(prev => {
        const newDiets = prev.dietaryPreferences.filter(d => d !== diet);
        return { ...prev, dietaryPreferences: newDiets.length === 0 ? ['No Preference'] : newDiets };
     });
  };

  const handleReset = () => {
    setFormData({
      name: '',
      ageGroup: 'Adult',
      conditions: [],
      dietaryPreferences: ['No Preference'],
      fitnessGoal: 'General Health',
    });
    setCustomDiet('');
    setIsCustomDietSelected(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="max-w-2xl mx-auto page-enter-active">
      <div className="text-center mb-8">
        <h2 className="font-heading text-2xl font-bold text-gray-800 mb-2">Setup Your Health Profile</h2>
        <p className="text-gray-500">VitaLens needs to know a bit about you to provide accurate safety verdicts.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-6 md:p-8 space-y-8 border border-gray-100">
        
        {/* Name & Age */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
          <div className="relative">
            <input 
              type="text" 
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="floating-input w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-0 outline-none transition-all peer bg-transparent placeholder-transparent"
              placeholder="Your Name"
            />
            <label 
              htmlFor="name" 
              className="absolute left-4 top-3.5 text-gray-500 transition-all pointer-events-none bg-white px-1 peer-focus:-translate-y-6 peer-focus:scale-85 peer-focus:text-primary peer-not-placeholder-shown:-translate-y-6 peer-not-placeholder-shown:scale-85"
            >
              Your Name (Optional)
            </label>
          </div>

          <div className="relative">
            <label className="text-xs font-semibold text-gray-500 uppercase ml-1 mb-1 block">Age Group</label>
            <div className="relative">
              <select 
                value={formData.ageGroup}
                onChange={(e) => setFormData({...formData, ageGroup: e.target.value as any})}
                className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-primary focus:ring-0 outline-none transition-all bg-white appearance-none cursor-pointer"
              >
                {AGE_GROUPS.map(age => <option key={age} value={age}>{age}</option>)}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#636E72" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Conditions */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700 block">Health Conditions</label>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COMMON_CONDITIONS.map(condition => (
              <label 
                key={condition}
                className={`flex items-center p-3 rounded-xl border cursor-pointer transition-all ${
                  formData.conditions.includes(condition) 
                  ? 'bg-primary/10 border-primary text-primary-dark font-medium shadow-sm' 
                  : 'border-gray-100 hover:bg-gray-50 text-gray-600'
                }`}
              >
                <input 
                  type="checkbox" 
                  className="hidden"
                  checked={formData.conditions.includes(condition)}
                  onChange={() => toggleCondition(condition)}
                />
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 transition-colors ${
                   formData.conditions.includes(condition) ? 'bg-primary border-primary' : 'border-gray-300'
                }`}>
                  {formData.conditions.includes(condition) && <Check size={12} className="text-white" />}
                </div>
                <span className="text-sm">{condition}</span>
              </label>
            ))}
          </div>

          {formData.conditions.filter(c => !COMMON_CONDITIONS.includes(c)).length > 0 && (
             <div className="flex flex-wrap gap-2 mt-2">
                {formData.conditions
                  .filter(c => !COMMON_CONDITIONS.includes(c))
                  .map(c => (
                    <span key={c} className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary-dark rounded-full text-sm font-medium border border-primary/20">
                      {c}
                      <button onClick={() => removeCondition(c)} className="hover:text-accent"><X size={14}/></button>
                    </span>
                  ))
                }
             </div>
          )}
        </div>

        {/* Diet */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700">Dietary Preferences</label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => toggleDiet('No Preference')}
              className={`px-4 py-2 rounded-full text-sm transition-all border ${
                formData.dietaryPreferences.includes('No Preference')
                ? 'bg-gray-800 text-white border-gray-800'
                : 'bg-white text-gray-600 border-gray-200'
              }`}
            >
              No Preference
            </button>
            
            {EXTENDED_DIETARY_PREFERENCES.map(diet => (
              <button
                key={diet}
                type="button"
                onClick={() => toggleDiet(diet)}
                className={`px-4 py-2 rounded-full text-sm transition-all border ${
                  (diet === 'Custom' && isCustomDietSelected) || (diet !== 'Custom' && formData.dietaryPreferences.includes(diet))
                  ? 'bg-secondary text-white border-secondary shadow-md'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-secondary/50'
                }`}
              >
                {diet === 'Custom' ? 'Other / Custom' : diet}
              </button>
            ))}
          </div>
          
          {isCustomDietSelected && (
            <div className="custom-input-wrapper animate-fade-in">
               <input 
                  type="text" 
                  value={customDiet}
                  onChange={(e) => setCustomDiet(e.target.value)}
                  placeholder="Describe your dietary preference (e.g., Paleo, Halal)..." 
                  className="custom-input-field !py-2.5 !px-4 !min-h-[42px] !text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomDiet())}
                  autoFocus
                />
                <button 
                  type="button" 
                  onClick={addCustomDiet}
                  className="custom-add-btn !py-2.5 !px-4 !min-h-[42px] !text-sm"
                >
                  + Add
                </button>
                <button
                  type="button"
                  onClick={cancelCustomDiet}
                  className="px-3 py-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
            </div>
          )}

          {formData.dietaryPreferences.filter(d => !DIETARY_PREFERENCES.includes(d)).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.dietaryPreferences
                .filter(d => !DIETARY_PREFERENCES.includes(d))
                .map(d => (
                  <span key={d} className="inline-flex items-center gap-1 px-3 py-1 bg-secondary/10 text-secondary rounded-full text-sm font-medium border border-secondary/20">
                    {d}
                    <button onClick={() => removeDiet(d)} className="hover:text-red-500 transition-colors"><X size={14}/></button>
                  </span>
                ))
              }
            </div>
          )}
        </div>

        {/* Goal */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700">Fitness Goal</label>
          <div className="grid grid-cols-2 gap-3">
            {FITNESS_GOALS.map(goal => (
              <button
                key={goal}
                type="button"
                onClick={() => setFormData({...formData, fitnessGoal: goal})}
                className={`p-3 rounded-xl text-sm border transition-all ${
                  formData.fitnessGoal === goal
                  ? 'bg-gray-800 text-white border-gray-800 shadow-md'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {goal}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-4">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 text-gray-500 hover:text-accent hover:bg-accent/5 rounded-lg transition-all text-sm font-medium"
          >
            <RefreshCw size={16} className="group-hover:-rotate-45 transition-transform" />
            Reset
          </button>

          <button 
            type="submit"
            className="flex-1 bg-gradient-to-r from-primary to-[#00B894] text-white py-3.5 rounded-xl font-heading font-semibold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            Save Profile & Continue
            <ChevronRight size={20} />
          </button>
        </div>

      </form>
    </div>
  );
};

export default ProfileForm;