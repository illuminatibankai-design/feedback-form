"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { UserPlus, UserX } from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";

export function FriendsPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const friendRequestsRef = useMemoFirebase(() => user && firestore ? collection(firestore, 'users', user.uid, 'friendRequests') : null, [firestore, user]);
  const friendRequestsQuery = useMemoFirebase(() => friendRequestsRef ? query(friendRequestsRef, where("status", "==", "pending")) : null, [friendRequestsRef]);
  const { data: friendRequests, isLoading: isLoadingRequests } = useCollection(friendRequestsQuery);

  const friendsRef = useMemoFirebase(() => user && firestore ? collection(firestore, 'users', user.uid, 'friends') : null, [firestore, user]);
  const { data: friends, isLoading: isLoadingFriends } = useCollection(friendsRef);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Friends</h1>
        <p className="text-muted-foreground mt-1">Manage your connections.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Friend Requests</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoadingRequests ? (
             <p className="text-sm text-muted-foreground">Loading requests...</p>
          ) : friendRequests && friendRequests.length > 0 ? friendRequests.map(request => (
            <div key={request.id} className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar>
                  {/* In a real app, you would fetch the 'from' user's profile */}
                  <AvatarFallback>{request.from.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{request.from}</p>
                  <p className="text-sm text-muted-foreground">Wants to be your friend.</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm">Accept</Button>
                <Button size="sm" variant="outline">Decline</Button>
              </div>
            </div>
          )) : (
            <p className="text-sm text-muted-foreground">No new friend requests.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Friends</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoadingFriends ? (
             <p className="text-sm text-muted-foreground">Loading friends...</p>
          ) : friends && friends.length > 0 ? friends.map(friend => (
            <div key={friend.id} className="flex flex-col items-center text-center p-4 border rounded-lg">
               {/* In a real app, you would fetch the friend's user profile for avatar/name */}
              <Avatar className="w-20 h-20 mb-4">
                <AvatarFallback>{friend.userId.charAt(0)}</AvatarFallback>
              </Avatar>
              <p className="font-semibold">{friend.userId}</p>
              <Button variant="outline" size="sm" className="mt-4">
                <UserX className="w-4 h-4 mr-2" />
                Unfriend
              </Button>
            </div>
          )) : (
             <p className="text-sm text-muted-foreground col-span-full text-center py-8">You haven't added any friends yet.</p>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Add Friends</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground mb-4">You can find and add friends by their username or email.</p>
            <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Find Friends
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
