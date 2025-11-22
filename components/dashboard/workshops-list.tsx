"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Check, User } from 'lucide-react';
import { format } from 'date-fns';

interface Workshop {
  id: string;
  title: string;
  description: string;
  instructor: string;
  start_date: string;
  end_date: string;
  location: string;
  capacity: number | null;
  workshop_interests: { interests: { name: string } }[];
  workshop_registrations: { user_id: string }[];
}

interface UserInterest {
  interest_id: string;
  interests: { name: string };
}

export function WorkshopsList({ userId, userInterests }: { userId: string; userInterests: UserInterest[] }) {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadWorkshops();
  }, []);

  const loadWorkshops = async () => {
    const { data } = await supabase
      .from("workshops")
      .select(`
        *,
        workshop_interests (
          interests (name)
        ),
        workshop_registrations (user_id)
      `)
      .gte("start_date", new Date().toISOString())
      .order("start_date", { ascending: true });

    if (data) {
      const userInterestNames = userInterests.map(ui => ui.interests.name);
      const sorted = data.sort((a, b) => {
        const aMatches = a.workshop_interests.some(wi => userInterestNames.includes(wi.interests.name));
        const bMatches = b.workshop_interests.some(wi => userInterestNames.includes(wi.interests.name));
        if (aMatches && !bMatches) return -1;
        if (!aMatches && bMatches) return 1;
        return 0;
      });
      setWorkshops(sorted);
    }
    setLoading(false);
  };

  const toggleRegistration = async (workshopId: string, isRegistered: boolean) => {
    if (isRegistered) {
      await supabase
        .from("workshop_registrations")
        .delete()
        .eq("workshop_id", workshopId)
        .eq("user_id", userId);
    } else {
      await supabase
        .from("workshop_registrations")
        .insert({ workshop_id: workshopId, user_id: userId });
    }
    loadWorkshops();
  };

  const userInterestNames = userInterests.map(ui => ui.interests.name);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading workshops...</div>;
  }

  if (workshops.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No upcoming workshops found
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {workshops.map((workshop) => {
        const isRegistered = workshop.workshop_registrations.some(r => r.user_id === userId);
        const registrationCount = workshop.workshop_registrations.length;
        const isRecommended = workshop.workshop_interests.some(wi => userInterestNames.includes(wi.interests.name));
        
        return (
          <Card key={workshop.id} className={isRecommended ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <CardTitle className="text-lg">{workshop.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{workshop.description}</CardDescription>
                </div>
                {isRecommended && (
                  <Badge variant="default" className="shrink-0">Recommended</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>Instructor: {workshop.instructor}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {format(new Date(workshop.start_date), 'PPP')} - {format(new Date(workshop.end_date), 'PPP')}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{workshop.location}</span>
                </div>
                {workshop.capacity && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{registrationCount} / {workshop.capacity} registered</span>
                  </div>
                )}
              </div>
              
              {workshop.workshop_interests.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {workshop.workshop_interests.map((wi, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {wi.interests.name}
                    </Badge>
                  ))}
                </div>
              )}

              <Button
                onClick={() => toggleRegistration(workshop.id, isRegistered)}
                variant={isRegistered ? "secondary" : "default"}
                className="w-full"
                disabled={!isRegistered && workshop.capacity !== null && registrationCount >= workshop.capacity}
              >
                {isRegistered ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Registered
                  </>
                ) : (
                  'Register for Workshop'
                )}
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
