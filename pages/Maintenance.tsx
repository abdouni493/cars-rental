
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { translations } from '../translations';
import { ICONS, MAINTENANCE_LABELS } from '../constants';
import { MaintenanceType, MaintenanceRecord, Car } from '../types';

const Maintenance: React.FC = () => {
  const { cars, maintenance, addMaintenance, language } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [historyCar, setHistoryCar] = useState<Car | null>(null);
  const t = translations[language];

  const handleAddMaintenance = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    try {
      await addMaintenance({
        carId: formData.get('carId') as string,
        type: formData.get('type') as MaintenanceType,
        startDate: formData.get('startDate') as string,
        endDate: formData.get('endDate') as string || undefined,
        cost: parseFloat(formData.get('cost') as string),
        nextCheckDate: formData.get('nextCheckDate') as string || undefined,
      });
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMaintenanceInfo = (carId: string, type: MaintenanceType) => {
    const records = maintenance.filter(m => m.carId === carId && m.type === type);
    if (records.length === 0) return { status: 'none', latest: null };
    const latest = records.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0];
    
    let status = 'ok';
    if (latest.nextCheckDate) {
      const today = new Date();
      const nextDate = new Date(latest.nextCheckDate);
      const diffDays = Math.ceil((nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays < 0) status = 'expired';
      else if (diffDays < 15) status = 'soon';
    }
    return { status, latest };
  };

  return (
    <div className="p-8 space-y-8 fade-in">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t.maintenance}</h1>
          <p className="text-slate-400 font-medium text-sm">Suivi technique et alertes d'entretien</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-3 bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-2xl transition-all shadow-xl shadow-amber-500/30 font-bold uppercase tracking-widest text-xs"
        >
          {ICONS.plus} Ajouter Entretien
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-8">
        {cars.map(car => (
          <div key={car.id} className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden flex flex-col">
            <div className="p-8 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black text-slate-900 leading-tight">{car.brand} {car.model}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{car.registration}</p>
              </div>
              <button 
                onClick={() => setHistoryCar(car)}
                className="w-10 h-10 flex items-center justify-center bg-white border border-slate-100 text-slate-400 hover:text-blue-600 hover:border-blue-100 rounded-2xl shadow-sm transition-all"
                title={t.history}
              >
                <i className="fa-solid fa-clock-rotate-left"></i>
              </button>
            </div>
            <div className="p-8 grid grid-cols-2 gap-6">
              {Object.values(MaintenanceType).map(type => {
                const { status, latest } = getMaintenanceInfo(car.id, type);
                return (
                  <div key={type} className={`p-5 rounded-[1.5rem] border flex flex-col gap-3 transition-all relative group ${
                    status === 'none' ? 'border-slate-50 bg-slate-50/20 grayscale opacity-40' :
                    status === 'expired' ? 'border-rose-100 bg-rose-50/50 text-rose-700' :
                    status === 'soon' ? 'border-amber-100 bg-amber-50/50 text-amber-700' :
                    'border-blue-100 bg-blue-50/50 text-blue-700'
                  }`}>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">{t[MAINTENANCE_LABELS[type]]}</span>
                    <div className="flex items-end justify-between">
                      <span className="text-2xl">
                        {status === 'expired' ? ICONS.alert : status === 'soon' ? ICONS.alert : status === 'ok' ? ICONS.check : <i className="fa-solid fa-hourglass-start"></i>}
                      </span>
                      {latest && (
                        <div className="text-right">
                           <p className="text-[10px] font-bold opacity-60">Fin: {latest.endDate ? new Date(latest.endDate).toLocaleDateString() : 'N/A'}</p>
                           <p className="text-[10px] font-black">Proch.: {latest.nextCheckDate ? new Date(latest.nextCheckDate).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
          <div className="bg-white rounded-[2rem] w-full max-w-xl shadow-2xl overflow-hidden fade-in border border-slate-100">
            <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Saisie Entretien</h2>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors shadow-sm">{ICONS.delete}</button>
            </div>
            <form onSubmit={handleAddMaintenance} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t.cars}</label>
                <select name="carId" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all font-semibold">
                  <option value="">Véhicule concerné</option>
                  {cars.map(c => <option key={c.id} value={c.id}>{c.brand} {c.model} - {c.registration}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Type d'opération</label>
                  <select name="type" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all font-semibold">
                    {Object.values(MaintenanceType).map(type => <option key={type} value={type}>{t[MAINTENANCE_LABELS[type]]}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t.cost} (DA)</label>
                  <input name="cost" type="number" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all font-semibold" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t.startDate}</label>
                  <input name="startDate" type="date" required defaultValue={new Date().toISOString().split('T')[0]} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all font-semibold" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t.endDate}</label>
                  <input name="endDate" type="date" className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all font-semibold" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Date d'échéance / Prochaine révision</label>
                <input name="nextCheckDate" type="date" className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-amber-500/10 transition-all font-semibold" />
              </div>
              <div className="pt-6 flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-8 py-4 rounded-2xl border border-slate-200 text-slate-500 font-bold hover:bg-slate-50 transition-all uppercase tracking-widest text-xs">
                  {t.cancel}
                </button>
                <button type="submit" disabled={isSubmitting} className="flex-1 px-8 py-4 rounded-2xl bg-amber-500 text-white font-bold hover:bg-amber-600 transition-all shadow-xl shadow-amber-500/30 uppercase tracking-widest text-xs disabled:opacity-50">
                  {isSubmitting ? <i className="fa-solid fa-circle-notch animate-spin"></i> : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {historyCar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden fade-in flex flex-col max-h-[80vh]">
            <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{t.history} : {historyCar.brand}</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{historyCar.registration}</p>
              </div>
              <button onClick={() => setHistoryCar(null)} className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors shadow-sm">{ICONS.delete}</button>
            </div>
            <div className="p-10 overflow-y-auto space-y-4">
              {maintenance.filter(m => m.carId === historyCar.id).sort((a,b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()).map(record => (
                <div key={record.id} className="p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] block mb-1">{t[MAINTENANCE_LABELS[record.type]]}</span>
                    <p className="font-bold text-slate-700">{new Date(record.startDate).toLocaleDateString()} {record.endDate && `→ ${new Date(record.endDate).toLocaleDateString()}`}</p>
                  </div>
                  <span className="font-black text-slate-900">{record.cost.toLocaleString()} DA</span>
                </div>
              ))}
              {maintenance.filter(m => m.carId === historyCar.id).length === 0 && (
                <p className="text-center py-10 text-slate-300 italic font-bold">Aucun enregistrement historique.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Maintenance;
