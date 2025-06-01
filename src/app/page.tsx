
import { getPlaces } from '@/lib/actions';
import type { Place } from '@/lib/types';
import { PlaceCard } from '@/components/place/PlaceCard';
import { SearchInput } from '@/components/SearchInput';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

async function PlacesList({ query }: { query?: string }) {
  const places: Place[] = await getPlaces(query);

  if (places.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-xl text-muted-foreground mb-4">
          {query ? "Không tìm thấy điểm boa nào khớp với tìm kiếm của bạn." : "Không tìm thấy điểm boa nào."}
        </p>
        {query && <p className="text-md text-muted-foreground mb-6">Hãy thử điều chỉnh tìm kiếm của bạn hoặc thêm một điểm mới!</p>}
        {!query && <p className="text-md text-muted-foreground mb-6">Hãy là người đầu tiên thêm một điểm boa!</p>}
        <Button asChild>
          <Link href="/add-place">Thêm Địa Điểm Mới</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {places.map((place) => (
        <PlaceCard key={place.id} place={place} />
      ))}
    </div>
  );
}

function PlacesSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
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
  searchParams, // searchParams is still available if other components need it or for the SearchInput default value
}: {
  searchParams?: {
    query?: string;
  };
}) {
  // The PlacesList below will be called without a query prop, so it always fetches all places.
  // The SearchInput component will still update the URL's 'query' parameter.
  // const currentSearchQuery = searchParams?.query || undefined;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl sm:text-4xl font-headline font-bold text-primary mb-2">
          Chào mừng đến với TipSpotter!
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Tìm và xác minh những nơi có tiền boa. Tìm kiếm theo tên hoặc khu vực để bắt đầu.
        </p>
      </div>
      
      <div className="max-w-xl mx-auto">
        <SearchInput placeholder="Tìm theo tên hoặc địa chỉ..." />
      </div>

      <Suspense fallback={<PlacesSkeleton />}>
        {/* 
          PlacesList is called without the 'query' prop.
          This means its 'query' argument will be undefined, 
          and getPlaces(undefined) will fetch all places.
        */}
        <PlacesList /> 
      </Suspense>
    </div>
  );
}
