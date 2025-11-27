import { NewPostForm } from '@/components/features/new-post-form';
import { IdeaFeed } from '@/components/features/idea-feed';

export default function Home() {
  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <NewPostForm />
        <IdeaFeed />
      </div>
    </div>
  );
}
