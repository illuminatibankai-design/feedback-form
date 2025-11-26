
"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useUser, useAuth, useFirestore, setDocumentNonBlocking, signInWithEmailAndPassword } from "@/firebase";
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useSearchParams, useRouter } from "next/navigation";

const GoogleIcon = () => (
    <svg className="h-4 w-4 mr-2" version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
      <g>
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
        <path fill="none" d="M0 0h48v48H0z"></path>
      </g>
    </svg>
);


function LoginForm({ onSwitch }: { onSwitch: () => void }) {
    const auth = useAuth();
    const firestore = useFirestore();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSignIn = (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth) return;
        signInWithEmailAndPassword(auth, email, password);
    };

    const handleGoogleSignIn = async () => {
        if (!auth || !firestore) return;
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;
            const userDocRef = doc(firestore, "users", user.uid);
            const userDoc = await getDoc(userDocRef);

            if (!userDoc.exists()) {
                const userData = {
                    id: user.uid,
                    username: user.displayName,
                    email: user.email,
                    profileImageUrl: user.photoURL,
                };
                // Use await here to ensure profile is created before app proceeds
                await setDoc(userDocRef, userData);
            }
        } catch (error) {
            console.error("Google sign-in error:", error);
        }
    };

    return (
        <div>
            <DialogHeader>
                <DialogTitle className="text-2xl">Welcome Back!</DialogTitle>
                <DialogDescription>Sign in to continue to Ideation Station.</DialogDescription>
            </DialogHeader>
            <div className="py-6">
                <form onSubmit={handleSignIn} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    <Button type="submit" className="w-full">Sign In</Button>
                </form>
                <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                        <Separator />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                    </div>
                </div>
                <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
                    <GoogleIcon />
                    Sign in with Google
                </Button>
            </div>
            <p className="text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Button variant="link" className="p-0 h-auto" onClick={onSwitch}>
                    Sign up
                </Button>
            </p>
        </div>
    );
}

function SignUpForm({ onSwitch }: { onSwitch: () => void }) {
    const auth = useAuth();
    const firestore = useFirestore();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth || !firestore) return;
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            const displayName = username || email.split('@')[0];
            const photoURL = `https://api.dicebear.com/8.x/lorelei/svg?seed=${user.uid}`;

            await updateProfile(user, { displayName, photoURL });

            const userDocRef = doc(firestore, "users", user.uid);
            const userData = {
                id: user.uid,
                username: displayName,
                email: user.email,
                profileImageUrl: photoURL,
            };
            await setDoc(userDocRef, userData);

        } catch (error) {
            console.error("Error signing up:", error);
        }
    };

     const handleGoogleSignIn = async () => {
        if (!auth || !firestore) return;
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;
            const userDocRef = doc(firestore, "users", user.uid);
            const userDoc = await getDoc(userDocRef);

            if (!userDoc.exists()) {
                const userData = {
                    id: user.uid,
                    username: user.displayName,
                    email: user.email,
                    profileImageUrl: user.photoURL,
                };
                await setDoc(userDocRef, userData);
            }
        } catch (error) {
            console.error("Google sign-up error:", error);
        }
    };

    return (
        <div>
            <DialogHeader>
                <DialogTitle className="text-2xl">Create an Account</DialogTitle>
                <DialogDescription>Join the community to share your ideas.</DialogDescription>
            </DialogHeader>
            <div className="py-6">
                <form onSubmit={handleSignUp} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="username">Username (Optional)</Label>
                        <Input id="username" placeholder="yourusername" value={username} onChange={(e) => setUsername(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    <Button type="submit" className="w-full">Create Account</Button>
                </form>
                <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                        <Separator />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                    </div>
                </div>
                 <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
                    <GoogleIcon />
                    Sign up with Google
                </Button>
            </div>
            <p className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Button variant="link" className="p-0 h-auto" onClick={onSwitch}>
                    Sign in
                </Button>
            </p>
        </div>
    );
}

export function AuthModal() {
    const { user } = useUser();
    const searchParams = useSearchParams();
    const router = useRouter();
    const showAuth = searchParams.get('auth');
    const [isLogin, setIsLogin] = useState(showAuth !== 'signup');

    useEffect(() => {
        setIsLogin(showAuth !== 'signup');
    }, [showAuth]);

    const handleOpenChange = (open: boolean) => {
        if (!open || user) {
            const newPath = window.location.pathname;
            router.replace(newPath, { scroll: false });
        }
    };

    if (user) {
        return null;
    }

    return (
        <Dialog open={!!showAuth} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-md">
                {isLogin ? <LoginForm onSwitch={() => setIsLogin(false)} /> : <SignUpForm onSwitch={() => setIsLogin(true)} />}
            </DialogContent>
        </Dialog>
    );
}
