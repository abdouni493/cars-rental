
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { translations } from '../translations';
import { ICONS } from '../constants';

const Settings: React.FC = () => {
  const { language, setLanguage, profile, updateProfile, backupData, restoreData } = useAppContext();
  const t = translations[language];
  const [showBackupSuccess, setShowBackupSuccess] = useState(false);
  const [showUpdateSuccess, setShowUpdateSuccess] = useState(false);

  // Form states for profile
  const [formData, setFormData] = useState({
    username: profile.username,
    email: profile.email,
    password: profile.password || ''
  });

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...profile,
      username: formData.username,
      email: formData.email,
      password: formData.password
    });
    setShowUpdateSuccess(true);
    setTimeout(() => setShowUpdateSuccess(false), 3000);
  };

  const handleBackup = () => {
    const data = backupData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `automanager_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    setShowBackupSuccess(true);
    setTimeout(() => setShowBackupSuccess(false), 3000);
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (restoreData(content)) {
          alert(language === 'fr' ? 'Données restaurées avec succès !' : 'تمت استعادة البيانات بنجاح!');
        } else {
          alert(language === 'fr' ? 'Erreur lors de la restauration.' : 'خطأ في استعادة البيانات.');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="p-8 space-y-8 fade-in max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t.settings}</h1>
        <p className="text-slate-400 font-medium text-sm">Configuration du système et gestion du compte</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-sm font-black text-blue-600 uppercase tracking-[0.2em] mb-8">Profil Utilisateur</h3>
          <form onSubmit={handleProfileSubmit} className="space-y-6 flex-1">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.username}</label>
              <input 
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.email}</label>
              <input 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.password}</label>
              <input 
                type="password" 
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold" 
              />
            </div>
            <div className="pt-4">
              <button type="submit" className="w-full py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/30 uppercase tracking-widest text-xs">
                {t.save}
              </button>
              {showUpdateSuccess && (
                <p className="mt-3 text-[10px] text-center text-green-600 font-black uppercase tracking-widest animate-pulse">
                  {language === 'fr' ? 'Profil mis à jour !' : 'تم تحديث الملف الشخصي!'}
                </p>
              )}
            </div>
          </form>
        </div>

        {/* Preferences */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
            <h3 className="text-sm font-black text-blue-600 uppercase tracking-[0.2em] mb-8">Préférences Système</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                <span className="font-bold text-slate-700">{t.language}</span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setLanguage('fr')}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${language === 'fr' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white border border-slate-200 text-slate-400'}`}
                  >
                    FR 🇫🇷
                  </button>
                  <button 
                    onClick={() => setLanguage('ar')}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${language === 'ar' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-white border border-slate-200 text-slate-400'}`}
                  >
                    AR 🇩🇿
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
            <h3 className="text-sm font-black text-blue-600 uppercase tracking-[0.2em] mb-6">Sécurité et Données</h3>
            <div className="grid grid-cols-2 gap-6">
              <button 
                onClick={handleBackup}
                className="flex flex-col items-center justify-center p-6 bg-slate-50 hover:bg-blue-50 rounded-[2rem] border border-slate-100 transition-all group"
              >
                <i className="fa-solid fa-cloud-arrow-down text-3xl text-blue-600 mb-3 group-hover:scale-110 transition-transform"></i>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{t.backup}</span>
              </button>
              <label className="flex flex-col items-center justify-center p-6 bg-slate-50 hover:bg-indigo-50 rounded-[2rem] border border-slate-100 transition-all group cursor-pointer">
                <i className="fa-solid fa-cloud-arrow-up text-3xl text-indigo-600 mb-3 group-hover:scale-110 transition-transform"></i>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{t.restore}</span>
                <input type="file" accept=".json" onChange={handleRestore} className="hidden" />
              </label>
            </div>
            {showBackupSuccess && (
              <p className="mt-4 text-[10px] text-center text-green-600 font-black uppercase tracking-widest animate-pulse">Sauvegarde effectuée avec succès !</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
