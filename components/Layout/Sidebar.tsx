
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { translations } from '../../translations';
import { ICONS } from '../../constants';

const Sidebar: React.FC = () => {
  const { language } = useAppContext();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const t = translations[language];

  const menuItems = [
    { path: '/', label: t.dashboard, icon: ICONS.dashboard },
    { path: '/cars', label: t.cars, icon: ICONS.cars },
    { path: '/expenses', label: t.expenses, icon: ICONS.expenses },
    { path: '/maintenance', label: t.maintenance, icon: ICONS.maintenance },
    { path: '/rentals', label: t.rentals, icon: ICONS.rentals },
    { path: '/reports', label: t.reports, icon: ICONS.reports },
    { path: '/settings', label: t.settings, icon: ICONS.settings },
  ];

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);

  return (
    <aside 
      className={`sidebar-transition sticky top-0 h-screen bg-white border-e border-slate-200 z-40 shadow-sm ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex flex-col h-full">
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
          {!isCollapsed && (
            <span className="text-lg font-black tracking-tight text-blue-600 uppercase">
              {t.projectName}
            </span>
          )}
          <button 
            onClick={toggleSidebar}
            className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400"
          >
            {isCollapsed ? (language === 'ar' ? ICONS.chevronLeft : ICONS.chevronRight) : (language === 'ar' ? ICONS.chevronRight : ICONS.chevronLeft)}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 space-y-1 px-3">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center px-4 py-3.5 rounded-2xl transition-all duration-200 group
                ${isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-blue-600'
                }
              `}
            >
              <span className={`text-xl ${isCollapsed ? 'mx-auto' : (language === 'ar' ? 'ml-3' : 'mr-3')}`}>
                {item.icon}
              </span>
              {!isCollapsed && <span className="font-semibold whitespace-nowrap">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {!isCollapsed && (
          <div className="p-4 bg-slate-50 m-3 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Système Actif</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
