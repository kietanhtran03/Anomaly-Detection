import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, CheckCircle, FileText, BarChart3 } from 'lucide-react';

interface DashboardStatsProps {
  totalSamples: number;
  anomalyCount: number;
  selectedProduct?: string;
  productStats?: {
    [key: string]: {
      total_samples: number;
      anomaly_count: number;
      anomaly_rate: number;
    };
  };
}

const DashboardStats: React.FC<DashboardStatsProps> = ({ 
  totalSamples, 
  anomalyCount,
  selectedProduct,
  productStats 
}) => {
  const { t } = useTranslation();
  
  // If a product is selected and stats exist, use those numbers instead
  const stats = selectedProduct && productStats && productStats[selectedProduct]
    ? {
        total: productStats[selectedProduct].total_samples,
        anomalies: productStats[selectedProduct].anomaly_count,
        rate: productStats[selectedProduct].anomaly_rate * 100
      }
    : {
        total: totalSamples,
        anomalies: anomalyCount,
        rate: totalSamples > 0 ? (anomalyCount / totalSamples) * 100 : 0
      };

  const normalCount = stats.total - stats.anomalies;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-[#00A3B4] transform hover:scale-105 transition-transform">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">
              {selectedProduct ? `${selectedProduct} ${t('totalSamples')}` : t('totalSamples')}
            </p>
            <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="bg-blue-100 p-3 rounded-full">
            <FileText className="w-6 h-6 text-[#00A3B4]" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500 transform hover:scale-105 transition-transform">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">{t('normalData')}</p>
            <p className="text-2xl font-bold text-gray-800">{normalCount}</p>
          </div>
          <div className="bg-green-100 p-3 rounded-full">
            <CheckCircle className="w-6 h-6 text-green-500" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500 transform hover:scale-105 transition-transform">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">{t('anomalies')}</p>
            <p className="text-2xl font-bold text-gray-800">{stats.anomalies}</p>
          </div>
          <div className="bg-red-100 p-3 rounded-full">
            <AlertTriangle className="w-6 h-6 text-red-500" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500 transform hover:scale-105 transition-transform">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">{t('anomalyRate')}</p>
            <p className="text-2xl font-bold text-gray-800">{stats.rate.toFixed(2)}%</p>
          </div>
          <div className="bg-purple-100 p-3 rounded-full">
            <BarChart3 className="w-6 h-6 text-purple-500" />
          </div>
        </div>
        
        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-green-500 to-red-500"
            style={{ width: `${stats.rate}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;