
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Rocket, UploadCloud, CheckCircle, X } from "lucide-react";
import { useState, ChangeEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/firebase";
import { getFirestore, collection, serverTimestamp, addDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { initializeApp, getApps } from "firebase/app";
import { firebaseConfig } from "@/firebase/config";

const listStartupSchema = z.object({
  name: z.string().min(2, { message: "Startup name must be at least 2 characters." }),
  website: z.string().url({ message: "Please enter a valid URL for the website." }),
  description: z.string().min(20, { message: "Description must be at least 20 characters." }),
});

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const firestore = getFirestore(app);
const storage = getStorage(app);


export function ListStartupForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const { user } = useUser();
  const router = useRouter();

  const form = useForm<z.infer<typeof listStartupSchema>>({
    resolver: zodResolver(listStartupSchema),
    defaultValues: {
      name: "",
      website: "",
      description: "",
    },
  });

  const handleLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Logo image must be smaller than 2MB.",
        });
        return;
      }
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };
  
  const removeLogo = () => {
    setLogoFile(null);
    if(logoPreview) {
        URL.revokeObjectURL(logoPreview);
        setLogoPreview(null);
    }
  }

  async function onSubmit(values: z.infer<typeof listStartupSchema>) {
    if (!user) {
      router.push('/?auth=true');
      return;
    }
    if (!logoFile) {
        toast({ variant: "destructive", title: "Logo required", description: "Please upload a logo for your startup." });
        return;
    }

    setIsSubmitting(true);

    try {
        const logoPath = `logos/${user.uid}/${Date.now()}_${logoFile.name}`;
        const storageRef = ref(storage, logoPath);
        const snapshot = await uploadBytes(storageRef, logoFile);
        const logoUrl = await getDownloadURL(snapshot.ref);

        const startupsCollection = collection(firestore, "startups");
        const startupData = {
            ...values,
            authorId: user.uid,
            logoUrl,
            createdAt: serverTimestamp(),
        };

        await addDoc(startupsCollection, startupData);

        toast({
            title: "Startup Listed!",
            description: `${values.name} is now listed. Good luck!`,
            action: <CheckCircle className="text-green-500" />,
        });

        form.reset();
        removeLogo();
        router.push('/'); // Redirect to home or a new startups list page
    } catch (error) {
        console.error("Error listing startup:", error);
        toast({
            variant: "destructive",
            title: "Uh oh! Something went wrong.",
            description: "Could not list your startup. Please try again.",
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
                <Rocket />
                List Your Startup
            </CardTitle>
            <CardDescription>
                Share your startup with the community. Fill out the details below.
            </CardDescription>
        </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Startup Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Ideation Station" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Website URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormItem>
                <FormLabel>Startup Logo</FormLabel>
                <FormControl>
                    <div className="mt-2 flex justify-center rounded-lg border border-dashed border-input px-6 py-10">
                        {logoPreview ? (
                             <div className="relative">
                                <Image src={logoPreview} alt="Logo preview" width={128} height={128} className="h-32 w-32 object-contain rounded-md" />
                                <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full" onClick={removeLogo} disabled={isSubmitting}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ) : (
                            <div className="text-center">
                                <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                                <label htmlFor="logo-upload" className="relative cursor-pointer rounded-md bg-background font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:text-primary/80">
                                    <span>Upload a file</span>
                                    <input id="logo-upload" name="logo-upload" type="file" className="sr-only" onChange={handleLogoChange} accept="image/png, image/jpeg, image/svg+xml" disabled={isSubmitting} />
                                </label>
                                <p className="text-xs leading-5 text-gray-600">PNG, JPG, SVG up to 2MB</p>
                            </div>
                        )}
                    </div>
                </FormControl>
                <FormMessage />
            </FormItem>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Startup Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Tell us what your startup does..." {...field} rows={4} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
              <Rocket className="mr-2 h-4 w-4" />
              {isSubmitting ? "Submitting..." : "List My Startup"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

    