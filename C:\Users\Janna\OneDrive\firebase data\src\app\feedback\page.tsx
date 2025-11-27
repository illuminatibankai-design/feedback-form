import { FeedbackForm } from '@/components/features/feedback-form';
import { Button } from '@/components/ui/button';
import { Rocket } from 'lucide-react';
import Link from 'next/link';

export default function Feedback() {
  return (
    <div className="container mx-auto px-4 py-8">
        <div className="flex justify-end mb-4">
            <Button asChild>
                <Link href="/list-startup">
                    <Rocket className="mr-2 h-4 w-4" />
                    List Your Startup
                </Link>
            </Button>
        </div>
        <FeedbackForm />
    </div>
  );
}
