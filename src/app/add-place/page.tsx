import { PlaceForm } from '@/components/place/PlaceForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AddPlacePage() {
  return (
    <div className="w-full">
      <Card className="w-full max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Add a New Tip Spot</CardTitle>
          <CardDescription>
            Help fellow drivers by adding new places where tips are common. Fill out the details below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PlaceForm />
        </CardContent>
      </Card>
    </div>
  );
}
