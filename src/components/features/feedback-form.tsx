
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Send, CheckCircle, Building, Sparkles, Search, Rocket } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useUser, useFirestore, addDocumentNonBlocking } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import Link from "next/link";

const companies = [
  { name: "Apple", domain: "apple.com" },
  { name: "Google", domain: "google.com" },
  { name: "Microsoft", domain: "microsoft.com" },
  { name: "Amazon", domain: "amazon.com" },
  { name: "Meta", domain: "meta.com" },
  { name: "Tesla", domain: "tesla.com" },
  { name: "Netflix", domain: "netflix.com" },
  { name: "Spotify", domain: "spotify.com" },
  { name: "Nike", domain: "nike.com" },
  { name: "Adidas", domain: "adidas.com" },
  { name: "Coca-Cola", domain: "coca-cola.com" },
  { name: "PepsiCo", domain: "pepsico.com" },
  { name: "McDonald's", domain: "mcdonalds.com" },
  { name: "Starbucks", domain: "starbucks.com" },
  { name: "Disney", domain: "disney.com" },
  { name: "Toyota", domain: "toyota.com" },
  { name: "Mercedes-Benz", domain: "mercedes-benz.com" },
  { name: "BMW", domain: "bmw.com" },
  { name: "Samsung", domain: "samsung.com" },
  { name: "Sony", domain: "sony.com" },
  { name: "Intel", domain: "intel.com" },
  { name: "Nvidia", domain: "nvidia.com" },
  { name: "Adobe", domain: "adobe.com" },
  { name: "Salesforce", domain: "salesforce.com" },
  { name: "Oracle", domain: "oracle.com" },
  { name: "IBM", domain: "ibm.com" },
  { name: "Uber", domain: "uber.com" },
  { name: "Airbnb", domain: "airbnb.com" },
  { name: "Twitter", domain: "x.com" },
  { name: "LinkedIn", domain: "linkedin.com" },
];


const formSchema = z.object({
  companyName: z.string().min(1, { message: "Please select a company." }),
  category: z.string({ required_error: "Please select a category." }),
  message: z.string().min(10, { message: "Feedback must be at least 10 characters." }),
});

export function FeedbackForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: "",
      message: "",
    },
  });

  const handleCompanySelect = (companyName: string) => {
    setSelectedCompany(companyName);
    form.setValue("companyName", companyName, { shouldValidate: true });
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Not authenticated",
        description: "You need to be logged in to submit feedback.",
      });
      router.push('/?auth=true');
      return;
    }
    setIsSubmitting(true);
    
    const feedbackCollection = collection(firestore, "users", user.uid, "feedback");
    try {
      addDocumentNonBlocking(feedbackCollection, {
        ...values,
        authorId: user.uid,
        createdAt: serverTimestamp(),
      });
      
      // Placeholder for future email sending logic
      const companyEmail = `feedback@${companies.find(c => c.name === values.companyName)?.domain}`;
      console.log(`Placeholder: Preparing to send feedback email to ${companyEmail}`);


      toast({
          title: "Feedback Sent!",
          description: `Your feedback for ${values.companyName} has been submitted.`,
          action: <CheckCircle className="text-green-500" />,
      });
      form.reset();
      setSelectedCompany(null);
      router.refresh();
    } catch (error) {
        console.error("Error submitting feedback:", error);
        toast({
            variant: "destructive",
            title: "Uh oh! Something went wrong.",
            description: "Could not submit your feedback. Please try again.",
        });
    } finally {
        setIsSubmitting(false);
    }
  }
  
  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full space-y-8">
      <div className="text-center p-4 rounded-lg bg-gradient-to-r from-primary to-purple-500 text-primary-foreground shadow-lg">
        <h1 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-2">
            <Sparkles className="w-6 h-6"/>
            Feedback Form
        </h1>
        <div className="mt-2">
          <Button asChild variant="secondary" className="bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30">
              <Link href="/list-startup">
                  <Rocket className="mr-2 h-4 w-4" />
                  List Your Startup
              </Link>
          </Button>
        </div>
      </div>
      
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2 text-foreground">
            <Building className="w-5 h-5"/>
            1. Select a Company
        </h2>
        <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
                placeholder="Search for a company..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <Carousel
            opts={{
            align: "start",
            }}
            className="w-full"
        >
            <CarouselContent>
            {filteredCompanies.map((company) => (
                <CarouselItem key={company.name} className="basis-1/3 md:basis-1/4 lg:basis-1/6">
                    <div className="p-1">
                        <Card 
                            className={cn(
                                "overflow-hidden cursor-pointer transition-all duration-300 ease-in-out hover:shadow-primary/40 hover:shadow-lg hover:-translate-y-1",
                                selectedCompany === company.name ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "shadow-md"
                            )}
                            onClick={() => handleCompanySelect(company.name)}
                        >
                        <CardContent className="flex flex-col items-center justify-center aspect-square p-2">
                            <Image
                                src={`https://logo.clearbit.com/${company.domain}`}
                                alt={`${company.name} logo`}
                                width={80}
                                height={80}
                                className="rounded-md object-contain w-16 h-16 md:w-20 md:h-20 p-2"
                                data-ai-hint={`${company.name} logo`}
                            />
                             <p className="mt-2 text-xs md:text-sm font-medium text-center truncate">{company.name}</p>
                        </CardContent>
                        </Card>
                    </div>
                </CarouselItem>
            ))}
            </CarouselContent>
            <CarouselPrevious className="hidden sm:flex" />
            <CarouselNext className="hidden sm:flex" />
        </Carousel>
         {form.formState.errors.companyName && (
            <p className="text-sm font-medium text-destructive px-1">{form.formState.errors.companyName.message}</p>
          )}
      </div>

      {selectedCompany && (
        <Card className="shadow-lg animate-in fade-in-50 slide-in-from-bottom-10 duration-500">
            <CardContent className="p-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <h2 className="text-xl font-semibold">2. Write Your Feedback for {selectedCompany}</h2>
                    <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Feedback Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="design">Design & UX</SelectItem>
                                <SelectItem value="quality">Product Quality</SelectItem>
                                <SelectItem value="pricing">Pricing</SelectItem>
                                <SelectItem value="customer-service">Customer Service</SelectItem>
                                <SelectItem value="feature-request">New Feature Request</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Your Brilliant Idea</FormLabel>
                            <FormControl>
                            <Textarea placeholder={`What's your idea to improve ${selectedCompany}?`} {...field} rows={6} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                        <Send className="mr-2 h-4 w-4" />
                        {isSubmitting ? 'Sending...' : 'Send Feedback'}
                    </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
      )}
    </div>
  );
}

    