
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { translations } from '../translations';
import { supabase } from '../lib/supabase';

const Login: React.FC = () => {
  const { setUser, language } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const t = translations[language];

  const handleLoginSuccess = async (supabaseUser: any) => {
    // Fetch the profile from our public.profiles table
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', supabaseUser.id)
      .single();

    setUser({
      id: supabaseUser.id,
      username: profile?.username || 'Admin',
      email: supabaseUser.email || ''
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Try to sign in
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInError) {
        // 2. If sign in fails, and it's the admin email, try to register it (Bootstrap)
        if (email === 'admin@admin.com') {
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                username: 'Administrateur',
              }
            }
          });

          if (signUpError) {
            // If signUpError says "User already registered", then the user exists but password was wrong
            if (signUpError.message.includes('already registered')) {
              setError(language === 'fr' ? 'Mot de passe incorrect.' : 'كلمة المرور غير صحيحة.');
            } else {
              setError(language === 'fr' ? `Erreur: ${signUpError.message}` : `خطأ: ${signUpError.message}`);
            }
          } else if (signUpData.user) {
            // Check if user is already "confirmed" or if session exists
            if (signUpData.session) {
              await handleLoginSuccess(signUpData.user);
            } else {
              // Usually in test projects email confirmation is off, but just in case
              setError(language === 'fr' ? 'Compte créé ! Veuillez vérifier votre email.' : 'تم إنشاء الحساب! يرجى التحقق من بريدك الإلكتروني.');
            }
          }
        } else {
          setError(language === 'fr' ? 'Email ou mot de passe incorrect.' : 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
        }
      } else if (signInData.user) {
        // 3. Login successful
        await handleLoginSuccess(signInData.user);
      }
    } catch (err) {
      console.error(err);
      setError(language === 'fr' ? 'Erreur de connexion au serveur.' : 'خطأ في الاتصال بالخادم.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden fade-in">
        <div className="bg-white p-12 text-center border-b border-slate-50">
          <div className="w-24 h-24 bg-blue-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-500/40">
            <i className="fa-solid fa-car-side text-4xl text-white"></i>
          </div>
          <h1 className="text-4xl font-black tracking-tighter mb-2 text-slate-900">RENTAL<span className="text-blue-600">PRO</span></h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Solutions de Gestion Parc Automobile</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-12 space-y-6">
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold rounded-2xl flex items-center gap-3 animate-shake">
              <i className="fa-solid fa-circle-exclamation text-base"></i>
              {error}
            </div>
          )}

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.email}</label>
            <div className="relative">
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@admin.com"
                disabled={loading}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold" 
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.password}</label>
            <div className="relative">
              <input 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 px-6 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-500/30 transform active:scale-[0.98] uppercase tracking-[0.3em] text-xs disabled:opacity-50"
          >
            {loading ? (
              <i className="fa-solid fa-circle-notch animate-spin text-lg"></i>
            ) : (
              t.login
            )}
          </button>

          <p className="text-center text-slate-300 text-[10px] font-bold uppercase tracking-widest">
            {email === 'admin@admin.com' ? "Initialisation automatique pour admin@admin.com" : "Accès sécurisé réservé au personnel"}
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
