"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Plus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Interest {
  id: string;
  name: string;
  description: string | null;
}

interface UserInterest {
  interest_id: string;
  interests: Interest;
}

export function InterestsManager({ userId, initialInterests }: { userId: string; initialInterests: UserInterest[] }) {
  const [selectedInterests, setSelectedInterests] = useState<UserInterest[]>(initialInterests);
  const [allInterests, setAllInterests] = useState<Interest[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    loadAllInterests();
  }, []);

  const loadAllInterests = async () => {
    const { data } = await supabase
      .from("interests")
      .select("*")
      .order("name");
    if (data) setAllInterests(data);
  };

  const addInterest = async (interest: Interest) => {
    const { error } = await supabase
      .from("user_interests")
      .insert({ user_id: userId, interest_id: interest.id });

    if (!error) {
      setSelectedInterests([...selectedInterests, { interest_id: interest.id, interests: interest }]);
    }
  };

  const removeInterest = async (interestId: string) => {
    const { error } = await supabase
      .from("user_interests")
      .delete()
      .eq("user_id", userId)
      .eq("interest_id", interestId);

    if (!error) {
      setSelectedInterests(selectedInterests.filter(i => i.interest_id !== interestId));
    }
  };

  const selectedInterestIds = selectedInterests.map(i => i.interest_id);
  const availableInterests = allInterests.filter(i => !selectedInterestIds.includes(i.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {selectedInterests.length === 0 ? (
          <p className="text-sm text-muted-foreground">No interests selected yet</p>
        ) : (
          selectedInterests.map((userInterest) => (
            <Badge key={userInterest.interest_id} variant="secondary" className="gap-1">
              {userInterest.interests.name}
              <button
                onClick={() => removeInterest(userInterest.interest_id)}
                className="ml-1 hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))
        )}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Add Interests
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Interests</DialogTitle>
            <DialogDescription>
              Select interests to personalize your experience
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-2">
              {availableInterests.map((interest) => (
                <div
                  key={interest.id}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent cursor-pointer"
                  onClick={() => {
                    addInterest(interest);
                    if (availableInterests.length === 1) setIsOpen(false);
                  }}
                >
                  <div>
                    <p className="font-medium">{interest.name}</p>
                    {interest.description && (
                      <p className="text-sm text-muted-foreground">{interest.description}</p>
                    )}
                  </div>
                  <Plus className="h-4 w-4 text-muted-foreground" />
                </div>
              ))}
              {availableInterests.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  All interests added!
                </p>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
