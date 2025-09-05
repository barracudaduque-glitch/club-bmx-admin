export const calculateDueDate = (startDate: string): string => {
  const start = new Date(startDate);
  const due = new Date(start);
  due.setMonth(due.getMonth() + 1);
  return due.toISOString().split('T')[0];
};

export const calculateAvailableDays = (dueDate: string): number => {
  const due = new Date(dueDate);
  const today = new Date();
  const diffTime = due.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const getStudentStatus = (availableDays: number): 'active' | 'expired' | 'pending' => {
  if (availableDays < 0) return 'expired';
  if (availableDays <= 7) return 'pending';
  return 'active';
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};