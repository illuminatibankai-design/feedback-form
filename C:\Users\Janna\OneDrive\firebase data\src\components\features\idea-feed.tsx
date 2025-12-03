"use client";

import { IdeaCard } from './idea-card';
import { useEffect, useState } from 'react';

const mockIdeas = [
    {
        id: '1',
        authorId: 'user1',
        description: 'A backpack that charges your devices with solar power. Perfect for hikers and students!',
        mediaUrls: ['https://picsum.photos/seed/idea1/600/400'],
        createdAt: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
        likes: 15,
        comments: 3,
        author: {
            username: 'TechInnovator',
            profileImageUrl: 'https://picsum.photos/seed/user1/100/100'
        }
    },
    {
        id: '2',
        authorId: 'user2',
        description: 'An app that uses AI to create personalized meal plans based on your dietary needs and local grocery sales.',
        mediaUrls: [],
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        likes: 42,
        comments: 12,
        author: {
            username: 'FoodieCoder',
            profileImageUrl: 'https://picsum.photos/seed/user2/100/100'
        }
    }
];

export function IdeaFeed() {
  const [ideas, setIdeas] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching data
    setTimeout(() => {
        setIdeas(mockIdeas);
        setIsLoading(false);
    }, 1500);
  }, []);

  return (
    <div className="max-w-2xl mx-auto">
      {isLoading && <div className="space-y-6">
          <div className="bg-card p-4 rounded-lg border animate-pulse h-64" />
          <div className="bg-card p-4 rounded-lg border animate-pulse h-64" />
      </div>}
      <div className="space-y-6">
        {ideas?.map((idea) => (
          <IdeaCard key={idea.id} idea={idea} />
        ))}
      </div>
    </div>
  );
}
