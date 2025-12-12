import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ProfileForm from './components/ProfileForm';
import ImageInput from './components/ImageInput';
import AnalysisResult from './components/AnalysisResult';
import LoadingScanner from './components/LoadingScanner';
import { HealthProfile, AnalysisResult as AnalysisResultType, ViewState } from './types';
import { analyzeFoodImage } from './services/geminiService';
import { Trash2, User } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('onboarding');
  const [profile, setProfile] = useState<HealthProfile | null>(null);
  const [analysisData, setAnalysisData] = useState<AnalysisResultType | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    const savedProfile = localStorage.getItem('vitaLens_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
      setView('input');
    }
  }, []);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSaveProfile = (newProfile: HealthProfile) => {
    setProfile(newProfile);
    localStorage.setItem('vitaLens_profile', JSON.stringify(newProfile));
    setView('input');
  };

  const handleDeleteProfile = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Use a small timeout to allow UI to update if needed, and ensure confirm doesn't block immediately if that's an issue
    setTimeout(() => {
        if (window.confirm('Are you sure you want to delete your profile? This action cannot be undone.')) {
            localStorage.removeItem('vitaLens_profile');
            setProfile(null);
            setAnalysisData(null);
            setCapturedImage(null);
            setView('onboarding');
            showToast('Profile deleted successfully', 'success');
        }
    }, 10);
  };

  const handleProfileClick = () => {
    setView('onboarding');
  };

  const handleImageSelected = async (base64Image: string) => {
    if (!profile) return;
    
    setCapturedImage(base64Image);
    setView('analyzing');
    setError(null);

    try {
      const result = await analyzeFoodImage(base64Image, profile);
      setAnalysisData(result);
      setView('result');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong during analysis.");
      setView('input');
      setCapturedImage(null);
    }
  };

  const handleReset = () => {
    setAnalysisData(null);
    setCapturedImage(null);
    setView('input');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header 
        onProfileClick={handleProfileClick} 
        showProfileButton={view !== 'onboarding'} 
      />
      
      {/* App Level Toast */}
      {toast && (
        <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl shadow-xl z-50 text-white font-medium text-sm transition-all animate-fade-in-up ${toast.type === 'success' ? 'bg-success' : 'bg-accent'}`}>
          {toast.msg}
        </div>
      )}

      <main className="flex-grow container max-w-4xl mx-auto px-4 py-6 relative">
        
        {view === 'analyzing' && <LoadingScanner imageSrc={capturedImage || undefined} />}

        {error && (
          <div className="max-w-md mx-auto mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl shadow-sm flex justify-between items-center animate-fade-in-up">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-800 font-bold">&times;</button>
          </div>
        )}

        {view === 'onboarding' && (
          <ProfileForm 
            initialProfile={profile} 
            onSave={handleSaveProfile} 
          />
        )}

        {view === 'input' && (
          <div className="page-enter-active">
            {profile && (
              <div className="max-w-3xl mx-auto mb-8 bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-full bg-[#F3E8FF] flex items-center justify-center text-[#9333EA] shrink-0">
                    <User size={24} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-base leading-tight">Active Profile</h3>
                    <p className="text-sm text-gray-500 font-medium mt-0.5">
                      {profile.name || profile.ageGroup} • {profile.conditions.length > 0 && profile.conditions[0] !== 'None' ? `${profile.conditions.length} Conditions` : 'No Major Conditions'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <button 
                    type="button"
                    onClick={handleProfileClick} 
                    className="px-5 py-2 text-sm font-bold text-primary bg-primary/10 rounded-xl hover:bg-primary/20 transition-colors"
                  >
                    Edit
                  </button>
                  <button 
                    type="button"
                    onClick={handleDeleteProfile}
                    className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    title="Delete Profile"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            )}
            <ImageInput onImageSelected={handleImageSelected} />
          </div>
        )}

        {view === 'result' && analysisData && (
          <AnalysisResult 
            result={analysisData} 
            onReset={handleReset} 
          />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default App;