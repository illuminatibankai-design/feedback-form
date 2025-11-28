"use client";

import { useState, useEffect } from "react";
import { useCollection, useFirestore, useUser, useMemoFirebase, addDocumentNonBlocking, useDoc, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, updateDoc, increment } from "firebase/firestore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Trash2 } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';

function Comment({ comment, ideaId }: { comment: any, ideaId: string }) {
    const { user } = useUser();
    const firestore = useFirestore();
    const [timeAgo, setTimeAgo] = useState("...");

    const userRef = useMemoFirebase(() => (firestore && comment.authorId) ? doc(firestore, 'users', comment.authorId) : null, [firestore, comment.authorId]);
    const { data: author } = useDoc(userRef);

    useEffect(() => {
        if (comment.createdAt?.toDate) {
            setTimeAgo(formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true }));
        }
    }, [comment.createdAt]);

    const handleDelete = () => {
        if (user && user.uid === comment.authorId && firestore) {
            const commentRef = doc(firestore, "ideas", ideaId, "comments", comment.id);
            deleteDocumentNonBlocking(commentRef);

            const ideaRef = doc(firestore, "ideas", ideaId);
            updateDoc(ideaRef, { comments: increment(-1) });
        }
    }

    return (
        <div className="flex gap-3 py-3 group">
            <Avatar className="h-8 w-8">
                {author?.profileImageUrl && <AvatarImage src={author.profileImageUrl} alt={author.username} />}
                <AvatarFallback>{author?.username?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{author?.username || "Anonymous"}</span>
                    <span className="text-xs text-muted-foreground">
                        {timeAgo}
                    </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{comment.text}</p>
            </div>
            {user && user.uid === comment.authorId && (
                <Button variant="ghost" size="icon" className="ml-auto h-8 w-8 opacity-0 group-hover:opacity-100" onClick={handleDelete}>
                    <Trash2 className="w-4 h-4" />
                </Button>
            )}
        </div>
    )
}


export function IdeaComments({ ideaId }: { ideaId: string }) {
    const { user } = useUser();
    const firestore = useFirestore();
    const [newComment, setNewComment] = useState("");

    const commentsRef = useMemoFirebase(() => firestore ? collection(firestore, 'ideas', ideaId, 'comments') : null, [firestore, ideaId]);
    const commentsQuery = useMemoFirebase(() => commentsRef ? query(commentsRef, orderBy('createdAt', 'asc')) : null, [commentsRef]);
    const { data: comments, isLoading } = useCollection(commentsQuery);
    
    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !newComment.trim() || !firestore || !commentsRef) return;

        const commentData = {
            authorId: user.uid,
            text: newComment,
            createdAt: serverTimestamp(),
        };

        await addDocumentNonBlocking(commentsRef, commentData);

        const ideaRef = doc(firestore, "ideas", ideaId);
        updateDoc(ideaRef, { comments: increment(1) });
        
        setNewComment("");
    };

    return (
        <div className="p-4 border-t">
            <h4 className="text-sm font-semibold mb-2">Comments</h4>
            <div className="max-h-60 overflow-y-auto pr-2">
                {isLoading && <p className="text-sm text-muted-foreground">Loading comments...</p>}
                {comments?.map(comment => <Comment key={comment.id} comment={comment} ideaId={ideaId} />)}
                {!isLoading && comments?.length === 0 && (
                    <p className="text-sm text-muted-foreground py-4 text-center">Be the first to comment.</p>
                )}
            </div>
            {user && (
                <form onSubmit={handleCommentSubmit} className="flex gap-2 mt-4">
                    <Input 
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Add a comment..."
                    />
                    <Button type="submit" size="icon" disabled={!newComment.trim()}>
                        <Send className="w-4 h-4" />
                    </Button>
                </form>
            )}
        </div>
    )
}
