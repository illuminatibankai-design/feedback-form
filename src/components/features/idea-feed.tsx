"use client";

import { IdeaCard } from './idea-card';
import { useCollection, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';

function IdeaWrapper({ idea }: { idea: any }) {
  const firestore = useFirestore();
  const userRef = useMemoFirebase(() => (firestore && idea.authorId) ? doc(firestore, 'users', idea.authorId) : null, [firestore, idea.authorId]);
  const { data: author, isLoading: isAuthorLoading } = useDoc(userRef);

  if (isAuthorLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="space-y-6">
          <div className="bg-card p-4 rounded-lg border animate-pulse h-64" />
        </div>
      </div>
    );
  }

  const ideaWithAuthor = {
    ...idea,
    author: author || { username: 'Anonymous', profileImageUrl: null },
  };

  return <IdeaCard idea={ideaWithAuthor} />;
}


export function IdeaFeed() {
  const firestore = useFirestore();
  const ideasRef = useMemoFirebase(() => firestore ? collection(firestore, 'ideas') : null, [firestore]);
  const ideasQuery = useMemoFirebase(() => ideasRef ? query(ideasRef, orderBy('createdAt', 'desc')) : null, [ideasRef]);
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
