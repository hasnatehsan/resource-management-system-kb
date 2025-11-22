"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Contact {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string | null;
  office_location: string | null;
  office_hours: string | null;
  image_url: string | null;
  contact_interests: { interests: { name: string } }[];
}

interface UserInterest {
  interest_id: string;
  interests: { name: string };
}

export function ContactsList({ userInterests }: { userInterests: UserInterest[] }) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    const { data } = await supabase
      .from("contacts")
      .select(`
        *,
        contact_interests (
          interests (name)
        )
      `)
      .order("name");

    if (data) {
      const userInterestNames = userInterests.map(ui => ui.interests.name);
      const sorted = data.sort((a, b) => {
        const aMatches = a.contact_interests.some(ci => userInterestNames.includes(ci.interests.name));
        const bMatches = b.contact_interests.some(ci => userInterestNames.includes(ci.interests.name));
        if (aMatches && !bMatches) return -1;
        if (!aMatches && bMatches) return 1;
        return 0;
      });
      setContacts(sorted);
    }
    setLoading(false);
  };

  const userInterestNames = userInterests.map(ui => ui.interests.name);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading contacts...</div>;
  }

  if (contacts.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No contacts found
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {contacts.map((contact) => {
        const isRecommended = contact.contact_interests.some(ci => userInterestNames.includes(ci.interests.name));
        const initials = contact.name.split(' ').map(n => n[0]).join('').toUpperCase();
        
        return (
          <Card key={contact.id} className={isRecommended ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-start gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={contact.image_url || undefined} alt={contact.name} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{contact.name}</CardTitle>
                    {isRecommended && <Badge variant="default">Recommended</Badge>}
                  </div>
                  <CardDescription>{contact.role}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <a href={`mailto:${contact.email}`} className="hover:underline">
                    {contact.email}
                  </a>
                </div>
                {contact.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <a href={`tel:${contact.phone}`} className="hover:underline">
                      {contact.phone}
                    </a>
                  </div>
                )}
                {contact.office_location && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{contact.office_location}</span>
                  </div>
                )}
                {contact.office_hours && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{contact.office_hours}</span>
                  </div>
                )}
              </div>
              
              {contact.contact_interests.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {contact.contact_interests.map((ci, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {ci.interests.name}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
