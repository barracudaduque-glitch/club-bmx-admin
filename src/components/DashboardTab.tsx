import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  Calendar,
  PieChart,
  BarChart3
} from 'lucide-react';
import { Student } from '../types';
import { storage } from '../utils/storage';
import { formatCurrency } from '../utils/formatUtils';

interface DashboardTabProps {
  settings: any;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({ settings }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    activeStudents: 0,
    expiredStudents: 0,
    pendingStudents: 0,
    monthlyIncome: 0,
    expectedIncome: 0
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    const savedStudents = storage.getStudents();
    setStudents(savedStudents);

    const totalStudents = savedStudents.length;
    const activeStudents = savedStudents.filter(s => s.status === 'active').length;
    const expiredStudents = savedStudents.filter(s => s.status === 'expired').length;
    const pendingStudents = savedStudents.filter(s => s.status === 'pending').length;

    const monthlyIncome = savedStudents
      .filter(s => s.status === 'active')
      .reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0);

    const expectedIncome = savedStudents
      .reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0);

    setMetrics({
      totalStudents,
      activeStudents,
      expiredStudents,
      pendingStudents,
      monthlyIncome,
      expectedIncome
    });
  };

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
    bgColor: string;
  }> = ({ title, value, icon, color, bgColor }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${bgColor}`}>
          <div className={color}>
            {icon}
          </div>
        </div>
      </div>
    </div>
  );

  const getRecentActivity = () => {
    return students
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  };

  const getUpcomingDues = () => {
    return students
      .filter(s => s.status === 'pending' || s.availableDays <= 7)
      .sort((a, b) => a.availableDays - b.availableDays)
      .slice(0, 5);
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Panel de control y métricas de {settings.clubName}</p>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Estudiantes"
          value={metrics.totalStudents}
          icon={<Users size={24} />}
          color="text-blue-600"
          bgColor="bg-blue-100"
        />
        <StatCard
          title="Estudiantes Activos"
          value={metrics.activeStudents}
          icon={<TrendingUp size={24} />}
          color="text-green-600"
          bgColor="bg-green-100"
        />
        <StatCard
          title="Por Vencer"
          value={metrics.pendingStudents}
          icon={<AlertTriangle size={24} />}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
        />
        <StatCard
          title="Vencidos"
          value={metrics.expiredStudents}
          icon={<Calendar size={24} />}
          color="text-red-600"
          bgColor="bg-red-100"
        />
      </div>

      {/* Métricas financieras */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Ingresos Mensuales</h2>
            <div className="p-2 bg-green-100 rounded-full">
              <DollarSign size={20} className="text-green-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-green-600">
            {formatCurrency(metrics.monthlyIncome.toString(), settings)}
          </p>
          <p className="text-sm text-gray-600 mt-2">Estudiantes activos</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Ingresos Esperados</h2>
            <div className="p-2 bg-blue-100 rounded-full">
              <BarChart3 size={20} className="text-blue-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-blue-600">
            {formatCurrency(metrics.expectedIncome.toString(), settings)}
          </p>
          <p className="text-sm text-gray-600 mt-2">Todos los estudiantes</p>
        </div>
      </div>

      {/* Distribución de estados */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Próximos Vencimientos</h2>
            <AlertTriangle size={20} className="text-yellow-600" />
          </div>
          <div className="space-y-3">
            {getUpcomingDues().map(student => (
              <div key={student.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                <div>
                  <p className="font-medium text-gray-900">{student.name}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(student.dueDate).toLocaleDateString('es-ES')}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  student.availableDays < 0 ? 'bg-red-100 text-red-700' :
                  student.availableDays <= 3 ? 'bg-yellow-100 text-yellow-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {student.availableDays < 0 ? `${Math.abs(student.availableDays)} días vencido` : `${student.availableDays} días`}
                </span>
              </div>
            ))}
            {getUpcomingDues().length === 0 && (
              <p className="text-gray-500 text-center py-4">No hay vencimientos próximos</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Actividad Reciente</h2>
            <PieChart size={20} className="text-blue-600" />
          </div>
          <div className="space-y-3">
            {getRecentActivity().map(student => (
              <div key={student.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                <div>
                  <p className="font-medium text-gray-900">{student.name}</p>
                  <p className="text-sm text-gray-600">
                    Registrado: {new Date(student.createdAt).toLocaleDateString('es-ES')}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  student.status === 'active' ? 'bg-green-100 text-green-700' :
                  student.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {student.status === 'active' ? 'Activo' :
                   student.status === 'pending' ? 'Por vencer' : 'Vencido'}
                </span>
              </div>
            ))}
            {getRecentActivity().length === 0 && (
              <p className="text-gray-500 text-center py-4">No hay actividad reciente</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};