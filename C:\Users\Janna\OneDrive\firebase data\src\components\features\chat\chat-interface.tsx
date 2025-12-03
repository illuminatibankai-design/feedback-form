"use client";

import { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SendHorizonal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

// Mock Data
const currentUser = { id: 'user1', name: 'You', avatar: 'https://picsum.photos/seed/you/100/100' };
const otherUser = { id: 'user2', name: 'Bella', avatar: 'https://picsum.photos/seed/bella/100/100' };

const initialMessages = [
    { id: 'm1', senderId: otherUser.id, receiverId: currentUser.id, message: "Hey! I saw your idea for the modular backpack, it's brilliant!", timestamp: new Date(Date.now() - 1000 * 60 * 5) },
    { id: 'm2', senderId: currentUser.id, receiverId: otherUser.id, message: "Thanks, Bella! I'm glad you liked it. I'm thinking of adding a solar panel module.", timestamp: new Date(Date.now() - 1000 * 60 * 4) },
    { id: 'm3', senderId: otherUser.id, receiverId: currentUser.id, message: "Wow, that's a game-changer! I'd totally buy that.", timestamp: new Date(Date.now() - 1000 * 60 * 3) },
];

function ChatMessage({ msg, currentUserId }: { msg: any, currentUserId: string | undefined }) {
  const [formattedTime, setFormattedTime] = useState("...");

  useEffect(() => {
    if (msg.timestamp) {
      setFormattedTime(new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } else {
      setFormattedTime("Sending...");
    }
  }, [msg.timestamp]);
  
  const isYou = msg.senderId === currentUserId;
  const sender = isYou ? currentUser : otherUser;

  return (
      <div className={cn("flex items-end gap-2", isYou && "justify-end")}>
        {!isYou && <Avatar className="w-8 h-8"><AvatarImage src={sender.avatar} /><AvatarFallback>{sender.name?.charAt(0) || 'U'}</AvatarFallback></Avatar>}
        <div className={cn(
            "max-w-xs lg:max-w-md p-3 rounded-2xl shadow", 
            isYou ? "bg-primary text-primary-foreground rounded-br-none" : "bg-card rounded-bl-none"
        )}>
          <p className="text-sm">{msg.message}</p>
          <p className={cn("text-xs mt-1 text-right", isYou ? "text-primary-foreground/70" : "text-muted-foreground")}>
            {formattedTime}
          </p>
        </div>
        {isYou && <Avatar className="w-8 h-8"><AvatarImage src={sender.avatar} /><AvatarFallback>Y</AvatarFallback></Avatar>}
      </div>
  );
}


export function ChatInterface() {
  const [newMessage, setNewMessage] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    setMessages(initialMessages);
  }, []);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === "") return;

    const messageData = {
      id: `m${Date.now()}`,
      senderId: currentUser.id,
      receiverId: otherUser.id,
      message: newMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, messageData]);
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
        <p className="text-muted-foreground mt-1">Direct message conversation with {otherUser.name}.</p>
      </header>
      <Card className="flex-1 flex flex-col shadow-lg">
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-[calc(100vh-20rem)] p-4" ref={scrollAreaRef}>
             {messages && messages.length > 0 ? (
                <div className="space-y-6">
                {messages.map((msg) => (
                    <ChatMessage key={msg.id} msg={msg} currentUserId={currentUser.id} />
                ))}
                </div>
            ) : (
                <div className="flex h-full items-center justify-center">
                    <p className="text-muted-foreground">
                        {'No messages yet. Start the conversation!'}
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
            />
            <Button type="submit" size="icon" disabled={!newMessage.trim()}>
              <SendHorizonal className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
