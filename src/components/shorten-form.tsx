"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { CalendarIcon, Copy, Link as LinkIcon } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import React from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  longUrl: z.string().url({ message: "Please enter a valid URL." }),
  expiresAt: z.date().optional(),
});

type ApiResponse = {
  shortCode: string;
  longUrl: string;
};

export const ShortenForm = () => {
  const queryClient = useQueryClient();
  const [shortUrl, setShortUrl] = React.useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      longUrl: "",
    },
  });

  const createLinkMutation = useMutation<
    ApiResponse,
    Error,
    z.infer<typeof formSchema>
  >({
    mutationFn: (newUrl) => axios.post("/api/urls", newUrl),
    onSuccess: (data) => {
      toast.success("Link shortened successfully!");
      setShortUrl(`${window.location.origin}/r/${data.shortCode}`);
      queryClient.invalidateQueries({ queryKey: ["urls"] });
      form.reset();
    },
    onError: () => {
      toast.error("Failed to shorten link. Please try again.");
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createLinkMutation.mutate(values);
  };

  const copyToClipboard = () => {
    if (shortUrl) {
      navigator.clipboard.writeText(shortUrl);
      toast.success("Copied to clipboard!");
    }
  };

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">Create a New Link</CardTitle>
        <CardDescription>
          Enter a long URL below to create a shortened, shareable link.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="longUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL to Shorten</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/very/long/url/to/shorten"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="expiresAt"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Expiration Date (Optional)</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full md:w-[240px] pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex justify-between pt-6">
            <Button
              type="submit"
              disabled={createLinkMutation.isPending}
              className="w-full"
            >
              {createLinkMutation.isPending ? "Shortening..." : "Shorten Link"}
            </Button>
          </CardFooter>
        </form>
      </Form>
      {shortUrl && (
        <div className="p-4 border-t">
          <div className="p-3 rounded-md bg-muted flex items-center justify-between gap-4">
            <div className="flex items-center space-x-2 overflow-hidden">
              <LinkIcon className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-primary truncate"
              >
                {shortUrl}
              </a>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={copyToClipboard}
              className="flex-shrink-0"
            >
              <Copy className="h-5 w-5" />
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

