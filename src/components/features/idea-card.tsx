"use client";

import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ThumbsUp, MessageCircle, Share2, Trash2, MoreHorizontal } from "lucide-react";
import { useFirestore, useUser, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase";
import { doc, updateDoc, increment } from "firebase/firestore";
import { useState, useEffect } from "react";
import { IdeaComments } from "./idea-comments";
import { formatDistanceToNow } from 'date-fns';

export function IdeaCard({ idea }: { idea: any }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [showComments, setShowComments] = useState(false);
  const [timeAgo, setTimeAgo] = useState("...");

  useEffect(() => {
    if (idea.createdAt?.toDate) {
      setTimeAgo(formatDistanceToNow(idea.createdAt.toDate(), { addSuffix: true }));
    } else {
        setTimeAgo("Just now");
    }
  }, [idea.createdAt]);

  const handleDelete = () => {
    if (user && user.uid === idea.authorId && firestore) {
      const ideaRef = doc(firestore, "ideas", idea.id);
      deleteDocumentNonBlocking(ideaRef);
    }
  };

  const handleLike = () => {
    if (!user || !firestore) return;
    const ideaRef = doc(firestore, "ideas", idea.id);
    updateDocumentNonBlocking(ideaRef, {
      likes: increment(1)
    });
  }

  const hasMultipleMedia = idea.mediaUrls && idea.mediaUrls.length > 1;

  const isVideo = (url: string) => {
    try {
        const parsedUrl = new URL(url);
        const path = parsedUrl.pathname.toLowerCase();
        return path.endsWith('.mp4') || path.endsWith('.webm') || path.endsWith('.ogg');
    } catch (e) {
        return false;
    }
  }

  return (
    <Card className="rounded-lg shadow-sm animate-fade-in-up satisfactory-hover">
      <CardHeader className="flex flex-row items-center gap-3 p-4">
        <Avatar>
          {idea.author?.profileImageUrl && <AvatarImage src={idea.author.profileImageUrl} alt={idea.author.username} />}
          <AvatarFallback>{idea.author?.username?.charAt(0) || 'U'}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold text-sm">{idea.author?.username || 'Anonymous'}</p>
          <p className="text-xs text-muted-foreground">
            {timeAgo}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-1">
            {user && user.uid === idea.authorId && (
              <Button variant="ghost" size="icon" className="w-8 h-8" onClick={handleDelete}>
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
            <Button variant="ghost" size="icon" className="w-8 h-8">
                <MoreHorizontal className="w-4 h-4" />
            </Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="mb-4 text-sm">{idea.description}</p>
        {idea.mediaUrls && idea.mediaUrls.length > 0 && (
          <div className={hasMultipleMedia ? "grid grid-cols-2 gap-1" : ""}>
             {idea.mediaUrls.map((url: string, index: number) => (
                <div key={index} className="aspect-video relative rounded-md overflow-hidden border">
                    {isVideo(url) ? (
                        <video src={url} className="w-full h-full object-cover" controls loop muted />
                    ) : (
                        <Image
                        src={url}
                        alt={`${idea.title} - media ${index+1}`}
                        fill
                        className="object-cover"
                        />
                    )}
              </div>
             ))}
          </div>
        )}
      </CardContent>
      <div className="border-t mx-4 my-2"></div>
      <div className="flex justify-between p-2 px-4 pb-3">
        <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground hover:text-primary" onClick={handleLike} disabled={!user}>
          <ThumbsUp className="w-5 h-5" />
          <span>{idea.likes || 0} Likes</span>
        </Button>
        <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground hover:text-primary" onClick={() => setShowComments(!showComments)}>
          <MessageCircle className="w-5 h-5" />
          <span>{idea.comments || 0} Comments</span>
        </Button>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary flex items-center gap-2">
          <Share2 className="w-5 h-5" />
          <span>Share</span>
        </Button>
      </div>
      {showComments && <IdeaComments ideaId={idea.id} />}
    </Card>
  );
}
