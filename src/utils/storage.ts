import { Student, ClubSettings } from '../types';

const STORAGE_KEYS = {
  STUDENTS: 'bmx-club-students',
  SETTINGS: 'bmx-club-settings',
  RECEIPTS: 'bmx-club-receipts'
};

export const storage = {
  getStudents: (): Student[] => {
    const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    return data ? JSON.parse(data) : [];
  },

  saveStudents: (students: Student[]) => {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  },

  getSettings: (): ClubSettings => {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : {
      clubName: 'Club BMX',
      currency: 'COP',
      thousandsSeparator: true,
      theme: 'light',
      language: 'es',
      logo: null,
      signature: null
    };
  },

  saveSettings: (settings: ClubSettings) => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }
};