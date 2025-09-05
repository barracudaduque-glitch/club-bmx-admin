import React from 'react';
import { Edit, Receipt, MessageCircle, Mail, Phone, Calendar, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Student } from '../types';
import { formatDate } from '../utils/dateUtils';
import { getConceptLabel } from '../utils/conceptUtils';
import { formatCurrency } from '../utils/formatUtils';

interface StudentCardProps {
  student: Student;
  settings: any;
  onEdit: (student: Student) => void;
  onGenerateReceipt: (student: Student) => void;
  onSendWhatsApp: (student: Student) => void;
  onSendEmail: (student: Student) => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({
  student,
  settings,
  onEdit,
  onGenerateReceipt,
  onSendWhatsApp,
  onSendEmail
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'expired': return 'text-red-600 bg-red-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle size={16} />;
      case 'expired': return <AlertCircle size={16} />;
      case 'pending': return <Clock size={16} />;
      default: return <Clock size={16} />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Activo';
      case 'expired': return 'Vencido';
      case 'pending': return 'Por vencer';
      default: return 'Pendiente';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{student.name}</h3>
        <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
          {getStatusIcon(student.status)}
          <span className="ml-1">{getStatusLabel(student.status)}</span>
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        <div className="flex items-center">
          <span className="font-medium w-20">Concepto:</span>
          <span>{getConceptLabel(student.concept)}</span>
        </div>
        <div className="flex items-center">
          <span className="font-medium w-20">Valor:</span>
          <span className="font-semibold text-green-600">
            {formatCurrency(student.amount, settings)}
          </span>
        </div>
        {student.phone && (
          <div className="flex items-center">
            <Phone size={14} className="mr-2" />
            <span>{student.phone}</span>
          </div>
        )}
        {student.email && (
          <div className="flex items-center">
            <Mail size={14} className="mr-2" />
            <span>{student.email}</span>
          </div>
        )}
        <div className="flex items-center">
          <Calendar size={14} className="mr-2" />
          <span>Vence: {formatDate(student.dueDate)}</span>
        </div>
        <div className="flex items-center">
          <span className="font-medium">Días disponibles: </span>
          <span className={`ml-1 font-semibold ${
            student.availableDays < 0 ? 'text-red-600' : 
            student.availableDays <= 7 ? 'text-yellow-600' : 'text-green-600'
          }`}>
            {student.availableDays}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onEdit(student)}
          className="flex items-center px-3 py-1 text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-md transition-colors"
        >
          <Edit size={12} className="mr-1" />
          Editar
        </button>
        <button
          onClick={() => onGenerateReceipt(student)}
          className="flex items-center px-3 py-1 text-xs bg-green-100 text-green-700 hover:bg-green-200 rounded-md transition-colors"
        >
          <Receipt size={12} className="mr-1" />
          Recibo
        </button>
        {student.phone && (
          <button
            onClick={() => onSendWhatsApp(student)}
            className="flex items-center px-3 py-1 text-xs bg-green-100 text-green-700 hover:bg-green-200 rounded-md transition-colors"
          >
            <MessageCircle size={12} className="mr-1" />
            WhatsApp
          </button>
        )}
        {student.email && (
          <button
            onClick={() => onSendEmail(student)}
            className="flex items-center px-3 py-1 text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-md transition-colors"
          >
            <Mail size={12} className="mr-1" />
            Email
          </button>
        )}
      </div>
    </div>
  );
};