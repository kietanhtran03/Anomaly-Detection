export interface MaterialData {
  id: string;
  tenBTP: string;
  tyTrong: number;
  mooney: number;
  rheometerML: number;
  rheometerMH: number;
  rheometerTc30: number;
  rheometerTc60: number;
  scorchPhut: number;
  doCung: number;
  phanTan: number;
  ketLuan?: string;
  created_at?: string;
}

export interface DatasetType {
  label: string;
  data: number[];
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
}

export interface User {
  id: string;
  email: string;
}

export interface AnomalyResult {
  id: string;
  filename: string;
  totalRows: number;
  anomalyCount: number;
  created_at: string;
  user_id: string;
}