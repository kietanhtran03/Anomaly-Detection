import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '../lib/supabase';       // ← import client
import { MaterialData } from '../types';
import DashboardStats from '../components/DashboardStats';
import DataVisualization from '../components/DataVisualization';
import DataTable from '../components/DataTable';

const VALID_PRODUCTS = ['Q112', 'Q126', 'Q430', 'Q870'];


const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const [data, setData] = useState<MaterialData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [productStats, setProductStats] = useState<Record<string, {
    total_samples: number;
    anomaly_count: number;
    anomaly_rate: number;
  }>>({});

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      console.log('Fetching for product:', selectedProduct || 'ALL');
      try {
        // 1. Khởi tạo query
        let query = supabase
          .from('material_data')
          .select('*');
          

        // 2. Nếu có chọn sản phẩm (Q112/Q126/...): thêm filter
        if (selectedProduct) {
          query = query.eq('ten_btp', selectedProduct);
        }

        // 3. Thực thi
        const { data: materials, error } = await query;
        if (error) throw error;

        const allData = (materials || []).map((item) => ({
          id: item.id,
          tenBTP: item.ten_btp,
          ketLuan: item.ket_luan,
          tyTrong: item.ty_trong_g_cm3,
          mooney: item.mooney,
          rheometerML: item.rheometer_ml,
          rheometerMH: item.rheometer_mh,
          rheometerTc30: item.rheometer_tc30,
          rheometerTc60: item.rheometer_tc60, // cần thêm
          rheometerTs2: item.rheometer_ts2,
          scorchPhut: item.scorch_phut,       // cần thêm
          doCung: item.do_cung,               // cần thêm
          phanTan: item.phan_tan,             // cần thêm
          time: item.time,
        }));
        setData(allData);
        
        const uniques = Array.from(new Set(allData.map(d => d.tenBTP)));
        console.log('Unique tenBTP:', uniques);
        console.log('Mapped tyTrong values:', allData.map(d => d.tyTrong));
        console.log('One sample record:', materials && materials[0]);
        console.log('Keys of sample:', materials && Object.keys(materials[0] || {}));

        const { count, error: countError } = await supabase
        .from('material_data')
        .select('*', { count: 'exact', head: true })
        .eq('ten_btp', 'Q126');

        if (countError) {
        console.error('Error counting Q126:', countError);
        } else {
        console.log('Total Q126 on Supabase:', count);
        }


        // Tính stats theo sản phẩm
        const stats: typeof productStats = {};
        VALID_PRODUCTS.forEach(prod => {
          const rows = allData.filter(r => r.tenBTP === prod);
          const total = rows.length;
          const anomalies = rows.filter(r => r.ketLuan === 'Bất thường').length;
          stats[prod] = {
            total_samples: total,
            anomaly_count: anomalies,
            anomaly_rate: total > 0 ? anomalies / total : 0,
          };
        });
        setProductStats(stats);
    
      } catch (err) {
        console.error('Error fetching material_data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedProduct]);

  // Lọc theo sản phẩm nếu có
  const filteredData = selectedProduct
    ? data.filter(d => d.tenBTP === selectedProduct)
    : data;
  const anomalyCount = filteredData.filter(d => d.ketLuan === 'Bất thường').length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00A3B4]"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header & filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-4 sm:mb-0">
          {t('dashboard')}
        </h1>
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">
            {t('selectProduct')}:
          </label>
          <select
            value={selectedProduct}
            onChange={e => setSelectedProduct(e.target.value)}
            className="form-select rounded-md border-gray-300 shadow-sm focus:border-[#00A3B4] focus:ring focus:ring-[#00A3B4] focus:ring-opacity-50"
          >
            <option value="">{t('allProducts')}</option>
            {VALID_PRODUCTS.map(prod => (
              <option key={prod} value={prod}>{prod}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats cards */}
      <DashboardStats
        totalSamples={filteredData.length}
        anomalyCount={anomalyCount}
        selectedProduct={selectedProduct}
        productStats={productStats}
      />
      
      {/* Chart */}
      
      <DataVisualization data={filteredData} />
       

      {/* Table */}
      <div className="mb-6">
        <DataTable
          data={filteredData}
          title={
            selectedProduct
              ? `${selectedProduct} ${t('analysisResults')}`
              : t('recentAnalysisResults')
          }
        />
      </div>
    
    </div>
  );
};

export default Dashboard;
