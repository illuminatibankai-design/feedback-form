"use client";
import { Card, CardContent } from "@/components/ui/card";
import { Clock } from "lucide-react";
import Image from "next/image";
import { useUser, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, where, Timestamp } from "firebase/firestore";
import { formatDistanceToNow } from "date-fns";
import { useEffect, useState } from "react";


function MemoryCard({ memory }: { memory: any }) {
    const [timeAgo, setTimeAgo] = useState("...");
    useEffect(() => {
        if(memory.createdAt) {
            setTimeAgo(formatDistanceToNow(memory.createdAt.toDate(), { addSuffix: true }));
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
  const { user } = useUser();
  const firestore = useFirestore();

  // Get posts from exactly one year ago
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const start = Timestamp.fromDate(new Date(oneYearAgo.setHours(0, 0, 0, 0)));
  const end = Timestamp.fromDate(new Date(oneYearAgo.setHours(23, 59, 59, 999)));

  const memoriesRef = useMemoFirebase(() => user ? collection(firestore, 'ideas') : null, [firestore, user]);
  const memoriesQuery = useMemoFirebase(
    () => memoriesRef && user ? query(memoriesRef, where("authorId", "==", user.uid), where("createdAt", ">=", start), where("createdAt", "<=", end), orderBy("createdAt", "desc")) : null, 
    [memoriesRef, user, start, end]
  );
  
  const { data: memories, isLoading } = useCollection(memoriesQuery);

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
