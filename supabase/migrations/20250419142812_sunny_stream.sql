/*
  # Deploy Database Tables for Anomaly Detection System

  This migration ensures that the required tables exist in the database.
  Using the same structure as the initial migration but ensuring it can be applied.

  1. Tables
    - `material_data`: Stores all data related to material testing
    - `anomaly_results`: Tracks analysis results of uploaded files
  
  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access their own data
*/

-- Create material_data table to store all the rubber material testing data
CREATE TABLE IF NOT EXISTS material_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  ten_btp text,
  pallet text,
  ty_trong_g_cm3 numeric,
  mooney numeric,
  rheometer_ml numeric,
  rheometer_mh numeric,
  rheometer_tc30_s integer,
  rheometer_tc60_s integer,
  scorch_phut integer,
  do_cung_shore_a integer,
  phan_tan_than_den numeric,
  ket_luan text,
  created_at timestamptz DEFAULT now(),
  file_id uuid,
  is_anomaly boolean DEFAULT false
);

-- Create anomaly_results table to track uploaded files and their analysis
CREATE TABLE IF NOT EXISTS anomaly_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  filename text NOT NULL,
  total_rows integer NOT NULL,
  anomaly_count integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  model_parameters jsonb
);

-- Add foreign key constraints if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'material_data_user_id_fkey'
  ) THEN
    ALTER TABLE material_data 
    ADD CONSTRAINT material_data_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES auth.users(id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'anomaly_results_user_id_fkey'
  ) THEN
    ALTER TABLE anomaly_results 
    ADD CONSTRAINT anomaly_results_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES auth.users(id);
  END IF;
END
$$;

-- Enable Row Level Security on all tables
ALTER TABLE material_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomaly_results ENABLE ROW LEVEL SECURITY;

-- Create policies if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can read own material data'
  ) THEN
    CREATE POLICY "Users can read own material data"
      ON material_data FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can insert own material data'
  ) THEN
    CREATE POLICY "Users can insert own material data"
      ON material_data FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can read own analysis results'
  ) THEN
    CREATE POLICY "Users can read own analysis results"
      ON anomaly_results FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Users can insert own analysis results'
  ) THEN
    CREATE POLICY "Users can insert own analysis results"
      ON anomaly_results FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;
END
$$;