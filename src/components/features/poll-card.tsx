"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { doc, updateDoc } from "firebase/firestore";
import { useFirestore, useUser, updateDocumentNonBlocking } from "@/firebase";

export function PollCard({ poll }: { poll: any }) {
  const { user } = useUser();
  const firestore = useFirestore();

  const [voted, setVoted] = useState<"a" | "b" | null>(null);
  const [votes, setVotes] = useState({ a: poll.votesA, b: poll.votesB });

  const totalVotes = votes.a + votes.b;
  const percentageA = totalVotes > 0 ? (votes.a / totalVotes) * 100 : 0;
  const percentageB = totalVotes > 0 ? 100 - percentageA : 0;

  const handleVote = (option: "a" | "b") => {
    if (voted || !user) return;
    setVoted(option);
    const newVotes = { ...votes, [option]: votes[option] + 1 };
    setVotes(newVotes);

    const pollRef = doc(firestore, "polls", poll.id);
    if (option === 'a') {
      updateDocumentNonBlocking(pollRef, { votesA: newVotes.a });
    } else {
      updateDocumentNonBlocking(pollRef, { votesB: newVotes.b });
    }
  };

  return (
    <Card className="shadow-lg rounded-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:scale-105">
      <CardHeader className="p-4">
        <div className="flex items-center gap-4">
          <Avatar>
            {poll.author?.profileImageUrl && <AvatarImage src={poll.author.profileImageUrl} alt={poll.author.username} />}
            <AvatarFallback>{poll.author?.username?.charAt(0) || 'U'}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-lg font-semibold">{poll.title || "Poll"}</CardTitle>
            <p className="text-sm text-muted-foreground">by {poll.author?.username || 'Anonymous'}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option A */}
          <div
            onClick={() => handleVote("a")}
            className={cn(
              "relative rounded-lg overflow-hidden border-2 transition-all cursor-pointer group",
              voted === "a" ? "border-primary shadow-lg" : "border-transparent hover:border-primary/50",
              (voted || !user) && voted !== "a" && "opacity-60 cursor-not-allowed"
            )}
          >
            {poll.imageAUrl && (
              <Image
                src={poll.imageAUrl}
                alt="Option A"
                width={400}
                height={300}
                className="w-full h-auto object-cover"
              />
            )}
            {(voted || !user) && (
              <div className="absolute inset-x-0 bottom-0 bg-black/60 p-2 text-white backdrop-blur-sm">
                <div className="flex justify-between items-center text-sm mb-1">
                  <span>Option A</span>
                  <span className="font-bold">{percentageA.toFixed(0)}%</span>
                </div>
                <Progress value={percentageA} className="h-2 [&>div]:bg-primary" />
              </div>
            )}
             <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                {!voted && user && <span className="text-white font-bold text-lg bg-black/40 px-4 py-2 rounded-md">Vote A</span>}
            </div>
          </div>

          {/* Option B */}
          <div
            onClick={() => handleVote("b")}
            className={cn(
              "relative rounded-lg overflow-hidden border-2 transition-all cursor-pointer group",
              voted === "b" ? "border-primary shadow-lg" : "border-transparent hover:border-primary/50",
              (voted || !user) && voted !== "b" && "opacity-60 cursor-not-allowed"
            )}
          >
            {poll.imageBUrl && (
              <Image
                src={poll.imageBUrl}
                alt="Option B"
                width={400}
                height={300}
                className="w-full h-auto object-cover"
              />
            )}
            {(voted || !user) && (
              <div className="absolute inset-x-0 bottom-0 bg-black/60 p-2 text-white backdrop-blur-sm">
                <div className="flex justify-between items-center text-sm mb-1">
                  <span>Option B</span>
                  <span className="font-bold">{percentageB.toFixed(0)}%</span>
                </div>
                <Progress value={percentageB} className="h-2 [&>div]:bg-primary" />
              </div>
            )}
             <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                {!voted && user && <span className="text-white font-bold text-lg bg-black/40 px-4 py-2 rounded-md">Vote B</span>}
            </div>
          </div>
        </div>
        {(voted || !user) && (
            <p className="text-center text-sm text-muted-foreground mt-4">{totalVotes} total votes</p>
        )}
      </CardContent>
    </Card>
  );
}
