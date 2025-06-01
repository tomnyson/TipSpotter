
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import type { PlaceInsert } from './types';
import { headers } from 'next/headers';

const placeSchema = z.object({
  name: z.string().min(3, 'Tên phải dài ít nhất 3 ký tự'),
  address: z.string().min(5, 'Địa chỉ phải dài ít nhất 5 ký tự'),
  location: z.string().min(5, 'Vị trí phải dài ít nhất 5 ký tự (ví dụ: liên kết Google Maps hoặc tọa độ).'),
  note: z.string().optional(),
  has_tip: z.boolean(),
});

export async function addPlaceAction(formData: FormData) {
  const supabase = createClient();

  const rawFormData = {
    name: formData.get('name'),
    address: formData.get('address'),
    location: formData.get('location'),
    note: formData.get('note') || undefined,
    has_tip: formData.get('has_tip') === 'on',
  };

  const validationResult = placeSchema.safeParse(rawFormData);

  if (!validationResult.success) {
    return {
      success: false,
      errors: validationResult.error.flatten().fieldErrors,
      message: 'Xác thực không thành công. Vui lòng kiểm tra lại thông tin bạn nhập.',
    };
  }

  const placeData: PlaceInsert = validationResult.data;

  const { data, error } = await supabase
    .from('places')
    .insert([placeData])
    .select()
    .single();

  if (error) {
    console.error('Supabase error adding place:', error);
    return {
      success: false,
      message: error.message || 'Không thể thêm địa điểm. Vui lòng thử lại.',
      errors: {},
    };
  }

  revalidatePath('/');
  return {
    success: true,
    message: 'Đã thêm địa điểm thành công!',
    data,
    errors: {},
  };
}

export async function reportPlaceAction(placeId: string) {
  const supabase = createClient();
  const headersList = headers();
  const ip_address = headersList.get('x-forwarded-for')?.split(',')[0].trim() || headersList.get('remote-addr') || undefined;

  if (!ip_address) {
    return {
      success: false,
      message: 'Không thể xác định địa chỉ IP của bạn để báo cáo.',
    };
  }

  // Check if this IP has already reported this place
  const { data: existingReport, error: checkError } = await supabase
    .from('place_reports') // Changed from 'reports'
    .select('id')
    .eq('place_id', placeId)
    .eq('ip_address', ip_address)
    .maybeSingle();

  if (checkError) {
    let logMessage = 'Supabase error checking existing report.';
    if (typeof checkError === 'object' && checkError !== null) {
      const errObj = checkError as any;
      if (errObj.message) logMessage += ` Message: ${errObj.message}.`;
      if (errObj.details) logMessage += ` Details: ${errObj.details}.`;
      if (errObj.hint) logMessage += ` Hint: ${errObj.hint}.`;
      if (errObj.code) logMessage += ` Code: ${errObj.code}.`;
    }
    console.error(logMessage, 'Raw error object for debugging:', checkError);
    return {
      success: false,
      message: 'Lỗi khi kiểm tra báo cáo hiện có. Vui lòng thử lại.',
    };
  }

  if (existingReport) {
    return {
      success: false,
      message: 'Bạn đã xác nhận điểm boa này từ IP này rồi.',
    };
  }

  // If no existing report, proceed to insert
  const { data, error } = await supabase
    .from('place_reports') // Changed from 'reports'
    .insert([{ place_id: placeId, ip_address }])
    .select()
    .single();

  if (error) {
    let logMessage = 'Supabase error reporting place.';
    if (typeof error === 'object' && error !== null) {
      const errObj = error as any;
      if (errObj.message) logMessage += ` Message: ${errObj.message}.`;
      if (errObj.details) logMessage += ` Details: ${errObj.details}.`;
      if (errObj.hint) logMessage += ` Hint: ${errObj.hint}.`;
      if (errObj.code) logMessage += ` Code: ${errObj.code}.`;
    }
    console.error(logMessage, 'Raw error object for debugging:', error);
    return {
      success: false,
      message: error.message || 'Không thể báo cáo địa điểm. Vui lòng thử lại.',
    };
  }

  revalidatePath('/');
  return {
    success: true,
    message: 'Đã báo cáo địa điểm thành công!',
    data,
  };
}

export async function getPlaces(searchTerm?: string, currentUserIp?: string) {
  const supabase = createClient();
  
  let query = supabase
    .from('places')
    // The PGRST201 error suggested place_reports!fk_place or place_reports!place_reports_place_id_fkey
    // Let's try place_reports!fk_place as it's shorter. If this fails, the other one can be tried.
    // Make sure the actual foreign key column in 'place_reports' table that refers to 'places.id' is correctly indexed.
    // And ensure the schema is reloaded in Supabase dashboard.
    .select('*, report_count:place_reports!place_reports_place_id_fkey(count)'); // Changed from 'reports!fk_place(count)'


  if (searchTerm) {
    query = query.or(`name.ilike.%${searchTerm}%,address.ilike.%${searchTerm}%`);
  }

  const { data: placesData, error: placesError } = await query;

  if (placesError) {
    let logMessage = 'Error fetching places from Supabase.';
    if (typeof placesError === 'object' && placesError !== null) {
      const errObj = placesError as any;
      if (errObj.message) logMessage += ` Message: ${errObj.message}.`;
      if (errObj.details) logMessage += ` Details: ${errObj.details}.`;
      if (errObj.hint) logMessage += ` Hint: ${errObj.hint}.`;
      if (errObj.code) logMessage += ` Code: ${errObj.code}.`;
    }
    console.error(logMessage, 'Raw error object for debugging:', placesError);
    return [];
  }
  if (!placesData) return [];

  let reportedPlaceIdsByCurrentIp: string[] = [];
  if (currentUserIp && placesData.length > 0) {
    const placeIds = placesData.map(p => p.id);
    const { data: ipReports, error: ipReportsError } = await supabase
      .from('place_reports')  // Changed from 'reports'
      .select('place_id')
      .eq('ip_address', currentUserIp)
      .in('place_id', placeIds);

    if (ipReportsError) {
      console.error('Error fetching IP-specific reports:', ipReportsError.message);
    } else if (ipReports) {
      reportedPlaceIdsByCurrentIp = ipReports.map(r => r.place_id);
    }
  }

  return placesData.map(item => ({
    ...item,
    report_count: (item.report_count as unknown as [{count: number}])?.[0]?.count || 0,
    reported_by_current_ip: reportedPlaceIdsByCurrentIp.includes(item.id),
  }));
}

