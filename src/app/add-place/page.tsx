import { PlaceForm } from '@/components/place/PlaceForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AddPlacePage() {
  return (
    <div className="w-full">
      <Card className="w-full max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Thêm Điểm Boa Mới</CardTitle>
          <CardDescription>
            Giúp các tài xế khác bằng cách thêm các địa điểm mới thường có tiền boa. Điền thông tin chi tiết dưới đây.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PlaceForm />
        </CardContent>
      </Card>
    </div>
  );
}
