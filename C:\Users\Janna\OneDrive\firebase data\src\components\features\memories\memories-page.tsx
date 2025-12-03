"use client";
import { Card, CardContent } from "@/components/ui/card";
import { Clock } from "lucide-react";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { useEffect, useState } from "react";

const mockMemories = [
    {
        id: 'mem1',
        description: "One year ago today, I had this great idea for a smart garden!",
        mediaUrls: ["https://picsum.photos/seed/memory1/600/400"],
        createdAt: new Date(new Date().setFullYear(new Date().getFullYear() - 1))
    }
];

function MemoryCard({ memory }: { memory: any }) {
    const [timeAgo, setTimeAgo] = useState("...");
    useEffect(() => {
        if(memory.createdAt) {
            setTimeAgo(formatDistanceToNow(memory.createdAt, { addSuffix: true }));
        }
    }, [memory.createdAt]);

    return (
        <Card>
            <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-4">
                {timeAgo}
            </p>
            {memory.mediaUrls && memory.mediaUrls[0] && (
                <div className="relative aspect-video rounded-lg overflow-hidden mb-4">
                    <Image src={memory.mediaUrls[0]} alt={memory.description} fill className="object-cover" />
                </div>
            )}
            <p>{memory.description}</p>
            </CardContent>
        </Card>
    );
}

export function MemoriesPage() {
  const [memories, setMemories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Simulate fetching memories
    setTimeout(() => {
        setMemories(mockMemories);
        setIsLoading(false);
    }, 1000);
  }, []);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Memories</h1>
        <p className="text-muted-foreground mt-1">A look back at your journey from one year ago today.</p>
      </header>

      {isLoading ? (
        <p>Loading memories...</p>
      ) : memories && memories.length > 0 ? (
        <div className="grid gap-8">
          {memories.map(memory => (
            <MemoryCard key={memory.id} memory={memory} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <Clock className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No Memories From Today</h3>
            <p className="mt-2 text-sm text-muted-foreground">You didn't post anything on this day last year. Check back tomorrow!</p>
        </div>
      )}
    </div>
  );
}
