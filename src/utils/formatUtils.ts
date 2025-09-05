import { ClubSettings } from '../types';
import { storage } from './storage';
import { getConceptLabel } from './conceptUtils';
import { formatDate } from './dateUtils';
import * as XLSX from 'xlsx';

export const formatCurrency = (amount: string, settings: ClubSettings): string => {
  const numAmount = parseFloat(amount) || 0;
  const formatted = settings.thousandsSeparator 
    ? numAmount.toLocaleString('es-ES')
    : numAmount.toString();
  
  return `${formatted} ${settings.currency}`;
};

export const generateReceiptHTML = (
  student: any,
  settings: ClubSettings,
  receiptDate: string
): string => {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Recibo de Pago - ${settings.clubName}</title>
  <style>
    body {
      font-family: 'Arial', 'Helvetica', sans-serif;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #ffffff;
      color: #000000;
      line-height: 1.4;
    }
    .receipt {
      background: white;
      padding: 40px;
      border: 2px solid #000000;
      border-radius: 8px;
    }
    .header {
      text-align: center;
      border-bottom: 2px solid #000000;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .logo {
      width: 120px;
      height: 120px;
      object-fit: contain;
      margin-bottom: 15px;
    }
    .club-name {
      font-size: 24px;
      font-weight: bold;
      color: #000000;
      margin-bottom: 10px;
    }
    .receipt-title {
      font-size: 18px;
      color: #000000;
      font-weight: bold;
      margin-bottom: 10px;
    }
    .receipt-number {
      font-size: 12px;
      color: #000000;
      font-weight: normal;
    }
    .info-section {
      margin: 30px 0;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin-bottom: 12px;
    }
    .info-item {
      padding: 10px;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
      background-color: #f9f9f9;
    }
    .info-item.full-width {
      grid-column: 1 / -1;
    }
    .label {
      font-weight: bold;
      color: #000000;
      font-size: 12px;
      margin-bottom: 4px;
    }
    .value {
      font-size: 14px;
      color: #000000;
    }
    .amount {
      font-size: 32px;
      font-weight: bold;
      color: #000000;
      text-align: center;
      margin: 30px 0;
      padding: 20px;
      border: 2px solid #000000;
      border-radius: 8px;
      background: #f0f8ff;
    }
    .amount-label {
      font-size: 16px;
      font-weight: normal;
      margin-bottom: 10px;
      color: #333333;
    }
    .footer {
      text-align: center;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 2px solid #000000;
      color: #333333;
      font-size: 12px;
    }
    .signature-section {
      margin-top: 40px;
      text-align: center;
    }
    .signature-box {
      width: 250px;
      text-align: center;
      margin: 0 auto;
    }
    .signature-line {
      height: 60px;
      margin-bottom: 10px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      border-bottom: 1px solid #000000;
    }
    .signature-image {
      max-width: 200px;
      max-height: 50px;
      object-fit: contain;
    }
    .date-section {
      text-align: right;
      margin-top: 20px;
      font-size: 12px;
      color: #666666;
    }
    .status-badge {
      display: inline-block;
      padding: 8px 16px;
      background-color: #4CAF50;
      color: white;
      font-weight: bold;
      border-radius: 20px;
      font-size: 14px;
      margin-bottom: 20px;
    }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      ${settings.logo ? `<img src="${settings.logo}" alt="Logo ${settings.clubName}" class="logo" />` : ''}
      <div class="club-name">${settings.clubName}</div>
      <div class="receipt-title">Recibo de Pago</div>
      <div class="receipt-number">No. ${Date.now().toString().slice(-6)}</div>
      <div class="status-badge">PAGADO</div>
    </div>
    
    <div class="info-section">
      <div class="info-grid">
        <div class="info-item">
          <div class="label">ESTUDIANTE</div>
          <div class="value">${student.name}</div>
        </div>
        
        <div class="info-item">
          <div class="label">CONCEPTO</div>
          <div class="value">${student.conceptLabel}</div>
        </div>
        
        <div class="info-item">
          <div class="label">FECHA DE PAGO</div>
          <div class="value">${receiptDate}</div>
        </div>
        
        <div class="info-item">
          <div class="label">VENCIMIENTO</div>
          <div class="value">${student.formattedDueDate}</div>
        </div>
        
        <div class="info-item">
          <div class="label">TELÉFONO</div>
          <div class="value">${student.phone || 'No registrado'}</div>
        </div>
        
        <div class="info-item">
          <div class="label">PADRES/RESPONSABLES</div>
          <div class="value">${student.parents || 'No registrado'}</div>
        </div>
      </div>
    </div>
    
    <div class="amount">
      <div class="amount-label">Total a Pagar</div>
      ${formatCurrency(student.amount, settings)}
    </div>
    
    <div class="date-section">
      <p>Fecha de emisión: ${receiptDate}</p>
    </div>
    
    <div class="signature-section">
      <div class="signature-box">
        <div class="signature-line">
          ${settings.signature ? `<img src="${settings.signature}" alt="Firma" class="signature-image" />` : ''}
        </div>
        <p><strong>Firma Autorizada</strong></p>
        <p>${settings.clubName}</p>
      </div>
    </div>
    
    <div class="footer">
      <p>Gracias por confiar en ${settings.clubName}</p>
      <p>Este recibo es válido como comprobante de pago</p>
      <p style="margin-top: 10px;">Recibo generado el ${receiptDate}</p>
    </div>
  </div>
</body>
</html>
  `;
};

export const generateReceiptImage = async (student: any, settings: ClubSettings, receiptDate: string): Promise<Blob> => {
  const receiptData = {
    ...student,
    conceptLabel: getConceptLabel(student.concept),
    formattedDueDate: formatDate(student.dueDate)
  };
  
  const receiptHTML = generateReceiptHTML(receiptData, settings, receiptDate);
  
  // Crear un elemento temporal para renderizar el HTML
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = receiptHTML;
  tempDiv.style.position = 'absolute';
  tempDiv.style.left = '-9999px';
  tempDiv.style.top = '-9999px';
  document.body.appendChild(tempDiv);
  
  try {
    const canvas = await html2canvas(tempDiv.querySelector('.receipt') as HTMLElement, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      allowTaint: true,
      width: 600,
      height: 800
    });
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/png', 0.95);
    });
  } finally {
    document.body.removeChild(tempDiv);
  }
};

export const exportData = () => {
  const students = storage.getStudents();
  const settings = storage.getSettings();
  
  // Crear datos más organizados para la exportación
  const exportData = {
    metadata: {
      clubName: settings.clubName,
      exportDate: new Date().toISOString(),
      totalStudents: students.length,
      version: '1.0',
      description: 'Respaldo completo de datos del club BMX'
    },
    students,
    settings,
    statistics: {
      activeStudents: students.filter(s => s.status === 'active').length,
      expiredStudents: students.filter(s => s.status === 'expired').length,
      pendingStudents: students.filter(s => s.status === 'pending').length,
      totalIncome: students.reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0)
    }
  };
  
  const dataStr = JSON.stringify(exportData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  
  const link = document.createElement('a');
  link.href = URL.createObjectURL(dataBlob);
  link.download = `${settings.clubName.replace(/\s+/g, '-')}-respaldo-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
};

export const importData = (file: File): Promise<{ success: boolean; message: string }> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const result = event.target?.result as string;
        const importedData = JSON.parse(result);
        
        // Validar estructura de datos
        if (!importedData.students || !importedData.settings || !Array.isArray(importedData.students)) {
          resolve({ success: false, message: 'Archivo de respaldo inválido. Asegúrate de usar un archivo exportado por esta aplicación.' });
          return;
        }
        
        // Validar que los estudiantes tengan la estructura correcta
        const validStudents = importedData.students.every((student: any) => 
          student.id && student.name && student.concept && student.amount
        );
        
        if (!validStudents) {
          resolve({ success: false, message: 'Los datos de estudiantes en el archivo no son válidos.' });
          return;
        }
        
        // Guardar datos importados
        storage.saveStudents(importedData.students);
        storage.saveSettings(importedData.settings);
        
        resolve({ 
          success: true, 
          message: `¡Datos importados exitosamente!\n\n• ${importedData.students.length} estudiantes restaurados\n• Configuración del club actualizada\n• ${importedData.metadata?.clubName || 'Club'} - ${new Date(importedData.metadata?.exportDate || '').toLocaleDateString('es-ES') || 'Fecha desconocida'}` 
        });
      } catch (error) {
        resolve({ success: false, message: 'Error al procesar el archivo. Verifica que sea un archivo JSON válido exportado por esta aplicación.' });
      }
    };
    
    reader.onerror = () => {
      resolve({ success: false, message: 'Error al leer el archivo. Intenta nuevamente.' });
    };
    
    reader.readAsText(file);
  });
};

export const exportToExcel = () => {
  const students = storage.getStudents();
  const settings = storage.getSettings();
  
  // Preparar datos para Excel
  const excelData = students.map(student => ({
    'Nombre': student.name,
    'Concepto': getConceptLabel(student.concept),
    'Valor': parseFloat(student.amount) || 0,
    'Moneda': settings.currency,
    'Teléfono': student.phone || '',
    'Email': student.email || '',
    'Padres/Responsables': student.parents || '',
    'Fecha de Inicio': formatDate(student.startDate),
    'Fecha de Vencimiento': formatDate(student.dueDate),
    'Días Disponibles': student.availableDays,
    'Estado': student.status === 'active' ? 'Activo' : 
             student.status === 'pending' ? 'Por vencer' : 'Vencido',
    'Recordatorios': student.reminderEnabled ? 'Habilitado' : 'Deshabilitado',
    'Fecha de Registro': formatDate(student.createdAt)
  }));
  
  // Crear libro de trabajo
  const workbook = XLSX.utils.book_new();
  
  // Hoja principal con datos de estudiantes
  const studentsSheet = XLSX.utils.json_to_sheet(excelData);
  
  // Ajustar ancho de columnas
  const columnWidths = [
    { wch: 25 }, // Nombre
    { wch: 30 }, // Concepto
    { wch: 12 }, // Valor
    { wch: 8 },  // Moneda
    { wch: 15 }, // Teléfono
    { wch: 25 }, // Email
    { wch: 25 }, // Padres
    { wch: 15 }, // Fecha Inicio
    { wch: 18 }, // Fecha Vencimiento
    { wch: 12 }, // Días Disponibles
    { wch: 12 }, // Estado
    { wch: 15 }, // Recordatorios
    { wch: 15 }  // Fecha Registro
  ];
  studentsSheet['!cols'] = columnWidths;
  
  XLSX.utils.book_append_sheet(workbook, studentsSheet, 'Estudiantes');
  
  // Hoja de resumen/estadísticas
  const stats = {
    'Total Estudiantes': students.length,
    'Estudiantes Activos': students.filter(s => s.status === 'active').length,
    'Por Vencer': students.filter(s => s.status === 'pending').length,
    'Vencidos': students.filter(s => s.status === 'expired').length,
    'Ingresos Totales': students.reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0),
    'Ingresos Activos': students.filter(s => s.status === 'active').reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0)
  };
  
  const statsData = Object.entries(stats).map(([key, value]) => ({
    'Métrica': key,
    'Valor': value,
    'Moneda': typeof value === 'number' && key.includes('Ingresos') ? settings.currency : ''
  }));
  
  const statsSheet = XLSX.utils.json_to_sheet(statsData);
  statsSheet['!cols'] = [{ wch: 20 }, { wch: 15 }, { wch: 8 }];
  XLSX.utils.book_append_sheet(workbook, statsSheet, 'Estadísticas');
  
  // Hoja de configuración del club
  const clubData = [
    { 'Configuración': 'Nombre del Club', 'Valor': settings.clubName },
    { 'Configuración': 'Moneda', 'Valor': settings.currency },
    { 'Configuración': 'Separador de Miles', 'Valor': settings.thousandsSeparator ? 'Sí' : 'No' },
    { 'Configuración': 'Tema', 'Valor': settings.theme === 'light' ? 'Claro' : 'Oscuro' },
    { 'Configuración': 'Idioma', 'Valor': settings.language === 'es' ? 'Español' : 'English' },
    { 'Configuración': 'Fecha de Exportación', 'Valor': new Date().toLocaleDateString('es-ES') }
  ];
  
  const clubSheet = XLSX.utils.json_to_sheet(clubData);
  clubSheet['!cols'] = [{ wch: 25 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(workbook, clubSheet, 'Configuración');
  
  // Generar y descargar archivo
  const fileName = `${settings.clubName.replace(/\s+/g, '-')}-estudiantes-${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};