
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Car, Expense, MaintenanceRecord, Rental, User, Language, CarStatus, MaintenanceType } from '../types';
import { MAINTENANCE_LABELS } from '../constants';
import { translations } from '../translations';
import { supabase } from '../lib/supabase';

interface AppContextType {
  cars: Car[];
  expenses: Expense[];
  maintenance: MaintenanceRecord[];
  rentals: Rental[];
  user: User | null;
  profile: User;
  language: Language;
  setLanguage: (lang: Language) => void;
  setUser: (user: User | null) => void;
  updateProfile: (updatedProfile: User) => void;
  addCar: (car: Omit<Car, 'id'>) => Promise<void>;
  updateCar: (car: Car) => Promise<void>;
  deleteCar: (id: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  updateExpense: (expense: Expense) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addMaintenance: (record: Omit<MaintenanceRecord, 'id'>) => Promise<void>;
  addRental: (rental: Omit<Rental, 'id'>) => Promise<void>;
  updateRental: (rental: Rental) => Promise<void>;
  backupData: () => string;
  restoreData: (data: string) => boolean;
}

const DEFAULT_PROFILE: User = {
  id: 'admin',
  username: 'Administrateur',
  email: 'admin@admin.com',
  password: 'admin'
};

const AppContext = createContext<AppContextType | undefined>(undefined);

// --- MAPPING HELPERS ---

const mapCarFromDb = (row: any): Car => ({
  id: row.id,
  brand: row.brand,
  model: row.model,
  year: row.year,
  color: row.color,
  registration: row.registration,
  mileage: row.mileage,
  purchasePrice: row.purchase_price,
  status: row.status as CarStatus
});

const mapCarToDb = (car: any) => ({
  brand: car.brand,
  model: car.model,
  year: car.year,
  color: car.color,
  registration: car.registration,
  mileage: car.mileage,
  purchase_price: car.purchasePrice,
  status: car.status
});

const mapExpenseFromDb = (row: any): Expense => ({
  id: row.id,
  carId: row.car_id,
  name: row.name,
  cost: row.cost,
  date: row.date
});

const mapExpenseToDb = (expense: any) => ({
  car_id: expense.carId,
  name: expense.name,
  cost: expense.cost,
  date: expense.date
});

const mapMaintenanceFromDb = (row: any): MaintenanceRecord => ({
  id: row.id,
  carId: row.car_id,
  type: row.type as MaintenanceType,
  startDate: row.start_date,
  endDate: row.end_date,
  cost: row.cost,
  nextCheckDate: row.next_check_date
});

const mapMaintenanceToDb = (record: any) => ({
  car_id: record.carId,
  type: record.type,
  start_date: record.startDate,
  end_date: record.endDate,
  cost: record.cost,
  next_check_date: record.nextCheckDate
});

const mapRentalFromDb = (row: any): Rental => ({
  id: row.id,
  carId: row.car_id,
  clientName: row.client_name,
  clientPhone: row.client_phone,
  licenseNumber: row.license_number,
  licenseIssueDate: row.license_issue_date,
  licensePlace: row.license_place,
  startDate: row.start_date,
  endDate: row.end_date,
  cost: row.cost,
  status: row.status
});

const mapRentalToDb = (rental: any) => ({
  car_id: rental.carId,
  client_name: rental.clientName,
  client_phone: rental.clientPhone,
  license_number: rental.licenseNumber,
  license_issue_date: rental.licenseIssueDate,
  license_place: rental.licensePlace,
  start_date: rental.startDate,
  end_date: rental.endDate,
  cost: rental.cost,
  status: rental.status
});

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cars, setCars] = useState<Car[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceRecord[]>([]);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [profile, setProfile] = useState<User>(() => {
    const saved = localStorage.getItem('app_profile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('language') as Language) || 'fr';
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      const [carsRes, expensesRes, maintenanceRes, rentalsRes] = await Promise.all([
        supabase.from('cars').select('*').order('created_at', { ascending: false }),
        supabase.from('expenses').select('*').order('date', { ascending: false }),
        supabase.from('maintenance_records').select('*').order('start_date', { ascending: false }),
        supabase.from('rentals').select('*').order('start_date', { ascending: false })
      ]);

      if (carsRes.data) setCars(carsRes.data.map(mapCarFromDb));
      if (expensesRes.data) setExpenses(expensesRes.data.map(mapExpenseFromDb));
      if (maintenanceRes.data) setMaintenance(maintenanceRes.data.map(mapMaintenanceFromDb));
      if (rentalsRes.data) setRentals(rentalsRes.data.map(mapRentalFromDb));
    };

    fetchData();
  }, [user]);

  useEffect(() => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('app_profile', JSON.stringify(profile));
    localStorage.setItem('language', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [user, profile, language]);

  const updateProfile = async (updatedProfile: User) => {
    setProfile(updatedProfile);
    if (user && user.id === updatedProfile.id) {
      setUser(updatedProfile);
    }
    await supabase.from('profiles').update({
      username: updatedProfile.username,
      email: updatedProfile.email
    }).eq('id', updatedProfile.id);
  };

  const addCar = async (car: Omit<Car, 'id'>) => {
    try {
      const payload = { ...mapCarToDb(car), user_id: user?.id };
      const { data, error } = await supabase.from('cars').insert([payload]).select();
      if (error) throw error;
      if (data) setCars(prev => [mapCarFromDb(data[0]), ...prev]);
    } catch (err) {
      console.error("Error adding car:", err);
    }
  };

  const updateCar = async (updatedCar: Car) => {
    try {
      const { error } = await supabase.from('cars').update(mapCarToDb(updatedCar)).eq('id', updatedCar.id);
      if (error) throw error;
      setCars(prev => prev.map(c => c.id === updatedCar.id ? updatedCar : c));
    } catch (err) {
      console.error("Error updating car:", err);
    }
  };

  const deleteCar = async (id: string) => {
    try {
      const { error } = await supabase.from('cars').delete().eq('id', id);
      if (error) throw error;
      setCars(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error("Error deleting car:", err);
    }
  };

  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    try {
      const payload = { ...mapExpenseToDb(expense), user_id: user?.id };
      const { data, error } = await supabase.from('expenses').insert([payload]).select();
      if (error) throw error;
      if (data) setExpenses(prev => [mapExpenseFromDb(data[0]), ...prev]);
    } catch (err) {
      console.error("Error adding expense:", err);
    }
  };

  const updateExpense = async (updatedExpense: Expense) => {
    try {
      const { error } = await supabase.from('expenses').update(mapExpenseToDb(updatedExpense)).eq('id', updatedExpense.id);
      if (error) throw error;
      setExpenses(prev => prev.map(e => e.id === updatedExpense.id ? updatedExpense : e));
    } catch (err) {
      console.error("Error updating expense:", err);
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      const { error } = await supabase.from('expenses').delete().eq('id', id);
      if (error) throw error;
      setExpenses(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      console.error("Error deleting expense:", err);
    }
  };

  const addMaintenance = async (record: Omit<MaintenanceRecord, 'id'>) => {
    try {
      const payload = { ...mapMaintenanceToDb(record), user_id: user?.id };
      const { data, error } = await supabase.from('maintenance_records').insert([payload]).select();
      if (error) throw error;
      if (data) {
        setMaintenance(prev => [mapMaintenanceFromDb(data[0]), ...prev]);
        const typeLabel = translations[language][MAINTENANCE_LABELS[record.type]];
        await addExpense({
          carId: record.carId,
          name: `${translations[language].maintenance}: ${typeLabel}`,
          cost: record.cost,
          date: record.startDate
        });
      }
    } catch (err) {
      console.error("Error adding maintenance:", err);
    }
  };

  const addRental = async (rental: Omit<Rental, 'id'>) => {
    try {
      const payload = { ...mapRentalToDb(rental), user_id: user?.id };
      const { data, error } = await supabase.from('rentals').insert([payload]).select();
      if (error) throw error;
      if (data) {
        setRentals(prev => [mapRentalFromDb(data[0]), ...prev]);
        const car = cars.find(c => c.id === rental.carId);
        if (car) {
          await updateCar({ ...car, status: CarStatus.Rented });
        }
      }
    } catch (err) {
      console.error("Error adding rental:", err);
    }
  };

  const updateRental = async (updatedRental: Rental) => {
    try {
      const { error } = await supabase.from('rentals').update(mapRentalToDb(updatedRental)).eq('id', updatedRental.id);
      if (error) throw error;
      setRentals(prev => prev.map(r => r.id === updatedRental.id ? updatedRental : r));
      if (updatedRental.status === 'completed' || updatedRental.status === 'canceled') {
        const car = cars.find(c => c.id === updatedRental.carId);
        if (car) {
          await updateCar({ ...car, status: CarStatus.Available });
        }
      }
    } catch (err) {
      console.error("Error updating rental:", err);
    }
  };

  const backupData = () => JSON.stringify({ cars, expenses, maintenance, rentals, profile });

  const restoreData = (data: string) => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.cars) setCars(parsed.cars);
      if (parsed.expenses) setExpenses(parsed.expenses);
      if (parsed.maintenance) setMaintenance(parsed.maintenance);
      if (parsed.rentals) setRentals(parsed.rentals);
      if (parsed.profile) setProfile(parsed.profile);
      return true;
    } catch (e) {
      return false;
    }
  };

  return (
    <AppContext.Provider value={{
      cars, expenses, maintenance, rentals, user, profile, language,
      setLanguage, setUser, updateProfile, addCar, updateCar, deleteCar,
      addExpense, updateExpense, deleteExpense, addMaintenance, addRental, updateRental,
      backupData, restoreData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
