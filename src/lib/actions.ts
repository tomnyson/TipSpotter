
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

  const { data, error } = await supabase
    .from('reports')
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
  // No revalidatePath('/places') as it does not exist
  return {
    success: true,
    message: 'Đã báo cáo địa điểm thành công!',
    data,
  };
}

export async function getPlaces(searchTerm?: string, currentUserIp?: string) {
  const supabase = createClient();
  // Using the alternative hint 'place_reports!fk_place(count)' from PGRST201 error.
  let query = supabase
    .from('places')
    .select('*, report_count:place_reports!fk_place(count)');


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
      .from('reports') 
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
