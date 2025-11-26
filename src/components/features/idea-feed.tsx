"use client";

import { IdeaCard } from './idea-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';

function IdeaWrapper({ idea }: { idea: any }) {
  const firestore = useFirestore();
  // Ensure we don't try to fetch a user if authorId is missing
  const userRef = useMemoFirebase(() => (firestore && idea.authorId) ? doc(firestore, 'users', idea.authorId) : null, [firestore, idea.authorId]);
  const { data: author, isLoading: isAuthorLoading } = useDoc(userRef);

  // While the author is loading, we can show a placeholder or nothing.
  // This prevents issues if the post appears before the author doc is fetched.
  if (isAuthorLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="space-y-6">
          <div className="bg-card p-4 rounded-lg border animate-pulse h-64" />
        </div>
      </div>
    );
  }

  // If there's an idea, but we couldn't fetch an author, we can still render the idea
  // with a fallback 'Anonymous' name. This makes the feed more resilient.
  const ideaWithAuthor = {
    ...idea,
    author: author || idea.author || { username: 'Anonymous', profileImageUrl: null },
  };

  return <IdeaCard idea={ideaWithAuthor} />;
}


export function IdeaFeed() {
  const firestore = useFirestore();
  const ideasRef = useMemoFirebase(() => collection(firestore, 'ideas'), [firestore]);
  const ideasQuery = useMemoFirebase(() => query(ideasRef, orderBy('createdAt', 'desc')), [ideasRef]);
  const { data: ideas, isLoading } = useCollection(ideasQuery);

  return (
    <div className="max-w-2xl mx-auto">
      {isLoading && <div className="space-y-6">
          <div className="bg-card p-4 rounded-lg border animate-pulse h-64" />
          <div className="bg-card p-4 rounded-lg border animate-pulse h-64" />
          <div className="bg-card p-4 rounded-lg border animate-pulse h-64" />
      </div>}
      <div className="space-y-6">
        {ideas?.map((idea) => (
          <IdeaWrapper key={idea.id} idea={idea} />
        ))}
      </div>
    </div>
  );
}
