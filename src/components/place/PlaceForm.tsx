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
import { useToast } from '@/hooks/use-toast';
import { addPlaceAction } from '@/lib/actions';
import { useRouter } from 'next/navigation'; // Corrected import for App Router
import { useState, useTransition } from 'react'; // Added useTransition
import { Loader2 } from 'lucide-react';

const placeFormSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters long.'),
  address: z.string().min(5, 'Address must be at least 5 characters long.'),
  location: z.string().min(5, 'Location must be at least 5 characters (e.g. Maps link or coordinates).'),
  note: z.string().optional(),
  has_tip: z.boolean().default(false),
});

type PlaceFormValues = z.infer<typeof placeFormSchema>;

const defaultValues: Partial<PlaceFormValues> = {
  name: '',
  address: '',
  location: '',
  note: '',
  has_tip: false,
};

export function PlaceForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
   const [formError, setFormError] = useState<string | null>(null);


  const form = useForm<PlaceFormValues>({
    resolver: zodResolver(placeFormSchema),
    defaultValues,
    mode: 'onChange',
  });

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

    startTransition(async () => {
      const result = await addPlaceAction(formData);
      if (result.success) {
        toast({
          title: 'Success!',
          description: result.message || 'Place added successfully.',
        });
        form.reset();
        router.push('/'); // Navigate to homepage after successful submission
      } else {
        setFormError(result.message || 'An unexpected error occurred.');
        if (result.errors) {
          Object.entries(result.errors).forEach(([fieldName, errors]) => {
            if (errors && errors.length > 0) {
              form.setError(fieldName as keyof PlaceFormValues, { message: errors[0] });
            }
          });
        }
        toast({
          title: 'Error',
          description: result.message || 'Failed to add place.',
          variant: 'destructive',
        });
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl mx-auto">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Place Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Cafe Delight" {...field} />
              </FormControl>
              <FormDescription>The name of the establishment.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Input placeholder="e.g., 123 Main St, Anytown" {...field} />
              </FormControl>
              <FormDescription>The physical address of the place.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location (Google Maps Link or Coordinates)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., https://maps.app.goo.gl/..." {...field} />
              </FormControl>
              <FormDescription>A Google Maps link or latitude,longitude coordinates.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="note"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="e.g., Tip is usually given in cash." className="resize-y" {...field} />
              </FormControl>
              <FormDescription>Any additional notes about this place.</FormDescription>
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
                <FormLabel>This place has tips</FormLabel>
                <FormDescription>Check this box if this place is known to provide tips.</FormDescription>
              </div>
            </FormItem>
          )}
        />
        {formError && <p className="text-sm font-medium text-destructive">{formError}</p>}
        <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Add Place
        </Button>
      </form>
    </Form>
  );
}
