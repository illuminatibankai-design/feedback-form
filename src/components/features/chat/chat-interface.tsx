"use client";

import { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SendHorizonal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking } from "@/firebase";
import { collection, query, where, orderBy, serverTimestamp } from "firebase/firestore";

function ChatMessage({ msg, currentUserId }: { msg: any, currentUserId: string | undefined }) {
  const [formattedTime, setFormattedTime] = useState("...");

  useEffect(() => {
    if (msg.timestamp?.seconds) {
      setFormattedTime(new Date(msg.timestamp.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } else {
      setFormattedTime("Sending...");
    }
  }, [msg.timestamp]);
  
  const isYou = msg.senderId === currentUserId;

  return (
      <div className={cn("flex items-end gap-2", isYou && "justify-end")}>
        {!isYou && <Avatar className="w-8 h-8"><AvatarFallback>{msg.senderName?.charAt(0) || 'U'}</AvatarFallback></Avatar>}
        <div className={cn(
            "max-w-xs lg:max-w-md p-3 rounded-2xl shadow", 
            isYou ? "bg-primary text-primary-foreground rounded-br-none" : "bg-card rounded-bl-none"
        )}>
          <p className="text-sm">{msg.message}</p>
          <p className={cn("text-xs mt-1 text-right", isYou ? "text-primary-foreground/70" : "text-muted-foreground")}>
            {formattedTime}
          </p>
        </div>
        {isYou && <Avatar className="w-8 h-8"><AvatarFallback>Y</AvatarFallback></Avatar>}
      </div>
  );
}


export function ChatInterface() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [newMessage, setNewMessage] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // In a real app, you would have a state for the selected chat partner
  const [otherUserId, setOtherUserId] = useState<string | null>(null);

  const messagesRef = useMemoFirebase(
    () => firestore ? collection(firestore, 'chat_messages') : null,
    [firestore]
  );
  
  const messagesQuery = useMemoFirebase(
    () => user && otherUserId && messagesRef ? query(messagesRef, 
      where('senderId', 'in', [user.uid, otherUserId]),
      where('receiverId', 'in', [user.uid, otherUserId]),
      orderBy('timestamp', 'asc')) : null,
    [messagesRef, user, otherUserId]
  );
  
  const { data: messages } = useCollection(messagesQuery);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === "" || !user || !otherUserId || !messagesRef) return;

    const messageData = {
      senderId: user.uid,
      receiverId: otherUserId,
      message: newMessage,
      timestamp: serverTimestamp(),
    };

    addDocumentNonBlocking(messagesRef, messageData);
    setNewMessage("");
  };

  useEffect(() => {
    if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
  }, [messages]);


  return (
    <div className="h-full flex flex-col">
       <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Chat</h1>
        <p className="text-muted-foreground mt-1">Direct message conversation.</p>
      </header>
      <Card className="flex-1 flex flex-col shadow-lg">
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-[calc(100vh-20rem)] p-4" ref={scrollAreaRef}>
             {messages && messages.length > 0 ? (
                <div className="space-y-6">
                {messages.map((msg) => (
                    <ChatMessage key={msg.id} msg={msg} currentUserId={user?.uid} />
                ))}
                </div>
            ) : (
                <div className="flex h-full items-center justify-center">
                    <p className="text-muted-foreground">
                        {otherUserId ? 'No messages yet. Start the conversation!' : 'Select a friend to start chatting.'}
                    </p>
                </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="p-4 border-t">
          <form onSubmit={handleSendMessage} className="flex w-full items-center space-x-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              autoComplete="off"
              disabled={!user || !otherUserId}
            />
            <Button type="submit" size="icon" disabled={!user || !otherUserId || !newMessage.trim()}>
              <SendHorizonal className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
