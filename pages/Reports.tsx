
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { translations } from '../translations';

const Reports: React.FC = () => {
  const { cars, expenses, rentals, maintenance, language } = useAppContext();
  const [selectedCarId, setSelectedCarId] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const t = translations[language];

  const reportData = useMemo(() => {
    if (!selectedCarId) return null;
    const car = cars.find(c => c.id === selectedCarId);
    if (!car) return null;

    let carExpenses = expenses.filter(e => e.carId === selectedCarId);
    let carRentals = rentals.filter(r => r.carId === selectedCarId);
    let carMaintenance = maintenance.filter(m => m.carId === selectedCarId);

    if (dateRange.start) {
      const start = new Date(dateRange.start);
      carExpenses = carExpenses.filter(e => new Date(e.date) >= start);
      carRentals = carRentals.filter(r => new Date(r.startDate) >= start);
    }
    if (dateRange.end) {
      const end = new Date(dateRange.end);
      carExpenses = carExpenses.filter(e => new Date(e.date) <= end);
      carRentals = carRentals.filter(r => new Date(r.startDate) <= end);
    }

    const totalExp = carExpenses.reduce((sum, e) => sum + e.cost, 0);
    const totalEarn = carRentals.reduce((sum, r) => sum + r.cost, 0);
    const rentalDays = carRentals.reduce((sum, r) => {
       const d1 = new Date(r.startDate);
       const d2 = new Date(r.endDate);
       return sum + Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24));
    }, 0);

    return {
      car,
      totalExpenses: totalExp,
      totalEarnings: totalEarn,
      netProfit: totalEarn - totalExp,
      rentalCount: carRentals.length,
      maintenanceCount: carMaintenance.length,
      rentalDays,
      averageDailyIncome: rentalDays > 0 ? (totalEarn / rentalDays).toFixed(2) : 0,
      occupancyRate: dateRange.start && dateRange.end ? (rentalDays / (Math.ceil((new Date(dateRange.end).getTime() - new Date(dateRange.start).getTime()) / (1000 * 3600 * 24)) || 1) * 100).toFixed(1) : 'N/A'
    };
  }, [selectedCarId, dateRange, cars, expenses, rentals, maintenance]);

  return (
    <div className="p-8 space-y-8 fade-in print:p-0">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 print:hidden">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t.reports}</h1>
          <p className="text-slate-400 font-medium text-sm">Analyses de rentabilité et indicateurs clés</p>
        </div>
        {reportData && (
          <button 
            onClick={() => window.print()}
            className="w-full sm:w-auto flex items-center justify-center gap-3 bg-slate-900 hover:bg-black text-white px-8 py-4 rounded-2xl transition-all shadow-xl font-bold uppercase tracking-widest text-xs"
          >
            <i className="fa-solid fa-print"></i> Exporter PDF
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:hidden">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Choix du Véhicule</label>
          <select 
            value={selectedCarId} 
            onChange={(e) => setSelectedCarId(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold shadow-sm"
          >
            <option value="">Sélectionner une voiture</option>
            {cars.map(c => <option key={c.id} value={c.id}>{c.brand} {c.model} - {c.registration}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.startDate}</label>
          <input 
            type="date" 
            value={dateRange.start} 
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
            className="w-full bg-white border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold shadow-sm" 
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.endDate}</label>
          <input 
            type="date" 
            value={dateRange.end} 
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
            className="w-full bg-white border border-slate-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-bold shadow-sm" 
          />
        </div>
      </div>

      {!reportData ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100 shadow-sm">
          <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-6">
            <i className="fa-solid fa-chart-pie text-3xl opacity-20"></i>
          </div>
          <p className="font-bold">Sélectionnez les paramètres pour générer l'analyse.</p>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPI cardTitle={t.totalEarnings} value={`${reportData.totalEarnings.toLocaleString()} DA`} color="blue" />
            <KPI cardTitle={t.totalExpenses} value={`${reportData.totalExpenses.toLocaleString()} DA`} color="rose" />
            <KPI cardTitle={t.netProfit} value={`${reportData.netProfit.toLocaleString()} DA`} color={reportData.netProfit >= 0 ? 'green' : 'rose'} />
            <KPI cardTitle="Taux Occupation" value={`${reportData.occupancyRate}%`} color="indigo" />
          </div>

          <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-12 print:p-8">
            <div className="flex justify-between items-start mb-12 border-b border-slate-50 pb-8">
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">{t.projectName}</h2>
                <div className="flex items-center gap-3 mt-2">
                  <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Rapport d'activité</span>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">{reportData.car.brand} {reportData.car.model} — {reportData.car.registration}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-1">Édition</p>
                <p className="text-xl font-black text-slate-900">{new Date().toLocaleDateString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
              <div className="space-y-8">
                <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] border-l-4 border-blue-600 pl-4">Indicateurs de Performance</h3>
                <div className="space-y-6">
                  <ReportLine label="Jours loués" value={`${reportData.rentalDays} Jours`} />
                  <ReportLine label="Moyenne journalière" value={`${reportData.averageDailyIncome} DA / Jour`} />
                  <ReportLine label="Total Revenus" value={`${reportData.totalEarnings.toLocaleString()} DA`} highlight="text-emerald-600" />
                  <ReportLine label="Total Frais" value={`${reportData.totalExpenses.toLocaleString()} DA`} highlight="text-rose-600" />
                  <div className="pt-6 border-t border-slate-50 flex justify-between items-end">
                    <span className="text-lg font-black text-slate-900 uppercase">Résultat Final</span>
                    <span className={`text-3xl font-black ${reportData.netProfit >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>
                      {reportData.netProfit.toLocaleString()} DA
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] border-l-4 border-blue-600 pl-4">Fiche Technique</h3>
                <div className="grid grid-cols-2 gap-8">
                  <ReportStat label="Kilométrage" value={`${reportData.car.mileage} KM`} />
                  <ReportStat label="Année Modèle" value={reportData.car.year} />
                  <ReportStat label="Contrats signés" value={reportData.rentalCount} />
                  <ReportStat label="Passages garage" value={reportData.maintenanceCount} />
                  <ReportStat label="Cout de revient" value={`${reportData.car.purchasePrice.toLocaleString()} DA`} />
                  <ReportStat label="ROI Estimé" value={`${((reportData.totalEarnings / reportData.car.purchasePrice) * 100).toFixed(1)}%`} />
                </div>
              </div>
            </div>
            
            <div className="mt-16 pt-8 border-t border-slate-50 text-center">
               <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Document généré par Cars Rental Manager Pro — Rapport confidentiel</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const KPI = ({ cardTitle, value, color }: any) => {
  const styles: any = {
    blue: "text-blue-600",
    rose: "text-rose-600",
    green: "text-emerald-600",
    indigo: "text-indigo-600"
  };
  return (
    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-center">
       <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{cardTitle}</p>
       <p className={`text-2xl font-black ${styles[color]}`}>{value}</p>
    </div>
  );
};

const ReportLine = ({ label, value, highlight = "" }: any) => (
  <div className="flex justify-between items-center group">
    <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">{label}</span>
    <span className={`font-bold ${highlight || 'text-slate-700'}`}>{value}</span>
  </div>
);

const ReportStat = ({ label, value }: any) => (
  <div>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{label}</p>
    <p className="text-lg font-black text-slate-800">{value}</p>
  </div>
);

export default Reports;
