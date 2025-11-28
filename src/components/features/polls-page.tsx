"use client";
import { PollCard } from './poll-card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useMemoFirebase, useDoc, useUser } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';

function PollWrapper({ poll }: { poll: any }) {
  const firestore = useFirestore();
  const userRef = useMemoFirebase(() => (firestore && poll.authorId) ? doc(firestore, 'users', poll.authorId) : null, [firestore, poll.authorId]);
  const { data: author } = useDoc(userRef);

  const pollWithAuthor = {
    ...poll,
    author: author,
  };

  return <PollCard poll={pollWithAuthor} />;
}


export function PollsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const pollsRef = useMemoFirebase(() => firestore ? collection(firestore, 'polls') : null, [firestore]);
  const pollsQuery = useMemoFirebase(() => pollsRef ? query(pollsRef, orderBy('createdAt', 'desc')) : null, [pollsRef]);
  const { data: polls, isLoading } = useCollection(pollsQuery);

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Polls</h1>
            <p className="text-muted-foreground mt-1">Vote on ideas and see what the community thinks.</p>
        </div>
        {user && (
          <Button asChild>
            <Link href="/new-post">
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Poll
            </Link>
          </Button>
        )}
      </header>
      {isLoading && <div>Loading polls...</div>}
      <div className="grid gap-8">
        {polls?.map((poll) => (
          <PollWrapper key={poll.id} poll={poll} />
        ))}
      </div>
    </div>
  );
}
