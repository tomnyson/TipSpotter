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
        <p className="text-xl text-muted-foreground mb-4">No tip spots found.</p>
        {query && <p className="text-md text-muted-foreground mb-6">Try adjusting your search or add a new spot!</p>}
        {!query && <p className="text-md text-muted-foreground mb-6">Be the first to add a tip spot!</p>}
        <Button asChild>
          <Link href="/add-place">Add a New Place</Link>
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
  searchParams,
}: {
  searchParams?: {
    query?: string;
  };
}) {
  const query = searchParams?.query || undefined;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl sm:text-4xl font-headline font-bold text-primary mb-2">
          Welcome to TipSpotter!
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Find and verify places that offer tips. Search by name or area to get started.
        </p>
      </div>
      
      <div className="max-w-xl mx-auto">
        <SearchInput placeholder="Search by name or address..." />
      </div>

      <Suspense fallback={<PlacesSkeleton />}>
        <PlacesList query={query} />
      </Suspense>
    </div>
  );
}
