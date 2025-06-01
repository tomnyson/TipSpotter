
'use client';

import { useState, useTransition, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { reportPlaceAction } from '@/lib/actions';
import { ThumbsUp, Loader2 } from 'lucide-react';

interface ReportButtonProps {
  placeId: string;
  initialReportCount: number;
  onReportSuccess: () => void;
  initiallyReported?: boolean; // New prop for initial state based on IP check
}

export function ReportButton({ placeId, initialReportCount, onReportSuccess, initiallyReported }: ReportButtonProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  // Initialize 'reported' state based on whether the IP has already reported this place
  const [reported, setReported] = useState(initiallyReported || false);

  //
  // If initiallyReported prop changes (e.g. parent component re-renders with new data), update state
  useEffect(() => {
    setReported(initiallyReported || false);
  }, [initiallyReported]);

  const handleReport = async () => {
    if (reported) {
      toast({
        title: 'Đã Báo Cáo Rồi',
        description: 'Bạn đã báo cáo địa điểm này trong phiên làm việc này hoặc từ IP này.',
      });
      return;
    }

    startTransition(async () => {
      const result = await reportPlaceAction(placeId);
      if (result.success) {
        toast({
          title: 'Đã Báo Cáo!',
          description: 'Cảm ơn bạn đã xác nhận điểm boa này.',
        });
        setReported(true);
        onReportSuccess();
      } else {
        toast({
          title: 'Lỗi',
          description: result.message || 'Không thể báo cáo địa điểm.',
          variant: 'destructive',
        });
        // If the error indicates it was already reported by this IP (e.g. due to a DB unique constraint)
        // you might want to setReported(true) here as well.
        // For now, we rely on the initial check and the success of a new report.
      }
    });
  };

  return (
    <Button
      onClick={handleReport}
      disabled={isPending || reported} // Button is disabled if pending or already reported (by session or IP)
      variant="outline"
      size="sm"
      className="w-full transition-colors duration-300 ease-in-out group hover:bg-accent hover:text-accent-foreground"
    >
      {isPending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <ThumbsUp className={`mr-2 h-4 w-4 ${reported ? 'text-primary' : 'text-muted-foreground group-hover:text-accent-foreground'}`} />
      )}
      {reported ? 'Đã Xác Nhận!' : 'xác nhận boa 1 ip chỉ được xác nhận 1 lần'}
    </Button>
  );
}
