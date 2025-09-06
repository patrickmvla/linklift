"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Link2, Trash2, AlertCircle, Link as LinkIcon } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

type Url = {
  shortCode: string;
  longUrl: string;
};

const UrlListSkeleton = () => {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72" />
      </CardHeader>
      <CardContent className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i}>
            <div className="flex items-center justify-between p-4">
              <div className="flex flex-col space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[400px]" />
              </div>
              <Skeleton className="h-10 w-10" />
            </div>
            {i < 2 && <Separator />}
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export const UrlList = () => {
  const queryClient = useQueryClient();

  const {
    data: urls,
    isLoading,
    isError,
  } = useQuery<Url[]>({
    queryKey: ["urls"],
    queryFn: async () => {
      const { data } = await axios.get("/api/urls");
      return data;
    },
  });

  const deleteLinkMutation = useMutation<unknown, Error, string>({
    mutationFn: (shortCode) => axios.delete(`/api/urls/${shortCode}`),
    onSuccess: () => {
      toast.success("Link deleted successfully!");
      queryClient.invalidateQueries({ queryKey: ["urls"] });
    },
    onError: () => {
      toast.error("Failed to delete link. Please try again.");
    },
  });

  const handleDelete = (shortCode: string) => {
    toast("Are you sure you want to delete this link?", {
      action: {
        label: "Delete",
        onClick: () => deleteLinkMutation.mutate(shortCode),
      },
      cancel: {
        label: "Cancel",
        onClick: () => {},
      },
    });
  };

  if (isLoading) {
    return <UrlListSkeleton />;
  }

  const ListContent = () => {
    if (isError) {
      return (
        <div className="text-center text-red-500 py-10 flex flex-col items-center">
          <AlertCircle className="h-8 w-8 mb-2" />
          <p>An error occurred while fetching your links.</p>
        </div>
      );
    }

    if (!urls || urls.length === 0) {
      return (
        <div className="text-center text-muted-foreground py-10 flex flex-col items-center">
          <LinkIcon className="h-8 w-8 mb-2" />
          <p>You havent created any links yet.</p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {urls.map((url, index) => (
          <div key={url.shortCode}>
            <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors rounded-md">
              <Link
                href={`/analytics/${url.shortCode}`}
                className="flex-1 overflow-hidden"
              >
                <div className="flex items-center space-x-2">
                  <Link2 className="h-5 w-5 text-primary flex-shrink-0" />
                  <p className="font-semibold text-lg truncate">{`${window.location.origin}/r/${url.shortCode}`}</p>
                </div>
                <p className="text-sm text-muted-foreground truncate ml-7">
                  {url.longUrl}
                </p>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  handleDelete(url.shortCode);
                }}
                disabled={deleteLinkMutation.isPending}
                className="ml-4"
              >
                <Trash2 className="h-5 w-5" />
              </Button>
            </div>
            {index < urls.length - 1 && <Separator />}
          </div>
        ))}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Links</CardTitle>
        <CardDescription>
          Here is a list of all the links you have shortened. Click on a link to
          view its analytics.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ListContent />
      </CardContent>
    </Card>
  );
};

