
'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  currentQuery?: string;
  currentLetter?: string;
  currentCategory?: string;
}

export function PaginationControls({
  currentPage,
  totalPages,
  currentQuery,
  currentLetter,
  currentCategory,
}: PaginationControlsProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createPageURL = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', pageNumber.toString());
    
    if (currentQuery) {
      params.set('query', currentQuery);
    } else {
      params.delete('query');
    }

    if (currentLetter) {
      params.set('letter', currentLetter);
    } else {
      params.delete('letter');
    }

    if (currentCategory) {
      params.set('category', currentCategory);
    } else {
      params.delete('category');
    }
    
    return `${pathname}?${params.toString()}`;
  };

  const hasPrevPage = currentPage > 1;
  const hasNextPage = currentPage < totalPages;

  return (
    <div className="flex items-center justify-center space-x-4 pt-4">
      <Button variant="outline" size="sm" asChild disabled={!hasPrevPage}>
        <Link href={createPageURL(currentPage - 1)} scroll={false}>
          <ChevronLeft className="h-4 w-4 mr-1" />
          Trước
        </Link>
      </Button>
      
      <span className="text-sm text-muted-foreground">
        Trang {currentPage} của {totalPages}
      </span>
      
      <Button variant="outline" size="sm" asChild disabled={!hasNextPage}>
        <Link href={createPageURL(currentPage + 1)} scroll={false}>
          Sau
          <ChevronRight className="h-4 w-4 ml-1" />
        </Link>
      </Button>
    </div>
  );
}
