"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Calendar, MapPin, User } from 'lucide-react';
import { format } from 'date-fns';
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

interface Interest {
  id: string;
  name: string;
}

interface Workshop {
  id: string;
  title: string;
  description: string;
  instructor: string;
  start_date: string;
  end_date: string;
  location: string;
  capacity: number | null;
  workshop_interests: { interest_id: string }[];
}

export function WorkshopsManager({ userId, allInterests }: { userId: string; allInterests: Interest[] }) {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    instructor: "",
    start_date: "",
    end_date: "",
    location: "",
    capacity: "",
    selectedInterests: [] as string[],
  });
  const supabase = createClient();

  useEffect(() => {
    loadWorkshops();
  }, []);

  const loadWorkshops = async () => {
    const { data } = await supabase
      .from("workshops")
      .select(`*, workshop_interests(interest_id)`)
      .order("start_date", { ascending: false });
    if (data) setWorkshops(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { data: workshop, error } = await supabase
      .from("workshops")
      .insert({
        title: formData.title,
        description: formData.description,
        instructor: formData.instructor,
        start_date: formData.start_date,
        end_date: formData.end_date,
        location: formData.location,
        capacity: formData.capacity ? parseInt(formData.capacity) : null,
        created_by: userId,
      })
      .select()
      .single();

    if (!error && workshop) {
      if (formData.selectedInterests.length > 0) {
        await supabase
          .from("workshop_interests")
          .insert(
            formData.selectedInterests.map(interestId => ({
              workshop_id: workshop.id,
              interest_id: interestId,
            }))
          );
      }

      setFormData({ title: "", description: "", instructor: "", start_date: "", end_date: "", location: "", capacity: "", selectedInterests: [] });
      setIsAdding(false);
      loadWorkshops();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from("workshops").delete().eq("id", id);
    loadWorkshops();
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
          Add Workshop
        </Button>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Add New Workshop</CardTitle>
            <CardDescription>Create a new workshop for students</CardDescription>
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
                <Label htmlFor="instructor">Instructor</Label>
                <Input
                  id="instructor"
                  value={formData.instructor}
                  onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                  required
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="datetime-local"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="datetime-local"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="capacity">Capacity (Optional)</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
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
                <Button type="submit">Create Workshop</Button>
                <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {workshops.map((workshop) => (
          <Card key={workshop.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{workshop.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{workshop.description}</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(workshop.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Instructor: {workshop.instructor}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>
                  {format(new Date(workshop.start_date), 'PPP')} - {format(new Date(workshop.end_date), 'PPP')}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{workshop.location}</span>
              </div>
              {workshop.capacity && (
                <div className="text-sm text-muted-foreground">
                  Capacity: {workshop.capacity}
                </div>
              )}
              {workshop.workshop_interests.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-2">
                  {workshop.workshop_interests.map((wi, idx) => {
                    const interest = allInterests.find(i => i.id === wi.interest_id);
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
