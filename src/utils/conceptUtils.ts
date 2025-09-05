import { ConceptType } from '../types';

export const conceptLabels: Record<ConceptType, string> = {
  'monthly-policy': 'Mensualidad y Póliza',
  'registration-monthly-policy': 'Inscripción - Mensualidad - Póliza',
  'registration-monthly': 'Inscripción y Mensualidad',
  'monthly-policy-alt': 'Mensualidad y Póliza',
  'policy': 'Póliza',
  'monthly': 'Mensualidad',
  'not-specified': 'No Especifica'
};

export const getConceptLabel = (concept: ConceptType): string => {
  return conceptLabels[concept];
};

export const conceptOptions: { value: ConceptType; label: string }[] = [
  { value: 'monthly-policy', label: 'Mensualidad y Póliza' },
  { value: 'registration-monthly-policy', label: 'Inscripción - Mensualidad - Póliza' },
  { value: 'registration-monthly', label: 'Inscripción y Mensualidad' },
  { value: 'monthly-policy-alt', label: 'Mensualidad y Póliza' },
  { value: 'policy', label: 'Póliza' },
  { value: 'monthly', label: 'Mensualidad' },
  { value: 'not-specified', label: 'No Especifica' }
];