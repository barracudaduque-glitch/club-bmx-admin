import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download } from 'lucide-react';
import { exportToExcel } from '../utils/formatUtils';
import { Student } from '../types';
import { StudentForm } from './StudentForm';
import { StudentCard } from './StudentCard';
import { storage } from '../utils/storage';
import { calculateAvailableDays, getStudentStatus } from '../utils/dateUtils';
import { formatDate } from '../utils/dateUtils';
import { getConceptLabel } from '../utils/conceptUtils';
import { generateReceiptHTML, generateReceiptImage } from '../utils/formatUtils';

interface StudentsTabProps {
  settings: any;
}

export const StudentsTab: React.FC<StudentsTabProps> = ({ settings }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = () => {
    const savedStudents = storage.getStudents();
    const updatedStudents = savedStudents.map(student => {
      const availableDays = calculateAvailableDays(student.dueDate);
      const status = getStudentStatus(availableDays);
      return { ...student, availableDays, status };
    });
    setStudents(updatedStudents);
    storage.saveStudents(updatedStudents);
  };

  const handleSaveStudent = (studentData: Omit<Student, 'id'>) => {
    const availableDays = calculateAvailableDays(studentData.dueDate);
    const status = getStudentStatus(availableDays);

    if (editingStudent) {
      const updatedStudent = {
        ...studentData,
        id: editingStudent.id,
        availableDays,
        status
      };
      const updatedStudents = students.map(s => 
        s.id === editingStudent.id ? updatedStudent : s
      );
      setStudents(updatedStudents);
      storage.saveStudents(updatedStudents);
    } else {
      const newStudent: Student = {
        ...studentData,
        id: Date.now().toString(),
        availableDays,
        status
      };
      const updatedStudents = [...students, newStudent];
      setStudents(updatedStudents);
      storage.saveStudents(updatedStudents);
    }

    setShowForm(false);
    setEditingStudent(null);
  };

  const handleEditStudent = (student: Student) => {
    setEditingStudent(student);
    setShowForm(true);
  };

  const handleGenerateReceipt = (student: Student) => {
    const receiptData = {
      ...student,
      conceptLabel: getConceptLabel(student.concept),
      formattedDueDate: formatDate(student.dueDate)
    };
    
    const receiptHTML = generateReceiptHTML(receiptData, settings, formatDate(new Date().toISOString()));
    
    const blob = new Blob([receiptHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `recibo-${student.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSendWhatsApp = (student: Student) => {
    const message = encodeURIComponent(
      `Hola ${student.name}, te recordamos que tu mensualidad vence el ${formatDate(student.dueDate)}. El valor es ${student.amount} ${settings.currency}. ¡Gracias por ser parte de ${settings.clubName}!`
    );
    window.open(`https://wa.me/${student.phone.replace(/\D/g, '')}?text=${message}`, '_blank');
  };

  const handleSendEmail = (student: Student) => {
    const subject = encodeURIComponent(`Recordatorio de pago - ${settings.clubName}`);
    const body = encodeURIComponent(
      `Estimado ${student.name},\n\nTe recordamos que tu mensualidad vence el ${formatDate(student.dueDate)}.\nConcepto: ${getConceptLabel(student.concept)}\nValor: ${student.amount} ${settings.currency}\n\n¡Gracias por ser parte de ${settings.clubName}!`
    );
    window.open(`mailto:${student.email}?subject=${subject}&body=${body}`, '_blank');
  };

  const handleExportExcel = () => {
    exportToExcel();
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.phone.includes(searchTerm) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || student.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestión de Estudiantes</h1>
        <div className="flex space-x-3">
          <button
            onClick={handleExportExcel}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <Download size={20} className="mr-2" />
            Excel
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Nuevo Estudiante
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar estudiantes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter size={20} className="text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="pending">Por vencer</option>
            <option value="expired">Vencidos</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStudents.map(student => (
          <StudentCard
            key={student.id}
            student={student}
            settings={settings}
            onEdit={handleEditStudent}
            onGenerateReceipt={handleGenerateReceipt}
            onSendWhatsApp={handleSendWhatsApp}
            onSendEmail={handleSendEmail}
          />
        ))}
      </div>

      {filteredStudents.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-2">
            {searchTerm || statusFilter !== 'all' ? 'No se encontraron estudiantes' : 'No hay estudiantes registrados'}
          </div>
          <div className="text-gray-400">
            {searchTerm || statusFilter !== 'all' ? 'Intenta cambiar los filtros de búsqueda' : 'Comienza agregando tu primer estudiante'}
          </div>
        </div>
      )}

      {showForm && (
        <StudentForm
          student={editingStudent}
          onSave={handleSaveStudent}
          onCancel={() => {
            setShowForm(false);
            setEditingStudent(null);
          }}
        />
      )}
    </div>
  );
};