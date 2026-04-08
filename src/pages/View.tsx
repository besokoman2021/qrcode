import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { User, Phone, Mail, FileText, QrCode, AlertCircle, MapPin, Activity, Navigation, Layers, ExternalLink } from 'lucide-react';

interface ScannedData {
  asset: string;
  location: string;
  status: string;
  x: string;
  y: string;
  type: string;
}

export default function View() {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<ScannedData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const encodedData = searchParams.get('d');
    if (encodedData) {
      try {
        const jsonStr = decodeURIComponent(escape(atob(decodeURIComponent(encodedData))));
        const parsedData = JSON.parse(jsonStr);
        setData(parsedData);
      } catch (err) {
        console.error("Failed to parse data", err);
        setError("تعذر قراءة البيانات. قد يكون الرابط تالفاً أو غير صالح.");
      }
    } else {
      setError("لا توجد بيانات لعرضها.");
    }
  }, [searchParams]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans" dir="rtl">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 text-center space-y-4">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h2 className="text-xl font-bold text-gray-900">خطأ</h2>
            <p className="text-gray-600">{error}</p>
            <div className="pt-4">
              <Link to="/" className="text-indigo-600 hover:text-indigo-500 font-medium">
                العودة للصفحة الرئيسية
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 font-sans" dir="rtl">
      <div className="max-w-lg mx-auto space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-indigo-100 mb-4">
            <FileText className="h-8 w-8 text-indigo-600" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">
            بيانات العمود
          </h2>
          <p className="mt-2 text-sm text-gray-500">تفاصيل الأصل والموقع</p>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-xl border border-gray-200">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-100 bg-gray-50/50">
            <h3 className="text-lg leading-6 font-bold text-gray-900">المعلومات الفنية</h3>
          </div>
          <div className="px-4 py-5 sm:p-0">
            <dl className="sm:divide-y sm:divide-gray-100">
              
              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500 flex items-center">
                  <FileText className="h-4 w-4 ml-2 text-gray-400" />
                  Asset list - قائمة
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 font-semibold">
                  {data.asset}
                </dd>
              </div>

              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500 flex items-center">
                  <MapPin className="h-4 w-4 ml-2 text-gray-400" />
                  Location - الموقع
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {data.location}
                </dd>
              </div>

              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500 flex items-center">
                  <Activity className="h-4 w-4 ml-2 text-gray-400" />
                  Status - الحالة
                </dt>
                <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${data.status === 'نشط' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {data.status}
                  </span>
                </dd>
              </div>

              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500 flex items-center">
                  <Layers className="h-4 w-4 ml-2 text-gray-400" />
                  النوع
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {data.type}
                </dd>
              </div>

              {(data.x || data.y) && (
                <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500 flex items-center">
                    <Navigation className="h-4 w-4 ml-2 text-gray-400" />
                    الموقع على الخريطة
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2" dir="ltr">
                    <a 
                      href={`https://www.google.com/maps?q=${data.x},${data.y}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-500 flex items-center justify-end font-bold"
                    >
                      عرض على الخريطة
                      <ExternalLink className="h-4 w-4 mr-1" />
                    </a>
                  </dd>
                </div>
              )}

            </dl>
          </div>
        </div>

        {/* Footer Info */}
        <div className="bg-indigo-600 rounded-xl p-6 text-white shadow-lg space-y-4">
          <div className="flex justify-between items-center border-b border-indigo-500 pb-4">
            <div className="flex items-center">
              <Phone className="h-5 w-5 ml-2" />
              <div>
                <p className="text-xs opacity-80">هاتف الطوارئ</p>
                <p className="text-xl font-bold">940</p>
              </div>
            </div>
            <div className="text-left">
              <p className="text-xs opacity-80">الجهة المسؤولة</p>
              <p className="text-lg font-bold">أمانة محافظة جدة</p>
            </div>
          </div>
          
          <div className="pt-2">
            <a 
              href="https://balady.gov.sa/ar" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center w-full bg-white text-indigo-600 py-3 rounded-lg font-bold hover:bg-indigo-50 transition-colors"
            >
              زيارة منصة بلدي
              <ExternalLink className="h-4 w-4 mr-2" />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
