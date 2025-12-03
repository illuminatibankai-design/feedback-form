"use client";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, MapPin, Calendar, Ticket } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

const mockEvents = [
    {
        id: "evt1",
        title: "Innovator's Meetup",
        imageUrl: "https://picsum.photos/seed/event1/800/300",
        startTime: { seconds: Math.floor(Date.now() / 1000) + 86400 * 3 }, // 3 days from now
        location: "Virtual"
    },
    {
        id: "evt2",
        title: "Design Thinking Workshop",
        imageUrl: "https://picsum.photos/seed/event2/800/300",
        startTime: { seconds: Math.floor(Date.now() / 1000) + 86400 * 7 }, // 7 days from now
        location: "Community Hall"
    }
];

function EventCard({ event }: { event: any }) {
    const [formattedDate, setFormattedDate] = useState("...");

    useEffect(() => {
        if (event.startTime?.seconds) {
            setFormattedDate(new Date(event.startTime.seconds * 1000).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }));
        }
    }, [event.startTime]);

    return (
        <Card className="overflow-hidden">
            <div className="relative w-full h-40">
                <Image src={event.imageUrl} alt={event.title} layout="fill" objectFit="cover" />
            </div>
            <CardHeader>
                <CardTitle>{event.title}</CardTitle>
                <CardDescription className="flex items-center gap-4 pt-2">
                    <span className="flex items-center gap-2"><Calendar className="w-4 h-4"/>{formattedDate}</span>
                    <span className="flex items-center gap-2"><MapPin className="w-4 h-4"/>{event.location}</span>
                </CardDescription>
            </CardHeader>
            <CardFooter>
                <Button>View Details</Button>
            </CardFooter>
        </Card>
    );
}

export function EventsPage() {
    const [events, setEvents] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simulate fetching events
        setTimeout(() => {
            setEvents(mockEvents);
            setIsLoading(false);
        }, 1000);
    }, []);

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Events</h1>
                    <p className="text-muted-foreground mt-1">Discover and join events.</p>
                </div>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Event
                </Button>
            </header>

            {isLoading ? (
                 <div className="grid gap-6">
                    <Card className="overflow-hidden animate-pulse h-80"><div className="w-full h-40 bg-muted"></div></Card>
                    <Card className="overflow-hidden animate-pulse h-80"><div className="w-full h-40 bg-muted"></div></Card>
                 </div>
            ) : events && events.length > 0 ? (
                <div className="grid gap-6">
                    {events.map(event => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <Ticket className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">No Events Yet</h3>
                    <p className="mt-2 text-sm text-muted-foreground">There are no upcoming events. Check back later!</p>
                </div>
            )}
        </div>
    )
}
