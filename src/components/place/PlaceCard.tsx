
'use client'; // Make this a client component to handle state for report count

import type { Place } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DollarSign, MapPin, FileText, Users, CheckCircle } from 'lucide-react';
import { ReportButton } from './ReportButton';
import { useState } from 'react';

interface PlaceCardProps {
  place: Place;
}

export function PlaceCard({ place: initialPlace }: PlaceCardProps) {
  const [place, setPlace] = useState(initialPlace);

  const handleReportSuccess = () => {
    setPlace(prevPlace => ({
      ...prevPlace,
      report_count: (prevPlace.report_count || 0) + 1,
      reported_by_current_ip: true, // Also mark as reported by current IP on successful report
    }));
  };
  
  return (
    <Card className="w-full shadow-lg hover:shadow-xl transition-shadow duration-300 ease-in-out">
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
      <CardContent className="space-y-3">
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">Chi Tiết Vị Trí</h4>
          <p className="text-sm break-all">{place.location}</p>
        </div>
        {place.note && (
          <div>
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
          initiallyReported={place.reported_by_current_ip || false} // Pass initial reported state
        />
      </CardFooter>
    </Card>
  );
}
