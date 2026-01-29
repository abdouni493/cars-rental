
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { translations } from '../translations';
import { ICONS } from '../constants';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, Cell, PieChart, Pie 
} from 'recharts';
import { CarStatus } from '../types';

const Dashboard: React.FC = () => {
  const { cars, rentals, expenses, language } = useAppContext();
  const t = translations[language];

  const stats = {
    totalCars: cars.length,
    available: cars.filter(c => c.status === CarStatus.Available).length,
    rented: cars.filter(c => c.status === CarStatus.Rented).length,
    totalExpenses: expenses.reduce((acc, curr) => acc + curr.cost, 0),
    totalEarnings: rentals.reduce((acc, curr) => acc + curr.cost, 0),
  };

  const statusData = [
    { name: t.available, value: stats.available, color: '#3b82f6' },
    { name: t.rented, value: stats.rented, color: '#f59e0b' },
  ];

  const financialData = [
    { name: 'S1', earnings: 15000, expenses: 5000 },
    { name: 'S2', earnings: 22000, expenses: 8000 },
    { name: 'S3', earnings: 18000, expenses: 12000 },
    { name: 'S4', earnings: 28000, expenses: 4000 },
  ];

  return (
    <div className="space-y-8 fade-in p-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{t.dashboard}</h1>
          <p className="text-slate-400 font-medium text-sm">Vue d'ensemble de l'activité commerciale</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span className="text-sm font-bold text-slate-600">{new Date().toLocaleDateString(language === 'fr' ? 'fr-FR' : 'ar-DZ', { dateStyle: 'long' })}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title={t.totalCars} value={stats.totalCars} icon={ICONS.cars} color="blue" />
        <StatCard title={t.available} value={stats.available} icon={ICONS.check} color="green" />
        <StatCard title={t.totalExpenses} value={`${stats.totalExpenses.toLocaleString()} DA`} icon={ICONS.expenses} color="rose" />
        <StatCard title={t.totalEarnings} value={`${stats.totalEarnings.toLocaleString()} DA`} icon={ICONS.rentals} color="indigo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Performance Financière</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                <span className="text-xs font-bold text-slate-400 uppercase">Revenus</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                <span className="text-xs font-bold text-slate-400 uppercase">Frais</span>
              </div>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={financialData}>
                <defs>
                  <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}
                />
                <Area type="monotone" dataKey="earnings" stroke="#3b82f6" fillOpacity={1} fill="url(#colorEarnings)" strokeWidth={4} />
                <Area type="monotone" dataKey="expenses" stroke="#f43f5e" fill="transparent" strokeWidth={3} strokeDasharray="6 6" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col">
          <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8">Disponibilité Parc</h3>
          <div className="flex-1 flex flex-col justify-center">
            <div className="h-64 flex items-center justify-center relative">
               <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black text-slate-900">{stats.totalCars}</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total</span>
               </div>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    innerRadius={80}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4 mt-8">
              {statusData.map((item) => (
                <div key={item.name} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm font-bold text-slate-600 uppercase tracking-tight">{item.name}</span>
                  </div>
                  <span className="text-lg font-black text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: 'blue' | 'green' | 'rose' | 'indigo' }> = ({ title, value, icon, color }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  };

  return (
    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-all group">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-6 transition-transform group-hover:scale-110 ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{title}</p>
        <span className="text-2xl font-black text-slate-900">{value}</span>
      </div>
    </div>
  );
};

export default Dashboard;
