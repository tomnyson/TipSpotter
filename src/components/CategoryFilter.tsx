
'use client';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Mirrored from PlaceForm.tsx for now. Consider moving to a shared constants file.
const placeCategories = ['karaoke', 'massage', 'mua sắm', 'nhà hàng'] as const;
const filterCategories = ['tất cả', ...placeCategories] as const;

const capitalizeDisplayCategory = (category: string): string => {
  if (!category || category.toLowerCase() === 'tất cả') return 'Tất cả Danh mục';
  if (category.toLowerCase() === 'mua sắm') return 'Mua sắm'; // Ensure correct capitalization
  return category.charAt(0).toUpperCase() + category.slice(1);
};


export function CategoryFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get('category') || 'tất cả';

  const handleCategoryChange = (categoryValue: string) => {
    const params = new URLSearchParams(searchParams);
    if (categoryValue && categoryValue !== 'tất cả') {
      params.set('category', categoryValue);
    } else {
      params.delete('category');
    }
    params.set('page', '1'); // Reset page to 1 on new category filter
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="my-4 max-w-xs mx-auto">
      <Select onValueChange={handleCategoryChange} value={currentCategory}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Lọc theo danh mục" />
        </SelectTrigger>
        <SelectContent>
          {filterCategories.map(cat => (
            <SelectItem key={cat} value={cat}>
              {capitalizeDisplayCategory(cat)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
