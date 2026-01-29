
import React from 'react';
import { useAppContext } from '../../context/AppContext';
import { translations } from '../../translations';
import { ICONS } from '../../constants';

const Navbar: React.FC = () => {
  const { language, setLanguage, user, setUser } = useAppContext();
  const t = translations[language];

  return (
    <header className="h-16 bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-100 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h1 className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] lg:block hidden">
          {t.welcome}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={() => setLanguage(language === 'fr' ? 'ar' : 'fr')}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all font-bold text-xs"
        >
          {ICONS.language}
          <span className="uppercase">{language === 'fr' ? 'AR' : 'FR'}</span>
        </button>

        <div className="w-px h-6 bg-slate-100 mx-1"></div>

        <div className="flex items-center gap-3">
          <div className="text-right lg:block hidden">
            <p className="text-sm font-bold text-slate-900 leading-tight">{user?.username}</p>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Administrateur</p>
          </div>
          <button 
            onClick={() => setUser(null)}
            className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 hover:scale-105 transition-all"
          >
            <i className="fa-solid fa-power-off"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
