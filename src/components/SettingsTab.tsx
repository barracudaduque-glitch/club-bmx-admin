import React, { useState, useEffect } from 'react';
import { 
  Sun, 
  Moon, 
  Globe, 
  Image, 
  Building, 
  DollarSign, 
  Hash,
  Save,
  Upload,
  Download,
  FileUp,
  Database
} from 'lucide-react';
import { ClubSettings } from '../types';
import { storage } from '../utils/storage';
import { exportData, importData, exportToExcel } from '../utils/formatUtils';

interface SettingsTabProps {
  settings: ClubSettings;
  onSettingsChange: (settings: ClubSettings) => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ settings, onSettingsChange }) => {
  const [formData, setFormData] = useState<ClubSettings>(settings);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [signaturePreview, setSignaturePreview] = useState<string | null>(null);
  const [importMessage, setImportMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setFormData(settings);
    setLogoPreview(settings.logo);
    setSignaturePreview(settings.signature);
  }, [settings]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setLogoPreview(result);
        setFormData(prev => ({ ...prev, logo: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setSignaturePreview(result);
        setFormData(prev => ({ ...prev, signature: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onSettingsChange(formData);
    storage.saveSettings(formData);
  };

  const handleExportData = () => {
    exportData();
  };

  const handleExportExcel = () => {
    exportToExcel();
  };

  const handleImportData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const result = await importData(file);
      setImportMessage({
        type: result.success ? 'success' : 'error',
        text: result.message
      });
      
      if (result.success) {
        // Recargar configuración después de importar
        const newSettings = storage.getSettings();
        setFormData(newSettings);
        onSettingsChange(newSettings);
        
        // Recargar la página para actualizar todos los datos
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      }
      
      // Limpiar mensaje después de 5 segundos
      setTimeout(() => {
        setImportMessage(null);
      }, 5000);
    }
    
    // Limpiar el input
    e.target.value = '';
  };

  const currencyOptions = [
    { value: 'COP', label: 'Peso Colombiano (COP)' },
    { value: 'USD', label: 'Dólar Americano (USD)' },
    { value: 'EUR', label: 'Euro (EUR)' },
    { value: 'MXN', label: 'Peso Mexicano (MXN)' },
    { value: 'ARS', label: 'Peso Argentino (ARS)' }
  ];

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Configuración</h1>
          <p className="text-gray-600">Personaliza la aplicación según tus necesidades</p>
        </div>

        <div className="space-y-6">
          {/* Información del Club */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Building size={20} className="mr-2" />
              Información del Club
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del Club
                </label>
                <input
                  type="text"
                  name="clubName"
                  value={formData.clubName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Nombre de tu club"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Image size={16} className="inline mr-2" />
                  Logotipo del Club
                </label>
                <div className="space-y-4">
                  {logoPreview && (
                    <div className="flex items-center space-x-4">
                      <img 
                        src={logoPreview} 
                        alt="Logo preview" 
                        className="w-16 h-16 object-contain rounded-md border border-gray-300"
                      />
                      <button
                        onClick={() => {
                          setLogoPreview(null);
                          setFormData(prev => ({ ...prev, logo: null }));
                        }}
                        className="text-sm text-red-600 hover:text-red-700"
                      >
                        Eliminar logo
                      </button>
                    </div>
                  )}
                  <div className="flex items-center">
                    <label className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer transition-colors">
                      <Upload size={16} className="mr-2" />
                      Subir Logo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="text-xs text-gray-500">
                    Formatos soportados: JPG, PNG, SVG. Tamaño recomendado: 200x200px
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Image size={16} className="inline mr-2" />
                  Firma Digital del Expedidor
                </label>
                <div className="space-y-4">
                  {signaturePreview && (
                    <div className="flex items-center space-x-4">
                      <img 
                        src={signaturePreview} 
                        alt="Firma preview" 
                        className="w-32 h-16 object-contain rounded-md border border-gray-300 bg-white p-2"
                      />
                      <button
                        onClick={() => {
                          setSignaturePreview(null);
                          setFormData(prev => ({ ...prev, signature: null }));
                        }}
                        className="text-sm text-red-600 hover:text-red-700"
                      >
                        Eliminar firma
                      </button>
                    </div>
                  )}
                  <div className="flex items-center">
                    <label className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 cursor-pointer transition-colors">
                      <Upload size={16} className="mr-2" />
                      Subir Firma
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleSignatureUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="text-xs text-gray-500">
                    Sube una imagen de tu firma para incluir en los recibos. Formatos: JPG, PNG. Tamaño recomendado: 300x100px
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Configuración Financiera */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <DollarSign size={20} className="mr-2" />
              Configuración Financiera
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Moneda
                </label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {currencyOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="thousandsSeparator"
                  name="thousandsSeparator"
                  checked={formData.thousandsSeparator}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="thousandsSeparator" className="ml-2 text-sm text-gray-700 flex items-center">
                  <Hash size={16} className="mr-1" />
                  Usar separadores de miles (ej: 50.000 en lugar de 50000)
                </label>
              </div>
            </div>
          </div>

          {/* Configuración de Apariencia */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Configuración de Apariencia
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tema de la Aplicación
                </label>
                <div className="flex space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="theme"
                      value="light"
                      checked={formData.theme === 'light'}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <Sun size={16} className="ml-2 mr-1" />
                    <span className="text-sm text-gray-700">Modo Claro</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="theme"
                      value="dark"
                      checked={formData.theme === 'dark'}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <Moon size={16} className="ml-2 mr-1" />
                    <span className="text-sm text-gray-700">Modo Oscuro</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Globe size={16} className="inline mr-2" />
                  Idioma
                </label>
                <select
                  name="language"
                  value={formData.language}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="es">Español</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </div>

          {/* Gestión de Datos */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Database size={20} className="mr-2" />
              Gestión de Datos
            </h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-md font-medium text-gray-800 mb-3">Exportar Datos</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Descarga tus datos en diferentes formatos para respaldo o análisis.
                </p>
                <div className="space-y-3">
                  <div>
                    <button
                      onClick={handleExportData}
                      className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors mr-3"
                    >
                      <Download size={16} className="mr-2" />
                      Respaldo Completo (JSON)
                    </button>
                    <p className="text-xs text-gray-500 mt-1">
                      Copia de seguridad completa con configuración y metadatos
                    </p>
                  </div>
                  <div>
                    <button
                      onClick={handleExportExcel}
                      className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      <Download size={16} className="mr-2" />
                      Exportar a Excel
                    </button>
                    <p className="text-xs text-gray-500 mt-1">
                      Archivo Excel con estudiantes, estadísticas y configuración
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-md font-medium text-gray-800 mb-3">Importar Datos</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Restaura una copia de seguridad previamente exportada. <strong>⚠️ Advertencia:</strong> Esto reemplazará completamente todos los datos actuales (estudiantes y configuración).
                </p>
                <label className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer transition-colors">
                  <FileUp size={16} className="mr-2" />
                  Restaurar Respaldo
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    className="hidden"
                  />
                </label>
                
                {importMessage && (
                  <div className={`mt-3 p-4 rounded-md ${
                    importMessage.type === 'success' 
                      ? 'bg-green-100 text-green-700 border border-green-200' 
                      : 'bg-red-100 text-red-700 border border-red-200'
                  }`}>
                    <div className="whitespace-pre-line">{importMessage.text}</div>
                  </div>
                )}
                
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm text-yellow-800">
                    <strong>💡 Consejo:</strong> Realiza exportaciones regulares para mantener respaldos actualizados de tu información.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Botón de Guardar */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Save size={20} className="mr-2" />
              Guardar Configuración
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};