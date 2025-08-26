import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useTranslation } from 'react-i18next';
import { UploadCloud, File, AlertCircle, CheckCircle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { saveAnalysisResult } from '../lib/supabase';

const FileUpload: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      if (selectedFile.name.endsWith('.xlsx') || selectedFile.name.endsWith('.xls')) {
        setFile(selectedFile);
      } else {
        toast.error('Please upload an Excel file (.xlsx or .xls)');
      }
    }
  }, []);
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    maxFiles: 1
  });
  
  const handleUpload = async () => {
    if (!file) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await axios.post('http://localhost:8000/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Save the analysis results to Supabase
      await saveAnalysisResult(response.data);
      
      toast.success(t('fileUploaded'));
      
      // Navigate to results page with the analysis ID
      navigate(`/results/${response.data.id}`);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(t('fileUploadError'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-6 text-[#1E2F4D]">{t('upload')}</h2>
        
        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-[#00A3B4] bg-blue-50' : 'border-gray-300 hover:border-[#00A3B4]'
          }`}
        >
          <input {...getInputProps()} />
          
          <div className="flex flex-col items-center space-y-4">
            <UploadCloud className="w-16 h-16 text-gray-400" />
            <p className="text-gray-600">
              {t('dropFileHere')}
            </p>
            <p className="text-xs text-gray-500">
              Supported formats: .xlsx, .xls
            </p>
          </div>
        </div>
        
        {file && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg flex items-center justify-between">
            <div className="flex items-center">
              <File className="w-6 h-6 text-[#1E2F4D] mr-3" />
              <div>
                <p className="font-medium text-gray-800">{file.name}</p>
                <p className="text-sm text-gray-500">
                  {Math.round(file.size / 1024)} KB
                </p>
              </div>
            </div>
            
            {file && !uploading && (
              <CheckCircle className="w-6 h-6 text-green-500" />
            )}
            
            {uploading && (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#00A3B4]"></div>
            )}
          </div>
        )}
        
        <div className="mt-6">
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className={`w-full py-3 px-4 rounded-md font-medium text-white transition-colors 
              ${!file || uploading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-[#00A3B4] hover:bg-[#008999]'}`}
          >
            {uploading ? (
              <>
                <span className="animate-pulse">{t('processingFile')}</span>
              </>
            ) : (
              t('uploadFile')
            )}
          </button>
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-medium">Important:</p>
              <p>
                The system will analyze the following columns from your Excel file:
              </p>
              <ul className="list-disc list-inside mt-2 ml-2">
                <li>{t('tyTrong')}</li>
                <li>{t('mooney')}</li>
                <li>{t('rheometerML')}</li>
                <li>{t('rheometerMH')}</li>
                <li>{t('rheometerTc30')}</li>
                <li>{t('rheometerTc60')}</li>
                <li>{t('scorchPhut')}</li>
                <li>{t('doCung')}</li>
                <li>{t('phanTan')}</li>
              </ul>
              <p className="mt-2">
                Results will be displayed and can be downloaded after processing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;