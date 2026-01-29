
import React from 'react';
import { Car, CarStatus, MaintenanceType } from './types';

export const INITIAL_CARS: Car[] = [
  {
    id: '1',
    brand: 'Volkswagen',
    model: 'Golf 8',
    year: 2023,
    color: 'Gris Nardo',
    registration: '12345-123-16',
    mileage: 15000,
    purchasePrice: 4500000,
    status: CarStatus.Available
  },
  {
    id: '2',
    brand: 'Dacia',
    model: 'Sandero Stepway',
    year: 2022,
    color: 'Bleu',
    registration: '67890-122-16',
    mileage: 45000,
    purchasePrice: 2800000,
    status: CarStatus.Rented
  }
];

export const ICONS = {
  dashboard: <i className="fa-solid fa-chart-line"></i>,
  cars: <i className="fa-solid fa-car"></i>,
  expenses: <i className="fa-solid fa-money-bill-wave"></i>,
  maintenance: <i className="fa-solid fa-screwdriver-wrench"></i>,
  rentals: <i className="fa-solid fa-key"></i>,
  reports: <i className="fa-solid fa-file-invoice-dollar"></i>,
  settings: <i className="fa-solid fa-gears"></i>,
  search: <i className="fa-solid fa-magnifying-glass"></i>,
  plus: <i className="fa-solid fa-plus"></i>,
  edit: <i className="fa-solid fa-pen"></i>,
  delete: <i className="fa-solid fa-trash"></i>,
  alert: <i className="fa-solid fa-triangle-exclamation"></i>,
  check: <i className="fa-solid fa-circle-check"></i>,
  moon: <i className="fa-solid fa-moon"></i>,
  sun: <i className="fa-solid fa-sun"></i>,
  language: <i className="fa-solid fa-language"></i>,
  chevronLeft: <i className="fa-solid fa-chevron-left"></i>,
  chevronRight: <i className="fa-solid fa-chevron-right"></i>,
};

export const MAINTENANCE_LABELS: Record<MaintenanceType, string> = {
  [MaintenanceType.OilChange]: 'vidange',
  [MaintenanceType.TechnicalControl]: 'technicalControl',
  [MaintenanceType.Scanner]: 'scanner',
  [MaintenanceType.Assurance]: 'assurance',
};
