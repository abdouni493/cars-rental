
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { translations } from '../translations';
import { ICONS } from '../constants';
import { Car, CarStatus } from '../types';

const Cars: React.FC = () => {
  const { cars, language, addCar, updateCar, deleteCar } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const t = translations[language];

  const filteredCars = cars.filter(car => 
    car.brand.toLowerCase().includes(searchTerm.toLowerCase()) || 
    car.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    car.registration.includes(searchTerm)
  );

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const carData = {
      brand: formData.get('brand') as string,
      model: formData.get('model') as string,
      year: parseInt(formData.get('year') as string),
      color: formData.get('color') as string,
      registration: formData.get('registration') as string,
      mileage: parseInt(formData.get('mileage') as string),
      purchasePrice: parseInt(formData.get('purchasePrice') as string),
      status: (formData.get('status') as CarStatus) || CarStatus.Available,
    };

    try {
      if (editingCar) {
        await updateCar({ ...carData, id: editingCar.id });
      } else {
        await addCar(carData);
      }
      setIsModalOpen(false);
      setEditingCar(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8 space-y-8 fade-in">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
           <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t.cars}</h1>
           <p className="text-slate-400 font-medium text-sm">Gestion de votre parc automobile</p>
        </div>
        <button 
          onClick={() => { setEditingCar(null); setIsModalOpen(true); }}
          className="w-full sm:w-auto flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl transition-all shadow-xl shadow-blue-500/30 font-bold uppercase tracking-widest text-xs"
        >
          {ICONS.plus} {t.addCar}
        </button>
      </div>

      <div className="relative group max-w-2xl">
        <div className={`absolute inset-y-0 ${language === 'ar' ? 'right-0 pr-5' : 'left-0 pl-5'} flex items-center pointer-events-none text-slate-400 transition-colors group-focus-within:text-blue-500`}>
          {ICONS.search}
        </div>
        <input
          type="text"
          placeholder={t.search}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={`w-full bg-white border border-slate-100 rounded-[1.5rem] py-5 ${language === 'ar' ? 'pr-14 pl-6' : 'pl-14 pr-6'} focus:ring-4 focus:ring-blue-500/10 outline-none transition-all shadow-sm font-medium`}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {filteredCars.map(car => (
          <div key={car.id} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300 flex flex-col">
            <div className="flex justify-between items-start mb-8">
              <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm ${
                car.status === CarStatus.Available ? 'bg-blue-50 text-blue-600 border border-blue-100' : 
                car.status === CarStatus.Rented ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
              }`}>
                {t[car.status as keyof typeof t] || car.status}
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => { setEditingCar(car); setIsModalOpen(true); }}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all border border-transparent hover:border-blue-100"
                >
                  {ICONS.edit}
                </button>
                <button 
                  onClick={() => { if(confirm('Confirmer?')) deleteCar(car.id); }}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-2xl transition-all border border-transparent hover:border-rose-100"
                >
                  {ICONS.delete}
                </button>
              </div>
            </div>

            <div className="mb-8">
               <h3 className="text-2xl font-black text-slate-900 leading-none mb-2">{car.brand} <span className="text-blue-600">{car.model}</span></h3>
               <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">{car.registration}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{t.year}</span>
                <span className="font-bold text-slate-900">{car.year}</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{t.mileage}</span>
                <span className="font-bold text-slate-900">{car.mileage.toLocaleString()} KM</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{t.color}</span>
                <span className="font-bold text-slate-900">{car.color}</span>
              </div>
              <div className="p-4 bg-blue-50/30 rounded-[1.5rem] border border-blue-100/50">
                <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest block mb-1">Achat</span>
                <span className="font-bold text-blue-600">{car.purchasePrice.toLocaleString()} DA</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl shadow-2xl overflow-hidden fade-in border border-slate-200">
            <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{editingCar ? t.editCar : t.addCar}</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Informations du parc</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:border-slate-400 transition-all shadow-sm"
              >
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-10 space-y-8 overflow-y-auto max-h-[75vh]">
              {/* SECTION 1: IDENTITY */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
                    <i className="fa-solid fa-car"></i>
                  </div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em]">Identité du véhicule</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.brand}</label>
                    <input name="brand" required defaultValue={editingCar?.brand} className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold placeholder:text-slate-300" placeholder="Ex: Volkswagen" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.model}</label>
                    <input name="model" required defaultValue={editingCar?.model} className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold placeholder:text-slate-300" placeholder="Ex: Golf 8" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.year}</label>
                    <input name="year" type="number" required defaultValue={editingCar?.year} className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold" />
                  </div>
                </div>
              </div>

              {/* SECTION 2: TECHNICAL DETAILS */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
                    <i className="fa-solid fa-microchip"></i>
                  </div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em]">Détails Techniques</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.registration}</label>
                    <input name="registration" required defaultValue={editingCar?.registration} className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold placeholder:text-slate-300 uppercase" placeholder="12345-123-16" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.color}</label>
                      <input name="color" required defaultValue={editingCar?.color} className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold placeholder:text-slate-300" placeholder="Gris" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.mileage}</label>
                      <input name="mileage" type="number" required defaultValue={editingCar?.mileage} className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold" />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: FINANCE */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-sm">
                    <i className="fa-solid fa-money-bill-transfer"></i>
                  </div>
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em]">Finances</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.purchasePrice} (DA)</label>
                    <input name="purchasePrice" type="number" required defaultValue={editingCar?.purchasePrice} className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold text-lg text-blue-600" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Statut Initial</label>
                    <select name="status" defaultValue={editingCar?.status || CarStatus.Available} className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-semibold">
                       <option value={CarStatus.Available}>{t.available}</option>
                       <option value={CarStatus.Rented}>{t.rented}</option>
                       <option value={CarStatus.Maintenance}>{t.maintenance}</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-8 flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="flex-1 px-8 py-5 rounded-2xl border border-slate-200 text-slate-500 font-bold hover:bg-slate-50 transition-all uppercase tracking-widest text-xs"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-[2] px-8 py-5 rounded-2xl bg-blue-600 text-white font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/30 uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <i className="fa-solid fa-circle-notch animate-spin"></i>
                  ) : (
                    <>{ICONS.check} {t.save}</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cars;
