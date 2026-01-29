
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { translations } from '../translations';
import { ICONS } from '../constants';
import { CarStatus, Rental } from '../types';

const Rentals: React.FC = () => {
  const { rentals, cars, addRental, updateRental, language } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const t = translations[language];

  const handleAddRental = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    try {
      await addRental({
        carId: formData.get('carId') as string,
        clientName: formData.get('clientName') as string,
        clientPhone: formData.get('clientPhone') as string,
        licenseNumber: formData.get('licenseNumber') as string,
        licenseIssueDate: formData.get('licenseIssueDate') as string,
        licensePlace: formData.get('licensePlace') as string,
        startDate: formData.get('startDate') as string,
        endDate: formData.get('endDate') as string,
        cost: parseFloat(formData.get('cost') as string),
        status: 'active',
      });
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredRentals = rentals.filter(r => 
    r.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.clientPhone.includes(searchTerm)
  );

  return (
    <div className="p-8 space-y-8 fade-in">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t.rentals}</h1>
          <p className="text-slate-400 font-medium text-sm">Suivi des contrats et locations actives</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl transition-all shadow-xl shadow-indigo-500/30 font-bold uppercase tracking-widest text-xs"
        >
          {ICONS.plus} {t.newRental}
        </button>
      </div>

      <div className="relative group max-w-2xl">
        <div className={`absolute inset-y-0 ${language === 'ar' ? 'right-0 pr-5' : 'left-0 pl-5'} flex items-center pointer-events-none text-slate-400 transition-colors group-focus-within:text-indigo-500`}>
          {ICONS.search}
        </div>
        <input
          type="text"
          placeholder={t.search}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={`w-full bg-white border border-slate-100 rounded-[1.5rem] py-5 ${language === 'ar' ? 'pr-14 pl-6' : 'pl-14 pr-6'} focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm font-medium`}
        />
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">{t.clientName}</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">{t.cars}</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">Durée</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">{t.cost}</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">{t.status}</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredRentals.map(rental => {
                const car = cars.find(c => c.id === rental.carId);
                return (
                  <tr key={rental.id} className="hover:bg-slate-50/20 transition-colors">
                    <td className="px-8 py-6">
                      <p className="font-black text-slate-900 leading-tight">{rental.clientName}</p>
                      <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{rental.clientPhone}</p>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-black text-indigo-600 uppercase bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">{car?.brand} {car?.model}</span>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-xs font-bold text-slate-500">{new Date(rental.startDate).toLocaleDateString()} — {new Date(rental.endDate).toLocaleDateString()}</p>
                    </td>
                    <td className="px-8 py-6">
                      <span className="font-black text-slate-900">{rental.cost.toLocaleString()} DA</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        rental.status === 'active' ? 'bg-green-50 text-green-700 border border-green-100' :
                        rental.status === 'completed' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                      }`}>
                        {t[rental.status] || rental.status}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      {rental.status === 'active' && (
                        <button 
                          onClick={() => updateRental({ ...rental, status: 'completed' })}
                          className="text-[10px] font-black text-indigo-600 hover:text-indigo-800 uppercase tracking-widest bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-xl transition-all"
                        >
                          Clôturer
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredRentals.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-slate-300 italic font-bold">Aucune location à afficher.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden fade-in border border-slate-100">
            <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{t.newRental}</h2>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors shadow-sm">{ICONS.delete}</button>
            </div>
            <form onSubmit={handleAddRental} className="p-10 space-y-8 overflow-y-auto max-h-[70vh]">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Sélection Véhicule</label>
                  <select name="carId" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold">
                    <option value="">Véhicule disponible</option>
                    {cars.filter(c => c.status === CarStatus.Available).map(c => <option key={c.id} value={c.id}>{c.brand} {c.model} - {c.registration}</option>)}
                  </select>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-sm font-black text-indigo-600 uppercase tracking-widest border-b border-slate-100 pb-2">Informations Client</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.clientName}</label>
                      <input name="clientName" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.clientPhone}</label>
                      <input name="clientPhone" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-6">
                    <div className="space-y-2 col-span-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.license}</label>
                      <input name="licenseNumber" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold" />
                    </div>
                    <div className="space-y-2 col-span-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.licenseIssueDate}</label>
                      <input name="licenseIssueDate" type="date" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold" />
                    </div>
                    <div className="space-y-2 col-span-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.licensePlace}</label>
                      <input name="licensePlace" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-black text-indigo-600 uppercase tracking-widest border-b border-slate-100 pb-2">Détails Location</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.startDate}</label>
                      <input name="startDate" type="date" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.endDate}</label>
                      <input name="endDate" type="date" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.cost} total (DA)</label>
                    <input name="cost" type="number" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-semibold text-xl text-indigo-600" />
                  </div>
                </div>
              </div>
              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-8 py-4 rounded-2xl border border-slate-200 text-slate-500 font-bold hover:bg-slate-50 transition-all uppercase tracking-widest text-xs">
                  {t.cancel}
                </button>
                <button type="submit" disabled={isSubmitting} className="flex-1 px-8 py-4 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/30 uppercase tracking-widest text-xs disabled:opacity-50">
                   {isSubmitting ? <i className="fa-solid fa-circle-notch animate-spin"></i> : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rentals;
