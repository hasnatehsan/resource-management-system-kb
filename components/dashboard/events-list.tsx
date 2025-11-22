"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users, Check } from 'lucide-react';
import { format } from 'date-fns';

interface Event {
  id: string;
  title: string;
  description: string;
  event_date: string;
  location: string;
  capacity: number | null;
  image_url: string | null;
  event_interests: { interests: { name: string } }[];
  event_registrations: { user_id: string }[];
  _count?: { event_registrations: number };
}

interface UserInterest {
  interest_id: string;
  interests: { name: string };
}

export function EventsList({ userId, userInterests }: { userId: string; userInterests: UserInterest[] }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    const { data } = await supabase
      .from("events")
      .select(`
        *,
        event_interests (
          interests (name)
        ),
        event_registrations (user_id)
      `)
      .gte("event_date", new Date().toISOString())
      .order("event_date", { ascending: true });

    if (data) {
      // Sort by relevance: events matching user interests first
      const userInterestNames = userInterests.map(ui => ui.interests.name);
      const sorted = data.sort((a, b) => {
        const aMatches = a.event_interests.some(ei => userInterestNames.includes(ei.interests.name));
        const bMatches = b.event_interests.some(ei => userInterestNames.includes(ei.interests.name));
        if (aMatches && !bMatches) return -1;
        if (!aMatches && bMatches) return 1;
        return 0;
      });
      setEvents(sorted);
    }
    setLoading(false);
  };

  const toggleRegistration = async (eventId: string, isRegistered: boolean) => {
    if (isRegistered) {
      await supabase
        .from("event_registrations")
        .delete()
        .eq("event_id", eventId)
        .eq("user_id", userId);
    } else {
      await supabase
        .from("event_registrations")
        .insert({ event_id: eventId, user_id: userId });
    }
    loadEvents();
  };

  const userInterestNames = userInterests.map(ui => ui.interests.name);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading events...</div>;
  }

  if (events.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No upcoming events found
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {events.map((event) => {
        const isRegistered = event.event_registrations.some(r => r.user_id === userId);
        const registrationCount = event.event_registrations.length;
        const isRecommended = event.event_interests.some(ei => userInterestNames.includes(ei.interests.name));
        
        return (
          <Card key={event.id} className={isRecommended ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <CardTitle className="text-lg">{event.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{event.description}</CardDescription>
                </div>
                {isRecommended && (
                  <Badge variant="default" className="shrink-0">Recommended</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{format(new Date(event.event_date), 'PPP p')}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{event.location}</span>
                </div>
                {event.capacity && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{registrationCount} / {event.capacity} registered</span>
                  </div>
                )}
              </div>
              
              {event.event_interests.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {event.event_interests.map((ei, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {ei.interests.name}
                    </Badge>
                  ))}
                </div>
              )}

              <Button
                onClick={() => toggleRegistration(event.id, isRegistered)}
                variant={isRegistered ? "secondary" : "default"}
                className="w-full"
                disabled={!isRegistered && event.capacity !== null && registrationCount >= event.capacity}
              >
                {isRegistered ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Registered
                  </>
                ) : (
                  'Register for Event'
                )}
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
