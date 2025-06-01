
'use client'; // Make this a client component to handle state for report count

import type { Place } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DollarSign, MapPin, FileText, Users, Coins, ListFilter, Map as MapIcon } from 'lucide-react';
import { ReportButton } from './ReportButton';
import { useState } from 'react';
import Link from 'next/link';

interface PlaceCardProps {
  place: Place;
}

// Helper function to capitalize category names for display
const capitalizeCategory = (category?: string): string => {
  if (!category) return 'Không rõ';
  // Special case for 'mua sắm' to ensure correct capitalization
  if (category.toLowerCase() === 'mua sắm') return 'Mua sắm';
  return category.charAt(0).toUpperCase() + category.slice(1);
};

const getGoogleMapsLink = (location: string): string => {
  if (location.startsWith('http://') || location.startsWith('https://')) {
    return location;
  }
  // Assume it's coordinates or a searchable address string
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
};


export function PlaceCard({ place: initialPlace }: PlaceCardProps) {
  const [place, setPlace] = useState(initialPlace);

  const handleReportSuccess = () => {
    setPlace(prevPlace => ({
      ...prevPlace,
      report_count: (prevPlace.report_count || 0) + 1,
      reported_by_current_ip: true, // Also mark as reported by current IP on successful report
    }));
  };

  const mapsLink = getGoogleMapsLink(place.location);

  return (
    <Card className="w-full shadow-lg hover:shadow-xl transition-shadow duration-300 ease-in-out flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl font-headline text-primary">{place.name}</CardTitle>
          {place.has_tip && (
            <Badge variant="default" className="bg-primary text-primary-foreground flex items-center">
              <DollarSign className="h-4 w-4 mr-1" />
              Có Boa Ở Đây
            </Badge>
          )}
        </div>
        <CardDescription className="flex items-center text-sm text-muted-foreground pt-1">
          <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
          {place.address}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 flex-grow">
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">Chi Tiết Vị Trí</h4>
          <Link href={mapsLink} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline flex items-center group">
            <MapIcon className="h-4 w-4 mr-1 text-accent flex-shrink-0 group-hover:text-accent-foreground transition-colors" />
            xem đường đi
          </Link>
        </div>

        {place.tip_amount !== undefined && place.tip_amount > 0 && (
          <div className="flex items-center text-sm text-foreground">
            <Coins className="h-4 w-4 mr-2 text-accent flex-shrink-0" />
            <span>
              Tiền boa khoảng: <span className="font-semibold">{place.tip_amount.toLocaleString()} VND</span>
            </span>
          </div>
        )}

        {place.category && (
          <div className="flex items-center text-sm text-foreground">
            <ListFilter className="h-4 w-4 mr-2 text-accent flex-shrink-0" />
            <span>
              Danh mục: <span className="font-semibold">{capitalizeCategory(place.category)}</span>
            </span>
          </div>
        )}

        {place.note && (
          <div className="mt-2">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1 flex items-center">
              <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
              Ghi Chú
            </h4>
            <p className="text-sm italic bg-secondary/50 p-2 rounded-md">{place.note}</p>
          </div>
        )}
        <div className="flex items-center text-sm text-foreground pt-2">
          <Users className="h-4 w-4 mr-2 text-accent flex-shrink-0" />
          <span>
            <span className="font-semibold">{place.report_count || 0}</span> tài xế đã xác nhận điểm boa này.
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <ReportButton
          placeId={place.id}
          initialReportCount={place.report_count || 0}
          onReportSuccess={handleReportSuccess}
          initiallyReported={place.reported_by_current_ip || false}
        />
      </CardFooter>
    </Card>
  );
}
