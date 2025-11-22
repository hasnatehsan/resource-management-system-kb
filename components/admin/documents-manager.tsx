"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, FileText } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

interface Interest {
  id: string;
  name: string;
}

interface Document {
  id: string;
  title: string;
  description: string;
  file_url: string;
  file_type: string;
  file_size: number | null;
  document_interests: { interest_id: string }[];
}

export function DocumentsManager({ userId, allInterests }: { userId: string; allInterests: Interest[] }) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    file_url: "",
    file_type: "",
    selectedInterests: [] as string[],
  });
  const supabase = createClient();

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    const { data } = await supabase
      .from("documents")
      .select(`*, document_interests(interest_id)`)
      .order("created_at", { ascending: false });
    if (data) setDocuments(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { data: document, error } = await supabase
      .from("documents")
      .insert({
        title: formData.title,
        description: formData.description,
        file_url: formData.file_url,
        file_type: formData.file_type,
        file_size: null,
        created_by: userId,
      })
      .select()
      .single();

    if (!error && document) {
      if (formData.selectedInterests.length > 0) {
        await supabase
          .from("document_interests")
          .insert(
            formData.selectedInterests.map(interestId => ({
              document_id: document.id,
              interest_id: interestId,
            }))
          );
      }

      setFormData({ title: "", description: "", file_url: "", file_type: "", selectedInterests: [] });
      setIsAdding(false);
      loadDocuments();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from("documents").delete().eq("id", id);
    loadDocuments();
  };

  const toggleInterest = (interestId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedInterests: prev.selectedInterests.includes(interestId)
        ? prev.selectedInterests.filter(id => id !== interestId)
        : [...prev.selectedInterests, interestId]
    }));
  };

  return (
    <div className="space-y-6">
      {!isAdding ? (
        <Button onClick={() => setIsAdding(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Document
        </Button>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Add New Document</CardTitle>
            <CardDescription>Upload a new resource document</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows={3}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="file_url">File URL</Label>
                <Input
                  id="file_url"
                  type="url"
                  value={formData.file_url}
                  onChange={(e) => setFormData({ ...formData, file_url: e.target.value })}
                  placeholder="https://example.com/document.pdf"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="file_type">File Type</Label>
                <Input
                  id="file_type"
                  value={formData.file_type}
                  onChange={(e) => setFormData({ ...formData, file_type: e.target.value })}
                  placeholder="PDF, DOCX, etc."
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label>Related Interests</Label>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border rounded-md p-3">
                  {allInterests.map((interest) => (
                    <div key={interest.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`interest-${interest.id}`}
                        checked={formData.selectedInterests.includes(interest.id)}
                        onCheckedChange={() => toggleInterest(interest.id)}
                      />
                      <Label htmlFor={`interest-${interest.id}`} className="text-sm cursor-pointer">
                        {interest.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Create Document</Button>
                <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {documents.map((doc) => (
          <Card key={doc.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <CardTitle className="text-lg">{doc.title}</CardTitle>
                  </div>
                  <CardDescription className="line-clamp-2">{doc.description}</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(doc.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm text-muted-foreground">
                Type: <span className="uppercase font-medium">{doc.file_type}</span>
              </div>
              <div className="text-sm text-muted-foreground break-all">
                URL: <a href={doc.file_url} target="_blank" rel="noopener noreferrer" className="underline">{doc.file_url}</a>
              </div>
              {doc.document_interests.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-2">
                  {doc.document_interests.map((di, idx) => {
                    const interest = allInterests.find(i => i.id === di.interest_id);
                    return interest ? (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {interest.name}
                      </Badge>
                    ) : null;
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
