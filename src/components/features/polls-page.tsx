"use client";
import { PollCard } from './poll-card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const mockPolls = [
    {
        id: 'poll1',
        authorId: 'user1',
        title: "Which logo design is better for a coffee brand?",
        imageAUrl: "https://picsum.photos/seed/pollA/400/300",
        imageBUrl: "https://picsum.photos/seed/pollB/400/300",
        votesA: 120,
        votesB: 85,
        author: {
            username: 'DesignFirst',
            profileImageUrl: 'https://picsum.photos/seed/user4/100/100'
        }
    },
    {
        id: 'poll2',
        authorId: 'user2',
        title: "App Interface: Dark Mode or Light Mode?",
        imageAUrl: "https://picsum.photos/seed/pollC/400/300",
        imageBUrl: "https://picsum.photos/seed/pollD/400/300",
        votesA: 250,
        votesB: 90,
        author: {
            username: 'UXQueen',
            profileImageUrl: 'https://picsum.photos/seed/user5/100/100'
        }
    }
];

export function PollsPage() {
    const [polls, setPolls] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simulate fetching data
        setTimeout(() => {
            setPolls(mockPolls);
            setIsLoading(false);
        }, 1000);
    }, []);

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Polls</h1>
            <p className="text-muted-foreground mt-1">Vote on ideas and see what the community thinks.</p>
        </div>
        <Button asChild>
        <Link href="/new-post">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Poll
        </Link>
        </Button>
      </header>
      {isLoading && <div className="text-center text-muted-foreground">Loading polls...</div>}
      <div className="grid gap-8">
        {polls?.map((poll) => (
          <PollCard key={poll.id} poll={poll} />
        ))}
      </div>
    </div>
  );
}
