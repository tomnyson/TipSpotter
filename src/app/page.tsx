
import { getPlaces } from '@/lib/actions';
import type { Place, PaginatedPlacesResult } from '@/lib/types';
import { PlaceCard } from '@/components/place/PlaceCard';
import { SearchInput } from '@/components/SearchInput';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { headers } from 'next/headers';
import { PaginationControls } from '@/components/PaginationControls';
import { AlphabetFilter } from '@/components/AlphabetFilter';
import { CategoryFilter } from '@/components/CategoryFilter';

const PAGE_SIZE = 6;

async function PlacesList({ 
  query, 
  currentUserIp,
  currentPage,
  letter,
  category
}: { 
  query?: string; 
  currentUserIp?: string;
  currentPage: number;
  letter?: string;
  category?: string;
}) {
  const { places, totalCount }: PaginatedPlacesResult = await getPlaces(query, currentUserIp, currentPage, PAGE_SIZE, letter, category);

  if (places.length === 0 && currentPage === 1) {
    return (
      <div className="text-center py-10">
        <p className="text-xl text-muted-foreground mb-4">
          {query || letter || category ? "Không tìm thấy điểm boa nào khớp với bộ lọc của bạn." : "Không tìm thấy điểm boa nào."}
        </p>
        {(query || letter || category) && <p className="text-md text-muted-foreground mb-6">Hãy thử điều chỉnh bộ lọc của bạn hoặc thêm một điểm mới!</p>}
        {!(query || letter || category) && <p className="text-md text-muted-foreground mb-6">Hãy là người đầu tiên thêm một điểm boa!</p>}
        <Button asChild>
          <Link href="/add-place">Thêm Địa Điểm Mới</Link>
        </Button>
      </div>
    );
  }
  
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {places.map((place) => (
          <PlaceCard key={place.id} place={place} />
        ))}
      </div>
      {totalPages > 1 && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          currentQuery={query}
          currentLetter={letter}
          currentCategory={category}
        />
      )}
    </div>
  );
}

function PlacesSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(PAGE_SIZE)].map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="border bg-card text-card-foreground shadow-sm rounded-lg p-6 space-y-4">
      <div className="flex justify-between items-start">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-6 w-1/5" />
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <div className="space-y-2">
        <Skeleton className="h-3 w-1/4" />
        <Skeleton className="h-8 w-full" />
      </div>
      <Skeleton className="h-10 w-full" />
    </div>
  );
}


export default function HomePage({
  searchParams,
}: {
  searchParams?: {
    query?: string;
    page?: string;
    letter?: string;
    category?: string;
  };
}) {
  const headersList = headers();
  const currentUserIp = headersList.get('x-forwarded-for')?.split(',')[0].trim() || headersList.get('remote-addr') || undefined;
  const currentSearchQuery = searchParams?.query || undefined;
  const currentPage = Number(searchParams?.page) || 1;
  const currentLetter = searchParams?.letter || undefined;
  const currentCategory = searchParams?.category || undefined;


  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl sm:text-4xl font-headline font-bold text-primary mb-2">
          Khám phá những nơi có tiền tip cho tài xế
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Tìm và xác minh những nơi có tiền boa. Tìm kiếm theo tên hoặc khu vực để bắt đầu.
        </p>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 items-center max-w-3xl mx-auto">
        <div className="w-full sm:flex-grow">
          <SearchInput placeholder="Tìm theo tên hoặc địa chỉ..." />
        </div>
        <div className="w-full sm:w-auto sm:min-w-[200px]">
          <CategoryFilter />
        </div>
      </div>
      <AlphabetFilter />

      <Suspense key={currentSearchQuery + currentPage + currentLetter + currentCategory} fallback={<PlacesSkeleton />}>
        <PlacesList 
            query={currentSearchQuery} 
            currentUserIp={currentUserIp} 
            currentPage={currentPage} 
            letter={currentLetter}
            category={currentCategory}
        /> 
      </Suspense>
    </div>
  );
}
