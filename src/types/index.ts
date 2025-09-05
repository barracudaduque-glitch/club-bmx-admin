export interface Student {
  id: string;
  name: string;
  concept: ConceptType;
  amount: string;
  phone: string;
  email: string;
  parents: string;
  startDate: string;
  dueDate: string;
  availableDays: number;
  status: 'active' | 'expired' | 'pending';
  reminderEnabled: boolean;
  createdAt: string;
}

export type ConceptType = 
  | 'monthly-policy'
  | 'registration-monthly-policy'
  | 'registration-monthly'
  | 'monthly-policy-alt'
  | 'policy'
  | 'monthly'
  | 'not-specified';

export interface ClubSettings {
  clubName: string;
  currency: string;
  thousandsSeparator: boolean;
  theme: 'light' | 'dark';
  language: 'es' | 'en';
  logo: string | null;
  signature: string | null;
}

export interface Receipt {
  id: string;
  studentId: string;
  studentName: string;
  concept: ConceptType;
  amount: string;
  date: string;
  dueDate: string;
}