
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server'; // Using server client for actions
import type { PlaceInsert } from './types';
import { headers } from 'next/headers';

const placeSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  location: z.string().min(5, 'Location must be at least 5 characters (e.g. Maps link or coordinates)'),
  note: z.string().optional(),
  has_tip: z.boolean(),
});

export async function addPlaceAction(formData: FormData) {
  const supabase = createClient();
  
  const rawFormData = {
    name: formData.get('name'),
    address: formData.get('address'),
    location: formData.get('location'),
    note: formData.get('note') || undefined, // Ensure optional fields are handled
    has_tip: formData.get('has_tip') === 'on',
  };

  const validationResult = placeSchema.safeParse(rawFormData);

  if (!validationResult.success) {
    return {
      success: false,
      errors: validationResult.error.flatten().fieldErrors,
      message: 'Validation failed. Please check your input.',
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
      message: error.message || 'Failed to add place. Please try again.',
      errors: {},
    };
  }

  revalidatePath('/');
  revalidatePath('/add-place'); 
  return {
    success: true,
    message: 'Place added successfully!',
    data,
    errors: {},
  };
}

export async function reportPlaceAction(placeId: string) {
  const supabase = createClient();
  const headersList = headers();
  // Attempt to get IP address, acknowledging limitations
  const ip_address = headersList.get('x-forwarded-for')?.split(',')[0].trim() || headersList.get('remote-addr') || undefined;


  const { data, error } = await supabase
    .from('reports')
    .insert([{ place_id: placeId, ip_address }])
    .select()
    .single();

  if (error) {
    console.error('Supabase error reporting place:', error);
    return {
      success: false,
      message: error.message || 'Failed to report place. Please try again.',
    };
  }

  revalidatePath('/'); // Revalidate homepage to show updated report counts
  revalidatePath(`/places/${placeId}`); // If a detail page exists

  return {
    success: true,
    message: 'Place reported successfully!',
    data,
  };
}

export async function getPlaces(searchTerm?: string) {
  const supabase = createClient();
  let query = supabase
    .from('places')
    .select('*, report_count:reports(count)')
    .order('created_at', { ascending: false });

  if (searchTerm) {
    query = query.or(`name.ilike.%${searchTerm}%,address.ilike.%${searchTerm}%`);
  }
  
  const { data, error } = await query;

  if (error) {
    let logMessage = 'Error fetching places from Supabase.';
    // Attempt to extract known properties from PostgrestError
    if (typeof error === 'object' && error !== null) {
      const errObj = error as any; // Use 'any' for simpler property access
      if (errObj.message) {
        logMessage += ` Message: ${errObj.message}.`;
      }
      if (errObj.details) {
        logMessage += ` Details: ${errObj.details}.`;
      }
      if (errObj.hint) {
        logMessage += ` Hint: ${errObj.hint}.`;
      }
      if (errObj.code) {
        logMessage += ` Code: ${errObj.code}.`;
      }
    }
    console.error(logMessage, 'Raw error object for debugging:', error);
    return [];
  }
  
  // Supabase returns count as an array [{count: N}], so we need to flatten it.
  return data.map(place => ({
    ...place,
    report_count: Array.isArray(place.report_count) ? place.report_count[0]?.count || 0 : 0,
  }));
}
