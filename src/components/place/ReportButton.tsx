'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { reportPlaceAction } from '@/lib/actions';
import { ThumbsUp, Loader2 } from 'lucide-react';

interface ReportButtonProps {
  placeId: string;
  initialReportCount: number;
  onReportSuccess: () => void; // Callback to update UI
}

export function ReportButton({ placeId, initialReportCount, onReportSuccess }: ReportButtonProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [reported, setReported] = useState(false); // Simple client-side state to prevent multiple clicks visually

  const handleReport = async () => {
    if (reported) {
      toast({
        title: 'Already Reported',
        description: 'You have already reported this place during this session.',
      });
      return;
    }
    
    startTransition(async () => {
      const result = await reportPlaceAction(placeId);
      if (result.success) {
        toast({
          title: 'Reported!',
          description: 'Thanks for confirming this tip spot.',
        });
        setReported(true);
        onReportSuccess(); // Trigger UI update
      } else {
        toast({
          title: 'Error',
          description: result.message || 'Failed to report place.',
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <Button 
      onClick={handleReport} 
      disabled={isPending || reported} 
      variant="outline" 
      size="sm"
      className="w-full transition-colors duration-300 ease-in-out group hover:bg-accent hover:text-accent-foreground"
    >
      {isPending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <ThumbsUp className={`mr-2 h-4 w-4 ${reported ? 'text-primary' : 'text-muted-foreground group-hover:text-accent-foreground'}`} />
      )}
      {reported ? 'Confirmed!' : 'Confirm Tip Spot'}
    </Button>
  );
}
