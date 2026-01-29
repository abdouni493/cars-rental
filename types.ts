
export type Language = 'fr' | 'ar';

export enum CarStatus {
  Available = 'available',
  Rented = 'rented',
  Maintenance = 'maintenance'
}

export enum MaintenanceType {
  OilChange = 'oil_change',
  TechnicalControl = 'technical_control',
  Scanner = 'scanner',
  Assurance = 'assurance'
}

export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  registration: string;
  mileage: number;
  purchasePrice: number;
  status: CarStatus;
}

export interface Expense {
  id: string;
  carId: string;
  name: string;
  cost: number;
  date: string;
}

export interface MaintenanceRecord {
  id: string;
  carId: string;
  type: MaintenanceType;
  startDate: string;
  endDate?: string;
  cost: number;
  nextCheckDate?: string;
}

export interface Rental {
  id: string;
  carId: string;
  clientName: string;
  clientPhone: string;
  licenseNumber: string;
  licenseIssueDate: string;
  licensePlace: string;
  startDate: string;
  endDate: string;
  cost: number;
  status: 'active' | 'completed' | 'canceled';
}

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
}
