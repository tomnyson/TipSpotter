
'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');

export function AlphabetFilter() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentLetter = searchParams.get('letter');

  const createURL = (letter: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (letter) {
      params.set('letter', letter);
    } else {
      params.delete('letter');
    }
    params.set('page', '1'); // Reset to page 1 when filter changes
    return `${pathname}?${params.toString()}`;
  };

  return (
    <div className="flex flex-wrap justify-center gap-1 sm:gap-2 my-4">
      <Button
        asChild
        variant={!currentLetter ? 'default' : 'outline'}
        size="sm"
        className="text-xs sm:text-sm"
      >
        <Link href={createURL(null)} scroll={false}>Tất cả</Link>
      </Button>
      {alphabet.map(char => (
        <Button
          key={char}
          asChild
          variant={currentLetter === char ? 'default' : 'outline'}
          size="sm"
          className="text-xs sm:text-sm"
        >
          <Link href={createURL(char)} scroll={false}>{char}</Link>
        </Button>
      ))}
    </div>
  );
}
