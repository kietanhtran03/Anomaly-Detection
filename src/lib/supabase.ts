import { createClient } from '@supabase/supabase-js';

// These environment variables would be set in production
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'your-supabase-url';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-supabase-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Authentication functions
export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const { data } = await supabase.auth.getUser();
  return data?.user;
};

// Data functions
export const saveAnalysisResult = async (result: any) => {
  // 1. Lấy current user một lần
  const currentUser = await getCurrentUser();
  const userId = currentUser?.id;

  // 2. Insert summary vào bảng anomaly_results
  const { data: analysisData, error: analysisError } = await supabase
    .from('anomaly_results')
    .insert([{
      id: result.id,
      user_id: userId,
      filename: result.filename,
      total_rows: result.total_rows,
      anomaly_count: result.anomaly_count,
      created_at: result.created_at,
      model_parameters: result.product_stats
    }])
    .select()
    .single();
  if (analysisError) throw analysisError;

  // 3. Chuẩn bị mảng materialData với userId đã lấy
  const materialData = result.data.map((item: any) => ({
    id: item.id,
    user_id: userId,
    ten_btp: item.tenBTP,
    ty_trong_g_cm3: item.tyTrong,
    mooney: item.mooney,
    rheometer_ml: item.rheometerML,
    rheometer_mh: item.rheometerMH,
    rheometer_tc30_s: item.rheometerTc30,
    rheometer_tc60_s: item.rheometerTc60,
    scorch_phut: item.scorchPhut,
    do_cung_shore_a: item.doCung,
    phan_tan_than_den: item.phanTan,
    ket_luan: item.ketLuan,
    created_at: item.created_at,
    file_id: analysisData.id,
    is_anomaly: item.ketLuan === 'Bất thường'
  }));

  // 4. Bulk insert vào material_data
  const { error: materialError } = await supabase
    .from('material_data')
    .insert(materialData);
  if (materialError) throw materialError;

  return analysisData;
};
