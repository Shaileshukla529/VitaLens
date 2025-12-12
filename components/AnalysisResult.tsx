
import React, { useState, useEffect } from 'react';
import { AnalysisResult as AnalysisResultType } from '../types';
import { 
  CheckCircle, AlertTriangle, XCircle, Share2, RotateCcw, Volume2, StopCircle, 
  LayoutDashboard, ChartBar, FlaskConical, ClipboardCheck, Info, ChevronDown, ChevronUp, AlertOctagon
} from 'lucide-react';

interface AnalysisResultProps {
  result: AnalysisResultType;
  onReset: () => void;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ result, onReset }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'nutrients' | 'ingredients' | 'verdict'>('overview');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
  
  // Destructure for easier access
  const { productInfo, stage1_nutrition, stage2_ingredients, stage3_harmfulElements, stage4_verdict } = result;

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const toggleSpeech = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      const text = `The verdict for ${productInfo.name} is ${stage4_verdict.verdict}. ${stage4_verdict.message}. ${stage4_verdict.reason || ''}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleShare = async () => {
    const shareData = {
      title: 'VitaLens Analysis',
      text: `VitaLens Analysis for ${productInfo.name}: ${stage4_verdict.verdict}\n\n${stage4_verdict.message}`,
      url: window.location.href
    };

    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        showToast('Shared successfully!', 'success');
      } catch (err: any) {
        if (err.name !== 'AbortError') handleShareFallback();
      }
    } else {
      handleShareFallback();
    }
  };

  const handleShareFallback = () => {
    const text = `🔬 VitaLens Analysis\n\nProduct: ${productInfo.name}\nVerdict: ${stage4_verdict.verdict}\n\n${stage4_verdict.message}`;
    navigator.clipboard.writeText(text)
      .then(() => showToast('Copied to clipboard!', 'success'))
      .catch(() => showToast('Failed to copy', 'error'));
  };

  // Helper styles based on verdict
  const getVerdictColor = (v: string) => {
    switch(v) {
      case 'SAFE': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'CAUTION': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'AVOID': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getVerdictIcon = (v: string) => {
    switch(v) {
      case 'SAFE': return <CheckCircle size={32} strokeWidth={2.5} />;
      case 'CAUTION': return <AlertTriangle size={32} strokeWidth={2.5} />;
      case 'AVOID': return <XCircle size={32} strokeWidth={2.5} />;
      default: return <Info size={32} />;
    }
  };

  // Helper for nutrient progress bars
  const getNutrientPercentage = (key: string, value: string) => {
    const num = parseFloat(value.replace(/[^0-9.]/g, ''));
    if (isNaN(num)) return 0;
    
    // Approximate Daily Values
    const dv: {[key: string]: number} = {
      'calories': 2000, 'fat': 78, 'saturated': 20, 'sodium': 2300, 
      'carbs': 275, 'fiber': 28, 'sugar': 50, 'protein': 50
    };
    
    // Try to match key to DV
    const k = key.toLowerCase();
    let max = 100;
    if (k.includes('cal')) max = dv.calories;
    else if (k.includes('sat')) max = dv.saturated;
    else if (k.includes('fat')) max = dv.fat;
    else if (k.includes('sod')) max = dv.sodium;
    else if (k.includes('fib')) max = dv.fiber;
    else if (k.includes('sug')) max = dv.sugar;
    else if (k.includes('pro')) max = dv.protein;
    else if (k.includes('carb')) max = dv.carbs;
    
    return Math.min((num / max) * 100, 100);
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 page-enter-active">
      {toast && (
        <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl shadow-xl z-50 text-white font-medium text-sm transition-all animate-fade-in-up ${toast.type === 'success' ? 'bg-success' : 'bg-accent'}`}>
          {toast.msg}
        </div>
      )}

      {/* Main Card Container */}
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden flex flex-col min-h-[600px]">
        
        {/* Header Section (Always Visible) */}
        <div className="p-6 md:p-8 border-b border-gray-100 bg-white z-20">
            <h1 className="text-2xl md:text-3xl font-heading font-bold text-gray-800 leading-tight mb-1">{productInfo.name}</h1>
            <p className="text-gray-500 font-medium">{productInfo.brand} • {productInfo.category} {productInfo.servingSize && `• ${productInfo.servingSize}`}</p>
        </div>

        {/* Custom Tab Bar */}
        <div className="flex bg-gray-50/80 border-b border-gray-200 sticky top-0 z-10 backdrop-blur-sm overflow-x-auto scrollbar-hide">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 min-w-[120px] font-semibold text-sm transition-all relative ${activeTab === 'overview' ? 'text-primary' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <LayoutDashboard size={18} />
            Overview
            {activeTab === 'overview' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
          </button>
          
          <button 
            onClick={() => setActiveTab('nutrients')}
            className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 min-w-[120px] font-semibold text-sm transition-all relative ${activeTab === 'nutrients' ? 'text-primary' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <ChartBar size={18} />
            Nutrients
            {activeTab === 'nutrients' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
          </button>
          
          <button 
            onClick={() => setActiveTab('ingredients')}
            className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 min-w-[120px] font-semibold text-sm transition-all relative ${activeTab === 'ingredients' ? 'text-primary' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <FlaskConical size={18} />
            Ingredients
            {activeTab === 'ingredients' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
          </button>
          
          <button 
            onClick={() => setActiveTab('verdict')}
            className={`flex-1 flex items-center justify-center gap-2 py-4 px-4 min-w-[120px] font-semibold text-sm transition-all relative ${activeTab === 'verdict' ? 'text-primary' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <ClipboardCheck size={18} />
            Verdict
            {activeTab === 'verdict' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></div>}
          </button>
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 bg-white p-6 md:p-8 overflow-y-auto">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fade-in">
              <div className={`rounded-2xl p-8 flex flex-col items-center text-center border-2 ${getVerdictColor(stage4_verdict.verdict)}`}>
                <div className="mb-4">
                  {getVerdictIcon(stage4_verdict.verdict)}
                </div>
                <h2 className="text-3xl font-bold mb-2 tracking-tight">{stage4_verdict.verdict}</h2>
                <p className="font-medium text-lg opacity-90">{stage4_verdict.message}</p>
              </div>

              {stage4_verdict.verdict === 'CAUTION' && stage4_verdict.dailyLimit && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex gap-4 items-start">
                  <div className="p-2 bg-amber-100 rounded-full text-amber-600 shrink-0">
                    <Info size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-amber-800 mb-1">Recommended Limit</h3>
                    <p className="text-amber-700 text-sm">{stage4_verdict.dailyLimit}</p>
                  </div>
                </div>
              )}

              {/* Quick Summary Highlights */}
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Calories</div>
                    <div className="text-xl font-bold text-gray-800">
                       {Object.entries(stage1_nutrition.allNutrients).find(([k]) => k.toLowerCase().includes('cal'))?.[1] || '--'}
                    </div>
                 </div>
                 <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Ingredients</div>
                    <div className="text-xl font-bold text-gray-800">
                       {stage2_ingredients.allIngredients.length}
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* TAB 2: NUTRIENTS */}
          {activeTab === 'nutrients' && (
            <div className="space-y-6 animate-fade-in">
              {stage1_nutrition.harmfulNutrients.length > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-xl p-4">
                   <h3 className="text-red-700 font-bold mb-3 flex items-center gap-2">
                     <AlertTriangle size={18} /> High / Concerning Nutrients
                   </h3>
                   <div className="space-y-2">
                     {stage1_nutrition.harmfulNutrients.map((n, i) => (
                       <div key={i} className="flex justify-between items-center bg-white p-3 rounded-lg border border-red-100 shadow-sm">
                         <div>
                            <span className="font-semibold text-gray-800">{n.name}</span>
                            <span className="text-xs text-red-500 block">{n.issue}</span>
                         </div>
                         <span className="font-bold text-red-600">{n.value}</span>
                       </div>
                     ))}
                   </div>
                </div>
              )}

              {stage1_nutrition.beneficialNutrients.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {stage1_nutrition.beneficialNutrients.map((n, i) => (
                    <span key={i} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center gap-1">
                      <CheckCircle size={12} /> {n}
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-4">
                <h3 className="font-bold text-gray-800 text-lg">Full Nutrition Profile</h3>
                {Object.entries(stage1_nutrition.allNutrients).map(([key, value], idx) => {
                  const pct = getNutrientPercentage(key, value);
                  return (
                    <div key={idx} className="bg-gray-50 rounded-xl p-4">
                      <div className="flex justify-between mb-2">
                         <span className="font-medium text-gray-700 capitalize">{key}</span>
                         <span className="font-bold text-gray-900">{value}</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full" 
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: INGREDIENTS */}
          {activeTab === 'ingredients' && (
            <div className="space-y-8 animate-fade-in">
              
              {/* Toxic Additives */}
              {stage3_harmfulElements.toxicAdditives.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-bold text-red-600 flex items-center gap-2">
                    <AlertOctagon size={20} /> Harmful Additives Detected
                  </h3>
                  <div className="grid gap-3">
                    {stage3_harmfulElements.toxicAdditives.map((tox, i) => (
                      <div key={i} className="bg-red-50 border border-red-200 p-4 rounded-xl">
                        <div className="font-bold text-red-800">{tox.name}</div>
                        <div className="text-sm text-red-600 mt-1">{tox.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Concerning Ingredients */}
              {stage2_ingredients.concerningIngredients.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-bold text-amber-600 flex items-center gap-2">
                    <AlertTriangle size={20} /> Concerning Ingredients
                  </h3>
                  <div className="grid gap-3">
                    {stage2_ingredients.concerningIngredients.map((ing, i) => (
                      <div key={i} className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
                         <div className="font-bold text-amber-800">{ing.name}</div>
                         <div className="text-sm text-amber-700 mt-1">{ing.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Safe Ingredients */}
              <div className="space-y-3">
                 <h3 className="font-bold text-green-600 flex items-center gap-2">
                    <CheckCircle size={20} /> Safe Ingredients ({stage2_ingredients.safeIngredients.length})
                 </h3>
                 <div className="flex flex-wrap gap-2">
                    {stage2_ingredients.safeIngredients.map((ing, i) => (
                      <span key={i} className="px-3 py-1.5 bg-green-50 text-green-700 border border-green-100 rounded-lg text-sm font-medium">
                        {ing}
                      </span>
                    ))}
                 </div>
              </div>

              {/* Full List Collapsible (if needed, but usually categorized is enough. Just listing all others in case logic missed some) */}
              <div className="pt-4 border-t border-gray-100">
                 <details className="group">
                    <summary className="flex cursor-pointer items-center justify-between font-medium text-gray-500 hover:text-gray-700">
                       <span>View Full Ingredient List</span>
                       <span className="transition group-open:rotate-180">
                          <ChevronDown size={20} />
                       </span>
                    </summary>
                    <p className="mt-4 text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl">
                       {stage2_ingredients.allIngredients.join(', ')}
                    </p>
                 </details>
              </div>
            </div>
          )}

          {/* TAB 4: VERDICT */}
          {activeTab === 'verdict' && (
            <div className="space-y-8 animate-fade-in flex flex-col h-full justify-center">
              
              <div className={`text-center p-8 rounded-3xl border-2 ${getVerdictColor(stage4_verdict.verdict)} bg-opacity-20`}>
                 <div className="inline-block p-4 rounded-full bg-white shadow-sm mb-4">
                    {getVerdictIcon(stage4_verdict.verdict)}
                 </div>
                 <h2 className="text-3xl font-heading font-bold mb-4">Final Verdict: {stage4_verdict.verdict}</h2>
                 <p className="text-lg leading-relaxed font-medium opacity-90">
                   {stage4_verdict.reason || stage4_verdict.message}
                 </p>
              </div>

              {/* User Specific Conflicts */}
              {stage3_harmfulElements.conflictsWithConditions.length > 0 && (
                <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-xl shadow-sm">
                  <h3 className="font-bold text-red-800 text-lg mb-4 flex items-center gap-2">
                     <AlertOctagon size={22} />
                     Health Alerts for You
                  </h3>
                  <div className="space-y-4">
                    {stage3_harmfulElements.conflictsWithConditions.map((conflict, i) => (
                       <div key={i} className="flex gap-4">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0"></div>
                          <div>
                             <p className="text-red-900 font-bold">{conflict.risk}</p>
                             <p className="text-red-700 text-sm mt-0.5">
                               Triggered by <span className="font-semibold underline">{conflict.ingredient}</span> (Conflict: {conflict.condition})
                             </p>
                          </div>
                       </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        
        </div>

        {/* Action Buttons Footer (Sticky) */}
        <div className="p-4 bg-white border-t border-gray-100 flex gap-3">
           <button 
             onClick={toggleSpeech} 
             className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
               isSpeaking 
               ? 'border-accent bg-accent/10 text-accent' 
               : 'border-gray-200 bg-white text-gray-700 hover:border-primary hover:text-primary'
             }`}
           >
             {isSpeaking ? <StopCircle size={18} /> : <Volume2 size={18} />}
             <span className="hidden sm:inline">{isSpeaking ? 'Stop' : 'Read Aloud'}</span>
           </button>
           
           <button 
             onClick={handleShare} 
             className="flex-1 py-3 px-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-semibold text-sm flex items-center justify-center gap-2 hover:border-secondary hover:text-secondary hover:bg-secondary/5 transition-all"
           >
             <Share2 size={18} /> <span className="hidden sm:inline">Share</span>
           </button>
           
           <button 
             onClick={onReset} 
             className="flex-[1.5] py-3 px-4 rounded-xl bg-gray-800 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-black transition-all shadow-lg hover:shadow-xl"
           >
             <RotateCcw size={18} /> New Scan
           </button>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;
