import FdCalculator from '@/components/fd-calculator';
import { PiggyBank } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8 md:mb-12">
           <div className="inline-flex items-center justify-center gap-3 mb-4">
            <div className='p-3 bg-primary/10 rounded-full'>
             <PiggyBank className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-headline text-primary">
              FD Clarity
            </h1>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Calculate your Fixed Deposit returns and get AI-powered insights to make smarter investment decisions.
          </p>
        </header>
        <FdCalculator />
      </div>
    </main>
  );
}
