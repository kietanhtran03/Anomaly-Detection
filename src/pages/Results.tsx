import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Download, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { supabase } from '../lib/supabase';            // ← import Supabase client
import { MaterialData } from '../types';
import DashboardStats from '../components/DashboardStats';
import DataVisualization from '../components/DataVisualization';
import DataTable from '../components/DataTable';

const Results: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [data, setData] = useState<MaterialData[]>([]);
  const [loading, setLoading] = useState(true);
  const [fileName, setFileName] = useState('');
  const [productStats, setProductStats] = useState<any>({});

  useEffect(() => {
    if (!id) return;
    const fetchResults = async () => {
      try {
        // 1) fetch summary row
        const { data: summary, error: sumErr } = await supabase
          .from('anomaly_results')
          .select('*')
          .eq('id', id)
          .single();
        if (sumErr) throw sumErr;
        setProductStats(summary.model_parameters);
        setFileName(summary.filename);
  
        // 2) fetch all material_data cho file_id = id
        const { data: materials, error: matErr } = await supabase
          .from('material_data')
          .select('*')
          .eq('file_id', id);
        if (matErr) throw matErr;
  
        // 3) normalize và set vào state
        const mapped: MaterialData[] = (materials || []).map(item => ({
          id:           item.id,
          tenBTP:       item.ten_btp,
          tyTrong:      Number(item.ty_trong_g_cm3),
          mooney:       Number(item.mooney),
          ketLuan:      item.ket_luan,
          rheometerML:  Number(item.rheometer_ml),
          rheometerMH:  Number(item.rheometer_mh),
          rheometerTc30: Number(item.rheometer_tc30_s),
          rheometerTc60: Number(item.rheometer_tc60_s),
          rheometerTs2: Number(item.rheometer_ts2),
          scorchPhut:   Number(item.scorch_phut),
          doCung:       Number(item.do_cung_shore_a),
          phanTan:      Number(item.phan_tan_than_den),
          time:         item.created_at,
        }));
        setData(mapped);
      } catch (error) {
        console.error('Error fetching results:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [id]);
  

  const anomalyCount = data.filter(item => item.ketLuan === 'Bất thường').length;

  const handleDownload = () => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([excelBuffer]), fileName);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00A3B4]"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center mb-4 sm:mb-0">
          <button 
            onClick={() => navigate(-1)}
            className="mr-4 p-2 rounded-full hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-800">
            {t('analysisResults')}
          </h1>
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center px-4 py-2 bg-[#1E2F4D] text-white rounded-md hover:bg-[#16233A] transition-colors"
        >
          <FileSpreadsheet className="w-5 h-5 mr-2" />
          {t('downloadResults')}
        </button>
      </div>

      {/* Stats & Charts */}
      <DashboardStats 
        totalSamples={data.length}
        anomalyCount={anomalyCount}
        productStats={productStats}
      />
      <DataVisualization data={data} />

      {/* Table */}
      <div className="mb-6">
        <DataTable 
          data={data}
          title={t('detailedResults')}
        />
      </div>
    </div>
  );
};

export default Results;
