import { FeedbackForm } from '@/components/features/feedback-form';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-24 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-950">
      <FeedbackForm />
    </main>
  );
}
