"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { FileImage, Video, Smile, X } from "lucide-react";
import { useState, ChangeEvent, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const formSchema = z.object({
  description: z.string().min(1, { message: "Description cannot be empty." }),
});

export function NewPostForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
    },
  });

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      const validFiles = selectedFiles.filter(file => file.type.startsWith("image/") || file.type.startsWith("video/"));
      setFiles(prev => [...prev, ...validFiles]);
      const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file));
      setPreviewUrls(prev => [...prev, ...newPreviewUrls]);
    }
  };

  const removeMedia = (index: number) => {
    URL.revokeObjectURL(previewUrls[index]);
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  }

  const resetFormState = () => {
    form.reset();
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    setFiles([]);
    setPreviewUrls([]);
    if (imageInputRef.current) imageInputRef.current.value = "";
    if (videoInputRef.current) videoInputRef.current.value = "";
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!values.description && files.length === 0) {
      toast({
        variant: "destructive",
        title: "Cannot post",
        description: "Please write something or add a media file.",
      });
      return;
    }

    setIsSubmitting(true);
    
    // Mock submission
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast({
      title: "Success!",
      description: "Your idea has been posted.",
    });

    setIsSubmitting(false);
    resetFormState();
  }

  return (
    <Card className="rounded-lg shadow-sm animate-fade-in-up">
        <CardContent className="p-4">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="flex gap-3">
                        <Avatar>
                            <AvatarFallback>U</AvatarFallback>
                        </Avatar>
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem className="flex-1">
                                    <FormControl>
                                        <Textarea 
                                            placeholder={`What's on your mind?`}
                                            {...field}
                                            rows={2} 
                                            className="bg-muted border-none focus-visible:ring-0 text-base resize-none"
                                            disabled={isSubmitting} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>
                    
                    {previewUrls.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 animate-fade-in">
                            {previewUrls.map((url, index) => {
                                const fileType = files[index].type;
                                return (
                                    <div key={url} className="relative aspect-square">
                                        {fileType.startsWith('image/') ? (
                                            <Image src={url} alt={`Preview ${index}`} fill className="rounded-lg object-cover" />
                                        ) : (
                                            <video src={url} className="rounded-lg object-cover w-full h-full" muted loop />
                                        )}
                                        <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full" onClick={() => removeMedia(index)} disabled={isSubmitting}>
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                )
                            })}
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                        <div className="flex gap-1 text-muted-foreground">
                            <label htmlFor="file-upload" className={`cursor-pointer hover:text-primary transition-colors p-2 rounded-full ${isSubmitting ? 'cursor-not-allowed opacity-50' : ''}`}>
                                <FileImage className="w-5 h-5" />
                                <input id="file-upload" ref={imageInputRef} name="file-upload" type="file" multiple className="sr-only" onChange={handleFileChange} disabled={isSubmitting} accept="image/*" />
                            </label>
                             <label htmlFor="video-upload" className={`cursor-pointer hover:text-primary transition-colors p-2 rounded-full ${isSubmitting ? 'cursor-not-allowed opacity-50' : ''}`}>
                                <Video className="w-5 h-5" />
                                <input id="video-upload" ref={videoInputRef} name="video-upload" type="file" multiple className="sr-only" onChange={handleFileChange} disabled={isSubmitting} accept="video/*" />
                            </label>
                             <button type="button" className={`cursor-pointer hover:text-primary transition-colors p-2 rounded-full ${isSubmitting ? 'cursor-not-allowed opacity-50' : ''}`} disabled>
                                <Smile className="w-5 h-5" />
                            </button>
                        </div>
                        <Button type="submit" disabled={isSubmitting} className="satisfactory-hover">
                             {isSubmitting ? 'Posting...' : 'Post'}
                        </Button>
                    </div>
                </form>
            </Form>
        </CardContent>
    </Card>
  );
}
