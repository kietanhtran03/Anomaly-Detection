import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut, Scatter } from 'react-chartjs-2';
import { MaterialData } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface DataVisualizationProps {
  data: MaterialData[];
}

const DataVisualization: React.FC<DataVisualizationProps> = ({ data }) => {
  const { t } = useTranslation();
  
  // Count anomalies vs normal data
  const anomalyCount = data.filter(item => 
    item.ketLuan === 'Anomaly' || item.ketLuan === 'Bất thường'
  ).length;
  const normalCount = data.length - anomalyCount;
  
  // Prepare scatter plot data
  const scatterData = {
    datasets: [
      {
        label: t('normalData'),
        data: data
          .filter(item => !(item.ketLuan === 'Anomaly' || item.ketLuan === 'Bất thường'))
          .map(item => ({ 
            x: item.tyTrong, 
            y: item.mooney 
          })),
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(75, 192, 192, 1)',
      },
      {
        label: t('anomalies'),
        data: data
          .filter(item => item.ketLuan === 'Anomaly' || item.ketLuan === 'Bất thường')
          .map(item => ({ 
            x: item.tyTrong, 
            y: item.mooney 
          })),
        backgroundColor: 'rgba(255, 99, 132, 0.6)',
        borderColor: 'rgba(255, 99, 132, 1)',
      }
    ]
  };
  
  // Prepare doughnut chart data
  const doughnutData = {
    labels: [t('normalData'), t('anomalies')],
    datasets: [
      {
        data: [normalCount, anomalyCount],
        backgroundColor: ['rgba(75, 192, 192, 0.6)', 'rgba(255, 99, 132, 0.6)'],
        borderColor: ['rgba(75, 192, 192, 1)', 'rgba(255, 99, 132, 1)'],
        borderWidth: 1,
      },
    ],
  };
  
  // Prepare bar chart data for feature distributions
  const getFeatureDistribution = (feature: keyof MaterialData) => {
    // We'll create 10 bins for each feature
    const values = data.map(item => item[feature] as number);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binSize = (max - min) / 10;
    
    const bins = Array(10).fill(0);
    const binLabels = Array(10).fill(0).map((_, i) => 
      `${(min + i * binSize).toFixed(2)}-${(min + (i + 1) * binSize).toFixed(2)}`
    );
    
    values.forEach(value => {
      const binIndex = Math.min(Math.floor((value - min) / binSize), 9);
      bins[binIndex]++;
    });
    
    return {
      labels: binLabels,
      datasets: [
        {
          label: String(feature),
          data: bins,
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1,
        },
      ],
    };
  };
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">
          {t('tyTrong')} vs {t('mooney')}
        </h3>
        <Scatter
          data={scatterData}
          options={{
            responsive: true,
            plugins: {
              tooltip: {
                callbacks: {
                  label: function(context) {
                    const label = context.dataset.label || '';
                    return `${label}: (${context.parsed.x.toFixed(3)}, ${context.parsed.y.toFixed(2)})`;
                  }
                }
              }
            },
            scales: {
              x: {
                title: {
                  display: true,
                  text: t('tyTrong')
                }
              },
              y: {
                title: {
                  display: true,
                  text: t('mooney')
                }
              }
            }
          }}
        />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">
          {t('anomalyDistribution')}
        </h3>
        <div className="h-64">
          <Doughnut
            data={doughnutData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'bottom',
                }
              }
            }}
          />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">
          {t('tyTrong')} {t('distribution')}
        </h3>
        <Bar
          data={getFeatureDistribution('tyTrong')}
          options={{
            responsive: true,
            plugins: {
              legend: {
                display: false,
              }
            },
            scales: {
              y: {
                title: {
                  display: true,
                  text: t('frequency')
                }
              }
            }
          }}
        />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">
          {t('mooney')} {t('distribution')}
        </h3>
        <Bar
          data={getFeatureDistribution('mooney')}
          options={{
            responsive: true,
            plugins: {
              legend: {
                display: false,
              }
            },
            scales: {
              y: {
                title: {
                  display: true,
                  text: t('frequency')
                }
              }
            }
          }}
        />
      </div>
    </div>
  );
};

export default DataVisualization;