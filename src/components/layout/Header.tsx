import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Home, PlusCircle, Coins } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="text-2xl font-headline font-bold text-primary hover:opacity-80 transition-opacity flex items-center">
          <Coins className="h-7 w-7 mr-2" />
          Khám và Tip
        </Link>
        <nav className="flex items-center space-x-2 sm:space-x-4">
          <Button variant="ghost" asChild>
            <Link href="/" className="flex items-center">
              <Home className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Trang chủ</span>
            </Link>
          </Button>
          <Button variant="default" asChild>
            <Link href="/add-place" className="flex items-center">
              <PlusCircle className="h-4 w-4 sm:mr-2" />
               <span className="hidden sm:inline">Thêm Địa Điểm</span>
               <span className="sm:hidden">Thêm</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
