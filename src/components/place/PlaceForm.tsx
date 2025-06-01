
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { addPlaceAction } from '@/lib/actions';
import { useRouter } from 'next/navigation';
import { useState, useTransition, useEffect, useRef, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { useDebouncedCallback } from 'use-debounce';

const placeCategories = ['karaoke', 'massage', 'mua sắm', 'nhà hàng'] as const;

const placeFormSchema = z.object({
  name: z.string().min(3, 'Tên phải dài ít nhất 3 ký tự.'),
  address: z.string().min(5, 'Địa chỉ phải dài ít nhất 5 ký tự.'),
  location: z.string().min(5, 'Vị trí phải dài ít nhất 5 ký tự (ví dụ: liên kết Google Maps hoặc tọa độ).'),
  note: z.string().optional(),
  has_tip: z.boolean().default(false),
  tip_amount: z.coerce.number({invalid_type_error: 'Số tiền boa phải là một số.'}).min(0, 'Số tiền boa phải là số không âm.').optional().default(0),
  category: z.enum(placeCategories, {
    required_error: 'Vui lòng chọn một danh mục.',
  }),
});

type PlaceFormValues = z.infer<typeof placeFormSchema>;

const defaultValues: Partial<PlaceFormValues> = {
  name: '',
  address: '',
  location: '',
  note: '',
  has_tip: false,
  tip_amount: 0,
  category: undefined,
};

interface NominatimSuggestion {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

export function PlaceForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const [addressSuggestions, setAddressSuggestions] = useState<NominatimSuggestion[]>([]);
  const [isFetchingAddressSuggestions, setIsFetchingAddressSuggestions] = useState(false);
  const [showAddressSuggestions, setShowAddressSuggestions] = useState(false);
  const addressInputContainerRef = useRef<HTMLDivElement>(null);

  const form = useForm<PlaceFormValues>({
    resolver: zodResolver(placeFormSchema),
    defaultValues,
    mode: 'onChange',
  });

  const watchedAddress = form.watch('address');

  const fetchAddressSuggestions = useCallback(async (query: string) => {
    if (!query || query.length < 3) {
      setAddressSuggestions([]);
      setShowAddressSuggestions(false);
      return;
    }
    setIsFetchingAddressSuggestions(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          query
        )}&format=json&addressdetails=1&limit=5&countrycodes=VN`
      );
      if (!response.ok) {
        throw new Error('Network response was not ok fetching suggestions');
      }
      const data = await response.json();
      setAddressSuggestions(data as NominatimSuggestion[]);
      setShowAddressSuggestions(data.length > 0);
    } catch (error) {
      console.error('Error fetching address suggestions:', error);
      setAddressSuggestions([]);
      setShowAddressSuggestions(false);
    } finally {
      setIsFetchingAddressSuggestions(false);
    }
  }, []);

  const debouncedFetchAddressSuggestions = useDebouncedCallback(fetchAddressSuggestions, 500);

  useEffect(() => {
    if (watchedAddress && watchedAddress.length >= 3) {
      debouncedFetchAddressSuggestions(watchedAddress);
    } else {
      setAddressSuggestions([]);
      setShowAddressSuggestions(false);
    }
  }, [watchedAddress, debouncedFetchAddressSuggestions]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        addressInputContainerRef.current &&
        !addressInputContainerRef.current.contains(event.target as Node)
      ) {
        setShowAddressSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [addressInputContainerRef]);


  async function onSubmit(values: PlaceFormValues) {
    setFormError(null);
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (typeof value === 'boolean') {
        formData.append(key, value ? 'on' : '');
      } else if (value !== undefined && value !== null) {
         formData.append(key, String(value));
      }
    });
    if (values.tip_amount !== undefined) {
        formData.set('tip_amount', String(values.tip_amount));
    }

    startTransition(async () => {
      const result = await addPlaceAction(formData);
      if (result.success) {
        toast({
          title: 'Thành công!',
          description: result.message || 'Đã thêm địa điểm thành công.',
        });
        form.reset();
        router.push('/');
      } else {
        setFormError(result.message || 'Đã xảy ra lỗi không mong muốn.');
        if (result.errors) {
          Object.entries(result.errors).forEach(([fieldName, errors]) => {
            if (errors && errors.length > 0) {
              form.setError(fieldName as keyof PlaceFormValues, { message: errors[0] });
            }
          });
        }
        toast({
          title: 'Lỗi',
          description: result.message || 'Không thể thêm địa điểm.',
          variant: 'destructive',
        });
      }
    });
  }

  const capitalizeFormCategory = (category: string): string => {
    if (category.toLowerCase() === 'mua sắm') return 'Mua sắm';
    return category.charAt(0).toUpperCase() + category.slice(1);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl mx-auto">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tên Địa Điểm</FormLabel>
              <FormControl>
                <Input placeholder="ví dụ: Cafe An Vui" {...field} />
              </FormControl>
              <FormDescription>Tên của cơ sở.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Địa Chỉ</FormLabel>
              <div className="relative" ref={addressInputContainerRef}>
                <FormControl>
                  <Input
                    placeholder="ví dụ: 123 Đường Chính, Thành phố Bất Kỳ"
                    {...field}
                    autoComplete="off"
                    onFocus={() => {
                      if (field.value && field.value.length >=3 && addressSuggestions.length > 0) {
                        setShowAddressSuggestions(true);
                      } else if (field.value && field.value.length >=3) {
                        debouncedFetchAddressSuggestions(field.value);
                      }
                    }}
                  />
                </FormControl>
                {isFetchingAddressSuggestions && (
                  <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
                )}
                {showAddressSuggestions && addressSuggestions.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-lg max-h-60 overflow-y-auto">
                    {addressSuggestions.map((suggestion) => (
                      <div
                        key={suggestion.place_id}
                        className="cursor-pointer p-3 hover:bg-accent hover:text-accent-foreground text-sm"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          form.setValue('address', suggestion.display_name, {
                            shouldValidate: true,
                            shouldDirty: true,
                            shouldTouch: true
                          });
                          form.setValue('location', `${suggestion.lat}, ${suggestion.lon}`, {
                            shouldValidate: true,
                            shouldDirty: true,
                            shouldTouch: true
                          });
                          setAddressSuggestions([]); 
                          setShowAddressSuggestions(false);
                        }}
                      >
                        {suggestion.display_name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <FormDescription>
                Địa chỉ thực tế của địa điểm. Nhập ít nhất 3 ký tự để xem gợi ý.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vị Trí (Liên kết Google Maps hoặc Tọa độ)</FormLabel>
              <FormControl>
                <Input placeholder="ví dụ: https://maps.app.goo.gl/..." {...field} />
              </FormControl>
              <FormDescription>Một liên kết Google Maps hoặc tọa độ vĩ độ,kinh độ.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="tip_amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Số Tiền Boa (tùy chọn)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="0" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : Number(e.target.value))} />
              </FormControl>
              <FormDescription>Số tiền boa thường nhận được (mặc định là 0 nếu để trống).</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Danh Mục</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn một danh mục" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {placeCategories.map(category => (
                    <SelectItem key={category} value={category}>
                      {capitalizeFormCategory(category)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>Chọn danh mục cho địa điểm này.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="note"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ghi Chú (Không bắt buộc)</FormLabel>
              <FormControl>
                <Textarea placeholder="ví dụ: Tiền boa thường được đưa bằng tiền mặt." className="resize-y" {...field} />
              </FormControl>
              <FormDescription>Bất kỳ ghi chú bổ sung nào về địa điểm này.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="has_tip"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow">
              <FormControl>
                <Checkbox checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Địa điểm này có tiền boa</FormLabel>
                <FormDescription>Đánh dấu vào ô này nếu địa điểm này được biết là có tiền boa.</FormDescription>
              </div>
            </FormItem>
          )}
        />
        {formError && <p className="text-sm font-medium text-destructive">{formError}</p>}
        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Thêm Địa Điểm
        </Button>
      </form>
    </Form>
  );
}
