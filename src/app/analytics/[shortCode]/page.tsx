"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import React from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
  shortCode: string
): Promise<AnalyticsResponse> => {
  const res = await fetch(`/api/analytics/${shortCode}`);
  if (!res.ok) {
    throw new Error("Failed to fetch analytics");
  }
  return res.json();
};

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
    return (
      <div className="container mx-auto p-4">
        <p>Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <p>Error loading analytics. The link may not exist or you may not have permission to view it.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Analytics for /{data?.url.shortCode}</h1>
        <p className="text-gray-500 truncate">
          <span className="font-semibold">Original URL:</span> {data?.url.longUrl}
        </p>
        <p className="text-lg">
          <span className="font-semibold">Total Clicks:</span> {data?.analytics.length}
        </p>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableCaption>A list of the most recent clicks for your link.</TableCaption>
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
                <TableCell>{click.timestamp ? new Date(click.timestamp).toLocaleString() : 'N/A'}</TableCell>
                <TableCell>{click.countryCode || 'N/A'}</TableCell>
                <TableCell className="truncate max-w-xs">{click.referrer || 'N/A'}</TableCell>
                <TableCell className="truncate max-w-xs">{click.userAgent || 'N/A'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AnalyticsPage;

