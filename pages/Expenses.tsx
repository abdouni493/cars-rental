
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { translations } from '../translations';
import { ICONS } from '../constants';
import { Expense } from '../types';

const Expenses: React.FC = () => {
  const { cars, expenses, addExpense, updateExpense, deleteExpense, language } = useAppContext();
  const [selectedCarId, setSelectedCarId] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const t = translations[language];

  const filteredExpenses = selectedCarId 
    ? expenses.filter(e => e.carId === selectedCarId)
    : expenses;

  const totalSelectedCarExpenses = expenses
    .filter(e => e.carId === selectedCarId)
    .reduce((sum, e) => sum + e.cost, 0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const expenseData = {
      carId: formData.get('carId') as string,
      name: formData.get('name') as string,
      cost: parseFloat(formData.get('cost') as string),
      date: formData.get('date') as string,
    };

    try {
      if (editingExpense) {
        await updateExpense({ ...expenseData, id: editingExpense.id });
      } else {
        await addExpense(expenseData);
      }
      setIsModalOpen(false);
      setEditingExpense(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setIsModalOpen(true);
  };

  return (
    <div className="p-8 space-y-8 fade-in">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t.expenses}</h1>
          <p className="text-slate-400 font-medium text-sm">Contrôle des flux financiers et coûts</p>
        </div>
        <button 
          onClick={() => { setEditingExpense(null); setIsModalOpen(true); }}
          className="w-full sm:w-auto flex items-center justify-center gap-3 bg-rose-600 hover:bg-rose-700 text-white px-8 py-4 rounded-2xl transition-all shadow-xl shadow-rose-500/30 font-bold uppercase tracking-widest text-xs"
        >
          {ICONS.plus} {t.addExpense}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 px-2">{t.cars}</h3>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              <button
                onClick={() => setSelectedCarId('')}
                className={`w-full text-start px-5 py-4 rounded-2xl transition-all font-bold text-sm ${
                  selectedCarId === '' 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                Tout le parc
              </button>
              {cars.map(car => (
                <button
                  key={car.id}
                  onClick={() => setSelectedCarId(car.id)}
                  className={`w-full text-start px-5 py-4 rounded-2xl transition-all border border-transparent ${
                    selectedCarId === car.id 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                      : 'text-slate-500 hover:bg-slate-50 border-slate-50 hover:border-slate-100'
                  }`}
                >
                  <p className="font-bold">{car.brand} {car.model}</p>
                  <p className={`text-[10px] uppercase font-black tracking-widest mt-1 ${selectedCarId === car.id ? 'text-blue-100' : 'text-slate-400'}`}>{car.registration}</p>
                </button>
              ))}
            </div>
          </div>

          {selectedCarId && (
            <div className="bg-rose-600 rounded-[2rem] p-8 text-white shadow-xl shadow-rose-500/20">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 opacity-80">{t.totalExpenses}</p>
              <p className="text-3xl font-black">{totalSelectedCarExpenses.toLocaleString()} <span className="text-sm font-medium">DA</span></p>
            </div>
          )}
        </div>

        <div className="lg:col-span-3">
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">{t.expenseHistory}</h3>
              <span className="bg-white border border-slate-100 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 uppercase">{filteredExpenses.length} Opérations</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">{t.name}</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">{t.cars}</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">{t.cost}</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">{t.date}</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-start">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredExpenses.map(expense => {
                    const car = cars.find(c => c.id === expense.carId);
                    return (
                      <tr key={expense.id} className="hover:bg-slate-50/30 transition-colors group">
                        <td className="px-8 py-5">
                          <span className="font-bold text-slate-700">{expense.name}</span>
                        </td>
                        <td className="px-8 py-5">
                          <span className="text-xs font-bold text-slate-400 uppercase">{car?.brand} {car?.model}</span>
                        </td>
                        <td className="px-8 py-5">
                          <span className="font-black text-rose-600">{expense.cost.toLocaleString()} DA</span>
                        </td>
                        <td className="px-8 py-5">
                          <span className="text-xs font-bold text-slate-500">{new Date(expense.date).toLocaleDateString()}</span>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleEdit(expense)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors">{ICONS.edit}</button>
                            <button onClick={() => { if(confirm('Supprimer?')) deleteExpense(expense.id); }} className="p-2 text-slate-400 hover:text-rose-600 transition-colors">{ICONS.delete}</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredExpenses.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-8 py-20 text-center">
                        <div className="flex flex-col items-center gap-4 text-slate-300">
                           <i className="fa-solid fa-receipt text-4xl opacity-20"></i>
                           <p className="font-bold text-sm">Aucune écriture comptable.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
          <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl overflow-hidden fade-in border border-slate-100">
            <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{editingExpense ? t.edit : t.addExpense}</h2>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors shadow-sm">{ICONS.delete}</button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t.cars}</label>
                <select name="carId" required defaultValue={editingExpense?.carId || selectedCarId} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-rose-500/10 transition-all font-semibold">
                  <option value="">Sélectionner un véhicule</option>
                  {cars.map(c => <option key={c.id} value={c.id}>{c.brand} {c.model} - {c.registration}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t.name}</label>
                <input name="name" required defaultValue={editingExpense?.name} placeholder="Ex: Vidange, Filtres..." className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-rose-500/10 transition-all font-semibold" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t.cost} (DA)</label>
                  <input name="cost" type="number" required defaultValue={editingExpense?.cost} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-rose-500/10 transition-all font-semibold" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">{t.date}</label>
                  <input name="date" type="date" required defaultValue={editingExpense?.date || new Date().toISOString().split('T')[0]} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-rose-500/10 transition-all font-semibold" />
                </div>
              </div>
              <div className="pt-6 flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-8 py-4 rounded-2xl border border-slate-200 text-slate-500 font-bold hover:bg-slate-50 transition-all uppercase tracking-widest text-xs">
                  {t.cancel}
                </button>
                <button type="submit" disabled={isSubmitting} className="flex-1 px-8 py-4 rounded-2xl bg-rose-600 text-white font-bold hover:bg-rose-700 transition-all shadow-xl shadow-rose-500/30 uppercase tracking-widest text-xs disabled:opacity-50">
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

export default Expenses;
