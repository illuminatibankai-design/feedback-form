"use client";

import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Lightbulb, BarChart2, Heart, Edit, LogOut, Camera } from "lucide-react";
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { collection, query, where } from "firebase/firestore";
import { IdeaCard } from "./idea-card";
import { PollCard } from "./poll-card";

export function UserProfile() {
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const router = useRouter();
    const firestore = useFirestore();

    const userIdeasRef = useMemoFirebase(() => (user && firestore) ? collection(firestore, 'ideas') : null, [firestore, user]);
    const userIdeasQuery = useMemoFirebase(() => userIdeasRef && user ? query(userIdeasRef, where("authorId", "==", user!.uid)) : null, [userIdeasRef, user]);
    const { data: userPosts } = useCollection(userIdeasQuery);

    const userPollsRef = useMemoFirebase(() => (user && firestore) ? collection(firestore, 'polls') : null, [firestore, user]);
    const userPollsQuery = useMemoFirebase(() => userPollsRef && user ? query(userPollsRef, where("authorId", "==", user!.uid)) : null, [userPollsRef, user]);
    const { data: userPolls } = useCollection(userPollsQuery);

    const userFeedbackRef = useMemoFirebase(() => user && firestore ? collection(firestore, 'users', user.uid, 'feedback') : null, [firestore, user]);
    const { data: userFeedback } = useCollection(userFeedbackRef);


    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/?auth=true');
        }
    }, [user, isUserLoading, router]);

    if (isUserLoading || !user) {
        return <div className="max-w-4xl mx-auto animate-pulse">
            <Card className="shadow-none border-0 rounded-none md:rounded-lg">
                <div className="h-48 md:h-64 bg-muted rounded-t-lg relative"></div>
                <CardContent className="p-4 md:p-6 pt-0">
                    <div className="relative flex justify-between">
                         <div className="relative -mt-12 md:-mt-16 w-24 h-24 md:w-32 md:h-32 rounded-full bg-muted border-4 border-card"></div>
                    </div>
                    <div className="h-8 w-48 bg-muted rounded mt-4"></div>
                    <div className="h-4 w-64 bg-muted rounded mt-2"></div>
                </CardContent>
            </Card>
        </div>
    }

    const handleSignOut = async () => {
        if (auth) {
            await auth.signOut();
            router.push('/');
        }
    };
    
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card className="overflow-hidden shadow-none border-0 md:border md:rounded-lg">
                <CardHeader className="p-0">
                    <div className="relative h-48 md:h-64 bg-muted">
                        <Image src="https://picsum.photos/seed/cover/1200/400" alt="Cover photo" fill className="object-cover" data-ai-hint="sky clouds" />
                         <Button variant="secondary" size="sm" className="absolute bottom-4 right-4">
                            <Camera className="w-4 h-4 mr-2" />
                            Edit cover photo
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-4 md:p-6 pt-0">
                   <div className="relative flex flex-col sm:flex-row justify-between">
                        <div className="flex items-end gap-4">
                             <div className="relative -mt-12 md:-mt-16 w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-card shrink-0">
                                <Avatar className="w-full h-full">
                                    {user.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />}
                                    <AvatarFallback className="text-4xl">{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
                                </Avatar>
                            </div>
                            <div className="py-2">
                                <h1 className="text-2xl font-bold">{user.displayName}</h1>
                                <p className="text-muted-foreground">{user.email}</p>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-4 sm:mt-0 sm:ml-auto items-end pb-2">
                            <Button>
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Profile
                            </Button>
                            <Button variant="outline" onClick={handleSignOut}>
                                <LogOut className="w-4 h-4" />
                            </Button>
                        </div>
                   </div>
                </CardContent>
            </Card>

            <div className="bg-card border-y md:border md:rounded-lg">
                <Tabs defaultValue="posts" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 bg-transparent px-4 border-b rounded-none">
                        <TabsTrigger value="posts" className="rounded-none data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent">
                            <Lightbulb className="w-4 h-4 mr-2" />Posts</TabsTrigger>
                        <TabsTrigger value="polls" className="rounded-none data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent">
                            <BarChart2 className="w-4 h-4 mr-2" />Polls</TabsTrigger>
                        <TabsTrigger value="feedback" className="rounded-none data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent">
                            <Heart className="w-4 h-4 mr-2" />Feedback</TabsTrigger>
                    </TabsList>

                    <TabsContent value="posts" className="mt-0 p-4">
                        <div className="grid gap-6 md:grid-cols-2">
                            {userPosts?.map(post => (
                            <IdeaCard key={post.id} idea={{ ...post, author: { displayName: user.displayName, profileImageUrl: user.photoURL } }} />
                            ))}
                             {userPosts?.length === 0 && <p className="text-muted-foreground col-span-2 text-center py-8">No posts yet.</p>}
                        </div>
                    </TabsContent>

                    <TabsContent value="polls" className="mt-0 p-4">
                        <div className="grid gap-8">
                            {userPolls?.map(poll => (
                                <PollCard key={poll.id} poll={{ ...poll, author: user }} />
                            ))}
                             {userPolls?.length === 0 && <p className="text-muted-foreground text-center py-8">No polls yet.</p>}
                        </div>
                    </TabsContent>

                    <TabsContent value="feedback" className="mt-0 p-4">
                        <div className="space-y-4">
                            {userFeedback?.map(fb => (
                                <Card key={fb.id} className="p-4">
                                    <p className="font-semibold text-primary">{fb.companyName}</p>
                                    <p className="text-muted-foreground text-sm mt-1">"{fb.message}"</p>
                                </Card>
                            ))}
                             {userFeedback?.length === 0 && <p className="text-muted-foreground text-center py-8">No feedback submitted yet.</p>}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
