"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2 } from 'lucide-react';

interface Interest {
  id: string;
  name: string;
  description: string | null;
}

export function InterestsAdminManager() {
  const [interests, setInterests] = useState<Interest[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const supabase = createClient();

  useEffect(() => {
    loadInterests();
  }, []);

  const loadInterests = async () => {
    const { data } = await supabase
      .from("interests")
      .select("*")
      .order("name");
    if (data) setInterests(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { error } = await supabase
      .from("interests")
      .insert({
        name: formData.name,
        description: formData.description || null,
      });

    if (!error) {
      setFormData({ name: "", description: "" });
      setIsAdding(false);
      loadInterests();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from("interests").delete().eq("id", id);
    loadInterests();
  };

  return (
    <div className="space-y-6">
      {!isAdding ? (
        <Button onClick={() => setIsAdding(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Interest
        </Button>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Add New Interest</CardTitle>
            <CardDescription>Create a new interest category</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit">Create Interest</Button>
                <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {interests.map((interest) => (
          <Card key={interest.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{interest.name}</CardTitle>
                  {interest.description && (
                    <CardDescription>{interest.description}</CardDescription>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(interest.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
