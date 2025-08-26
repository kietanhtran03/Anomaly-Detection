import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AlertTriangle, Calendar, FilePlus, FileText, Eye } from 'lucide-react';
import { AnomalyResult } from '../types';
import { supabase } from '../lib/supabase';

const HistoryList: React.FC = () => {
  const { t } = useTranslation();
  const [history, setHistory] = useState<AnomalyResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data, error } = await supabase
          .from('anomaly_results')
          .select('*')
          .order('created_at', { ascending: false });
          
        if (error) {
          if (error.message.includes('relation "public.anomaly_results" does not exist')) {
            setError('The database tables have not been created yet. Please ensure the Supabase migrations have been applied.');
          } else {
            setError(error.message);
          }
          throw error;
        }
        
        setHistory(data || []);
      } catch (error) {
        console.error('Error fetching history:', error);
        // Error is handled above for specific cases
      } finally {
        setLoading(false);
      }
    };
    
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00A3B4]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="flex justify-center mb-4">
          <AlertTriangle className="h-16 w-16 text-red-500" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Database Error</h3>
        <p className="text-gray-500 mb-6">{error}</p>
        <p className="text-sm text-gray-500 mb-6">Please contact your administrator to apply the database migrations.</p>
        <Link
          to="/upload"
          className="px-4 py-2 bg-[#00A3B4] text-white rounded-md inline-flex items-center hover:bg-[#008999] transition-colors"
        >
          <FileText className="h-4 w-4 mr-2" />
          {t('goToUpload')}
        </Link>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="flex justify-center mb-4">
          <FilePlus className="h-16 w-16 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">{t('noHistoryFound')}</h3>
        <p className="text-gray-500 mb-6">{t('uploadFileToBegin')}</p>
        <Link
          to="/upload"
          className="px-4 py-2 bg-[#00A3B4] text-white rounded-md inline-flex items-center hover:bg-[#008999] transition-colors"
        >
          <FileText className="h-4 w-4 mr-2" />
          {t('uploadFile')}
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <h3 className="p-4 border-b border-gray-200 text-lg font-semibold text-gray-800">
        {t('analysisHistory')}
      </h3>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('fileName')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('uploadDate')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('totalRows')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('anomalyCount')}
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {history.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <FileText className="h-5 w-5 text-gray-400 mr-3" />
                    <div className="text-sm font-medium text-gray-900">
                      {item.filename}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                    <div className="text-sm text-gray-500">
                      {new Date(item.created_at).toLocaleString()}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {item.totalRows}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <AlertTriangle className={`h-5 w-5 mr-2 ${
                      item.anomalyCount > 0 ? 'text-red-500' : 'text-green-500'
                    }`} />
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      item.anomalyCount > 0 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {item.anomalyCount}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <Link 
                    to={`/results/${item.id}`}
                    className="text-[#00A3B4] hover:text-[#008999] flex items-center"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    {t('viewDetails')}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoryList;