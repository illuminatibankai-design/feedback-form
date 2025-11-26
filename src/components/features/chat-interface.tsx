"use client";

import { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { SendHorizonal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const getPlaceholderImage = (id: string) => PlaceHolderImages.find(p => p.id === id);
const user1 = { id: "user-avatar-1", name: "You" };
const user2 = { id: "user-avatar-2", name: "Bella" };

const initialMessages = [
    { sender: user2, text: "Hey! I saw your idea for the modular backpack, it's brilliant!", timestamp: "10:30 AM" },
    { sender: user1, text: "Thanks, Bella! I'm glad you liked it. I'm thinking of adding a solar panel module.", timestamp: "10:31 AM" },
    { sender: user2, text: "Wow, that's a game-changer! I'd totally buy that.", timestamp: "10:32 AM" },
];

export function ChatInterface() {
  const [messages, setMessages] = useState(initialMessages);
  const [newMessage, setNewMessage] = useState("");
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === "") return;

    const message = {
      sender: user1,
      text: newMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([...messages, message]);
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
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Chat with Bella</h1>
        <p className="text-muted-foreground mt-1">Direct message conversation.</p>
      </header>
      <Card className="flex-1 flex flex-col shadow-lg">
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
            <div className="space-y-6">
              {messages.map((msg, index) => {
                const isYou = msg.sender.id === user1.id;
                const avatar = getPlaceholderImage(msg.sender.id);
                return (
                  <div key={index} className={cn("flex items-end gap-2", isYou && "justify-end")}>
                    {!isYou && <Avatar className="w-8 h-8"><AvatarImage src={avatar?.imageUrl} /><AvatarFallback>{msg.sender.name.charAt(0)}</AvatarFallback></Avatar>}
                    <div className={cn(
                        "max-w-xs lg:max-w-md p-3 rounded-2xl shadow", 
                        isYou ? "bg-primary text-primary-foreground rounded-br-none" : "bg-card rounded-bl-none"
                    )}>
                      <p className="text-sm">{msg.text}</p>
                      <p className={cn("text-xs mt-1 text-right", isYou ? "text-primary-foreground/70" : "text-muted-foreground")}>{msg.timestamp}</p>
                    </div>
                    {isYou && <Avatar className="w-8 h-8"><AvatarImage src={getPlaceholderImage(user1.id)?.imageUrl} /><AvatarFallback>Y</AvatarFallback></Avatar>}
                  </div>
                );
              })}
            </div>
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
            <Button type="submit" size="icon">
              <SendHorizonal className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
