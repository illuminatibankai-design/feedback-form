"use client";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Trash2 } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';

const mockCommentsData: { [key: string]: any[] } = {
    '1': [
        { id: 'c1', authorId: 'user2', text: 'This is an amazing idea!', createdAt: new Date(Date.now() - 1000 * 60 * 3), author: { username: 'FoodieCoder', profileImageUrl: 'https://picsum.photos/seed/user2/100/100' } },
        { id: 'c2', authorId: 'user3', text: 'I would totally buy this.', createdAt: new Date(Date.now() - 1000 * 60 * 1), author: { username: 'DesignDiva', profileImageUrl: 'https://picsum.photos/seed/user3/100/100' } },
    ],
    '2': [
         { id: 'c3', authorId: 'user1', text: 'Great for meal prep!', createdAt: new Date(Date.now() - 1000 * 60 * 60), author: { username: 'TechInnovator', profileImageUrl: 'https://picsum.photos/seed/user1/100/100' } },
    ]
};

function Comment({ comment, ideaId }: { comment: any, ideaId: string }) {
    const [timeAgo, setTimeAgo] = useState("...");
    // Mock user
    const currentUser = { uid: 'user1' };

    useEffect(() => {
        if (comment.createdAt) {
            setTimeAgo(formatDistanceToNow(comment.createdAt, { addSuffix: true }));
        }
    }, [comment.createdAt]);

    const handleDelete = () => {
        if (currentUser && currentUser.uid === comment.authorId) {
            alert(`Deleting comment (mock): ${comment.id}`);
        }
    }

    return (
        <div className="flex gap-3 py-3 group">
            <Avatar className="h-8 w-8">
                {comment.author?.profileImageUrl && <AvatarImage src={comment.author.profileImageUrl} alt={comment.author.username} />}
                <AvatarFallback>{comment.author?.username?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{comment.author?.username || "Anonymous"}</span>
                    <span className="text-xs text-muted-foreground">
                        {timeAgo}
                    </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{comment.text}</p>
            </div>
            {currentUser && currentUser.uid === comment.authorId && (
                <Button variant="ghost" size="icon" className="ml-auto h-8 w-8 opacity-0 group-hover:opacity-100" onClick={handleDelete}>
                    <Trash2 className="w-4 h-4" />
                </Button>
            )}
        </div>
    )
}


export function IdeaComments({ ideaId }: { ideaId: string }) {
    const [newComment, setNewComment] = useState("");
    const [comments, setComments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Mock user
    const currentUser = { uid: 'user1', username: 'TechInnovator', profileImageUrl: 'https://picsum.photos/seed/user1/100/100' };

    useEffect(() => {
        setIsLoading(true);
        // Simulate fetching comments
        setTimeout(() => {
            setComments(mockCommentsData[ideaId] || []);
            setIsLoading(false);
        }, 500);
    }, [ideaId]);
    
    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser || !newComment.trim()) return;

        const commentData = {
            id: `c${Date.now()}`,
            authorId: currentUser.uid,
            text: newComment,
            createdAt: new Date(),
            author: {
                username: currentUser.username,
                profileImageUrl: currentUser.profileImageUrl,
            }
        };

        setComments(prev => [...prev, commentData]);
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
            {currentUser && (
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
