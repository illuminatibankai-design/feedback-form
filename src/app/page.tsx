import { NewPostForm } from '@/components/features/new-post-form';
import { IdeaFeed } from '@/components/features/idea-feed';

export default function Home() {
  return (
    <div className="space-y-6">
        <NewPostForm />
        <IdeaFeed />
    </div>
  );
}
