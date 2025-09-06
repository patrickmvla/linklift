"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Link as LinkIcon, MousePointerClick } from "lucide-react";
import { useParams } from "next/navigation";
import React from "react";

type ClickData = {
  id: number;
  shortCode: string;
  timestamp: string | null;
  ipHash: string | null;
  userAgent: string | null;
  referrer: string | null;
  countryCode: string | null;
};

type AnalyticsResponse = {
  url: {
    longUrl: string;
    shortCode: string;
  };
  analytics: ClickData[];
};

const fetchAnalytics = async (
  shortCode: string,
): Promise<AnalyticsResponse> => {
  const res = await fetch(`/api/analytics/${shortCode}`);
  if (!res.ok) {
    throw new Error("Failed to fetch analytics");
  }
  return res.json();
};

const AnalyticsPageSkeleton = () => (
  <div className="container mx-auto p-4 space-y-6">
    <Skeleton className="h-8 w-1/2" />
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/3" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-1/4" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/3" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-3/4" />
        </CardContent>
      </Card>
    </div>
    <Card>
      <TableHeader>
        <TableRow>
          {[...Array(4)].map((_, i) => (
            <TableHead key={i}>
              <Skeleton className="h-5 w-24" />
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...Array(5)].map((_, i) => (
          <TableRow key={i}>
            {[...Array(4)].map((_, j) => (
              <TableCell key={j}>
                <Skeleton className="h-5 w-full" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Card>
  </div>
);

const AnalyticsPage = () => {
  const params = useParams();
  const shortCode = Array.isArray(params.shortCode)
    ? params.shortCode[0]
    : params.shortCode;

  const { data, isLoading, error } = useQuery({
    queryKey: ["analytics", shortCode],
    queryFn: () => fetchAnalytics(shortCode!),
    enabled: !!shortCode,
  });

  if (isLoading) {
    return <AnalyticsPageSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto p-4 text-center text-red-500 py-10 flex flex-col items-center">
        <AlertCircle className="h-8 w-8 mb-2" />
        <p>
          Error loading analytics. The link may not exist or you may not have
          permission to view it.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">
        Analytics for{" "}
        <span className="text-primary">{data?.url.shortCode}</span>
      </h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
            <MousePointerClick className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.analytics.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Original URL</CardTitle>
            <LinkIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-lg font-medium truncate">{data?.url.longUrl}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Clicks</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableCaption>
              A list of the most recent clicks for your link.
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Referrer</TableHead>
                <TableHead>User Agent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.analytics.map((click) => (
                <TableRow key={click.id}>
                  <TableCell>
                    {click.timestamp
                      ? new Date(click.timestamp).toLocaleString()
                      : "N/A"}
                  </TableCell>
                  <TableCell>{click.countryCode || "N/A"}</TableCell>
                  <TableCell className="truncate max-w-xs">
                    {click.referrer || "Direct"}
                  </TableCell>
                  <TableCell className="truncate max-w-xs">
                    {click.userAgent || "N/A"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsPage;

