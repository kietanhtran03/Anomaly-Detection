import React from 'react';
import { useTranslation } from 'react-i18next';
import HistoryList from '../components/HistoryList';

const History: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        {t('history')}
      </h1>
      
      <HistoryList />
    </div>
  );
};

export default History;