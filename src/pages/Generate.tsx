import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Info, Download, ExternalLink } from 'lucide-react';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import QRCode from 'qrcode';

export default function Generate() {
  const [formData, setFormData] = useState({
    asset: '',
    location: '',
    status: '',
    x: '',
    y: '',
    type: ''
  });
  const [baseUrl, setBaseUrl] = useState(window.location.origin);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStatus, setProcessStatus] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getQrContent = (data: typeof formData) => {
    const jsonStr = JSON.stringify(data);
    const encodedData = encodeURIComponent(btoa(unescape(encodeURIComponent(jsonStr))));
    return `${baseUrl}/view?d=${encodedData}`;
  };

  const handleDownloadQR = async () => {
    if (!formData.asset) return;
    try {
      const content = getQrContent(formData);
      const qrDataUrl = await QRCode.toDataURL(content, { 
        width: 800, 
        margin: 2,
        errorCorrectionLevel: 'M'
      });
      saveAs(qrDataUrl, `QR_${formData.asset}.png`);
    } catch (err) {
      console.error("Failed to download QR", err);
    }
  };

  const downloadTemplate = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('بيانات الأعمدة');
      
      worksheet.columns = [
        { header: 'Asset list - قائمة', key: 'asset', width: 25 },
        { header: 'Location - الموقع', key: 'location', width: 25 },
        { header: 'Status - الحالة', key: 'status', width: 15 },
        { header: 'احداثيات X', key: 'x', width: 15 },
        { header: 'احداثيات Y', key: 'y', width: 15 },
        { header: 'النوع', key: 'type', width: 15 }
      ];
      
      worksheet.getRow(1).font = { bold: true };
      worksheet.addRow({ asset: 'PL148602', location: 'شارع التحلية', status: 'نشط', x: '21.5424', y: '39.1728', type: 'عمود إنارة' });
      
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), 'QR_Bulk_Template.xlsx');
    } catch (error) {
      console.error("Failed to download template", error);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setProcessStatus('جاري قراءة الملف...');

    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(await file.arrayBuffer());
      const worksheet = workbook.worksheets[0];

      // إضافة عمود لرمز QR في النهاية (العمود السابع)
      worksheet.getColumn(7).width = 25;
      const headerRow = worksheet.getRow(1);
      headerRow.getCell(7).value = 'رمز QR';
      headerRow.font = { bold: true };

      setProcessStatus('جاري إنشاء رموز QR...');

      for (let i = 2; i <= worksheet.rowCount; i++) {
        const row = worksheet.getRow(i);
        const rowData = {
          asset: row.getCell(1).value?.toString() || '',
          location: row.getCell(2).value?.toString() || '',
          status: row.getCell(3).value?.toString() || '',
          x: row.getCell(4).value?.toString() || '',
          y: row.getCell(5).value?.toString() || '',
          type: row.getCell(6).value?.toString() || ''
        };
        
        if (rowData.asset) {
          const content = getQrContent(rowData);
          const qrDataUrl = await QRCode.toDataURL(content, { 
            width: 150, 
            margin: 1,
            errorCorrectionLevel: 'M'
          });
          
          const imageId = workbook.addImage({
            base64: qrDataUrl,
            extension: 'png',
          });

          row.height = 115; 
          worksheet.addImage(imageId, {
            tl: { col: 6, row: i - 1 },
            ext: { width: 140, height: 140 }
          });
        }
      }

      setProcessStatus('جاري حفظ الملف...');
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `QR_Bulk_Export_${new Date().getTime()}.xlsx`);
      
      setProcessStatus('تم الانتهاء بنجاح!');
      setTimeout(() => setProcessStatus(''), 3000);
    } catch (error) {
      console.error("Error processing excel:", error);
      setProcessStatus('حدث خطأ أثناء معالجة الملف. تأكد من مطابقة الملف للنموذج.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 font-sans" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center">
          <QrCode className="mx-auto h-12 w-12 text-indigo-600" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            نظام توليد رموز QR للأعمدة
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            قم بإنشاء رمز QR لعمود واحد أو معالجة ملف إكسيل كامل دفعة واحدة.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* قسم الإنشاء الفردي */}
          <div className="bg-white py-8 px-6 shadow sm:rounded-lg space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <QrCode className="ml-2 h-5 w-5 text-indigo-500" />
                إنشاء رمز مفرد
              </h3>
            </div>
            
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-md border border-blue-100 mb-4">
                <label className="block text-sm font-medium text-blue-900 text-right mb-1">رابط الاستضافة (Base URL)</label>
                <p className="text-xs text-blue-700 text-right mb-2">ضع هنا رابط موقعك بعد رفعه على Vercel أو GitHub Pages لكي يعمل الباركود عند الجميع.</p>
                <input
                  type="text"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  className="block w-full px-3 py-2 border border-blue-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-left"
                  dir="ltr"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 text-right">Asset list - قائمة</label>
                  <input
                    type="text"
                    value={formData.asset}
                    onChange={(e) => setFormData({...formData, asset: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-right"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 text-right">Location - الموقع</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-right"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 text-right">Status - الحالة</label>
                  <input
                    type="text"
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-right"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 text-right">النوع</label>
                  <input
                    type="text"
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-right"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 text-right">احداثيات X</label>
                  <input
                    type="text"
                    value={formData.x}
                    onChange={(e) => setFormData({...formData, x: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-right"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 text-right">احداثيات Y</label>
                  <input
                    type="text"
                    value={formData.y}
                    onChange={(e) => setFormData({...formData, y: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-right"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center bg-gray-50 p-6 rounded-lg border border-gray-200 min-h-[300px]">
              {formData.asset ? (
                <div className="space-y-4 flex flex-col items-center w-full">
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <QRCodeSVG value={getQrContent(formData)} size={200} level="M" includeMargin={true} />
                  </div>
                  
                  <button
                    onClick={handleDownloadQR}
                    className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <Download className="ml-2 -mr-1 h-5 w-5" aria-hidden="true" />
                    تحميل صورة QR
                  </button>

                  <div className="text-right text-sm text-gray-600 bg-white p-4 rounded-md border border-gray-200 w-full leading-relaxed space-y-1">
                    <p><strong>Asset list:</strong> {formData.asset}</p>
                    <p><strong>Location:</strong> {formData.location}</p>
                    <p><strong>Status:</strong> {formData.status}</p>
                    {formData.x && formData.y && (
                      <p><strong>الإحداثيات:</strong> {formData.x}, {formData.y}</p>
                    )}
                    <p><strong>النوع:</strong> {formData.type}</p>
                    {formData.x && formData.y && (
                      <p className="text-indigo-600 text-xs mt-1">
                        <a href={`https://www.google.com/maps?q=${formData.x},${formData.y}`} target="_blank" rel="noopener noreferrer" className="flex items-center">
                          فتح في خرائط جوجل
                          <ExternalLink className="h-3 w-3 mr-1" />
                        </a>
                      </p>
                    )}
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="font-bold text-indigo-600">أمانة محافظة جدة</p>
                      <p className="text-xs text-gray-500 mt-1">منصة بلدي: https://balady.gov.sa/ar</p>
                      <p className="text-xs text-gray-500">رقم الطوارئ: 940</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-400 space-y-4">
                  <QrCode className="mx-auto h-16 w-16 opacity-20" />
                  <p>أدخل البيانات لتوليد الرمز</p>
                </div>
              )}
            </div>
          </div>

          {/* قسم معالجة الإكسيل */}
          <div className="bg-white py-8 px-6 shadow sm:rounded-lg space-y-6">
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <FileSpreadsheet className="ml-2 h-5 w-5 text-green-500" />
                معالجة ملف إكسيل (Bulk)
              </h3>
            </div>

            <div className="bg-blue-50 border-r-4 border-blue-400 p-4 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Info className="h-5 w-5 text-blue-400" aria-hidden="true" />
                </div>
                <div className="mr-3">
                  <p className="text-sm text-blue-700">
                    قم برفع ملف إكسيل (.xlsx) يحتوي على البيانات في الأعمدة الستة الأولى (A إلى F). سيقوم النظام بإنشاء رموز QR ووضعها في <strong>العمود السابع (G)</strong> وتحميل الملف الجديد تلقائياً.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:bg-gray-50 transition-colors relative w-full">
                <div className="space-y-1 text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="flex text-sm text-gray-600 justify-center">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                    >
                      <span>اختر ملف إكسيل</span>
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        accept=".xlsx, .xls"
                        className="sr-only"
                        onChange={handleFileUpload}
                        ref={fileInputRef}
                        disabled={isProcessing}
                      />
                    </label>
                  </div>
                  <p className="text-xs text-gray-500">XLSX حتى 10MB</p>
                </div>
              </div>

              <button
                onClick={downloadTemplate}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <Download className="ml-2 -mr-1 h-5 w-5 text-gray-400" aria-hidden="true" />
                تحميل نموذج إكسيل (.xlsx)
              </button>
            </div>

            {isProcessing && (
              <div className="flex items-center justify-center space-x-3 space-x-reverse text-indigo-600">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
                <span className="text-sm font-medium">{processStatus}</span>
              </div>
            )}

            {!isProcessing && processStatus && (
              <div className={`flex items-center justify-center space-x-2 space-x-reverse text-sm font-medium ${processStatus.includes('خطأ') ? 'text-red-600' : 'text-green-600'}`}>
                {processStatus.includes('خطأ') ? <AlertCircle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
                <span>{processStatus}</span>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}
