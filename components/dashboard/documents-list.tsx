"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download } from 'lucide-react';

interface Document {
  id: string;
  title: string;
  description: string;
  file_url: string;
  file_type: string;
  file_size: number | null;
  document_interests: { interests: { name: string } }[];
}

interface UserInterest {
  interest_id: string;
  interests: { name: string };
}

export function DocumentsList({ userInterests }: { userInterests: UserInterest[] }) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    const { data } = await supabase
      .from("documents")
      .select(`
        *,
        document_interests (
          interests (name)
        )
      `)
      .order("created_at", { ascending: false });

    if (data) {
      const userInterestNames = userInterests.map(ui => ui.interests.name);
      const sorted = data.sort((a, b) => {
        const aMatches = a.document_interests.some(di => userInterestNames.includes(di.interests.name));
        const bMatches = b.document_interests.some(di => userInterestNames.includes(di.interests.name));
        if (aMatches && !bMatches) return -1;
        if (!aMatches && bMatches) return 1;
        return 0;
      });
      setDocuments(sorted);
    }
    setLoading(false);
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return 'Unknown size';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const userInterestNames = userInterests.map(ui => ui.interests.name);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading documents...</div>;
  }

  if (documents.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No documents found
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {documents.map((doc) => {
        const isRecommended = doc.document_interests.some(di => userInterestNames.includes(di.interests.name));
        
        return (
          <Card key={doc.id} className={isRecommended ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <CardTitle className="text-lg">{doc.title}</CardTitle>
                  </div>
                  <CardDescription className="line-clamp-2">{doc.description}</CardDescription>
                </div>
                {isRecommended && (
                  <Badge variant="default" className="shrink-0">Recommended</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="uppercase font-medium">{doc.file_type}</span>
                <span>•</span>
                <span>{formatFileSize(doc.file_size)}</span>
              </div>
              
              {doc.document_interests.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {doc.document_interests.map((di, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {di.interests.name}
                    </Badge>
                  ))}
                </div>
              )}

              <Button asChild className="w-full">
                <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                  <Download className="h-4 w-4 mr-2" />
                  Download Document
                </a>
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
