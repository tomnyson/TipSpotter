
export interface Place {
  id: string;
  name: string;
  address: string;
  location: string; // Google Maps link or coordinates
  note?: string;
  has_tip: boolean;
  created_at: string;
  report_count?: number; // Added for displaying report counts
  reported_by_current_ip?: boolean; // Added to track if current IP reported this
  tip_amount?: number; // New field for tip amount
  category?: string; // New field for category
}

export interface PaginatedPlacesResult {
  places: Place[];
  totalCount: number;
}

export type PlaceInsert = Omit<Place, 'id' | 'created_at' | 'report_count' | 'reported_by_current_ip'>;

