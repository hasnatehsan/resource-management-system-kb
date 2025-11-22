import { redirect } from 'next/navigation';
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, FileText, Users, Briefcase, Settings, LogOut, Sparkles } from 'lucide-react';
import Link from "next/link";
import { EventsList } from "@/components/dashboard/events-list";
import { WorkshopsList } from "@/components/dashboard/workshops-list";
import { DocumentsList } from "@/components/dashboard/documents-list";
import { ContactsList } from "@/components/dashboard/contacts-list";
import { ProjectsList } from "@/components/dashboard/projects-list";
import { InterestsManager } from "@/components/dashboard/interests-manager";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error || !user) {
    redirect("/auth/login");
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Fetch user interests
  const { data: userInterests } = await supabase
    .from("user_interests")
    .select(`
      interest_id,
      interests (
        id,
        name,
        description
      )
    `)
    .eq("user_id", user.id);

  const handleSignOut = async () => {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/auth/login");
  };

  return (
    <div className="flex min-h-svh flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">Resource Hub</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <p className="font-medium">{profile?.full_name}</p>
              <p className="text-muted-foreground text-xs">{profile?.role}</p>
            </div>
            {profile?.role === 'admin' && (
              <Button asChild variant="outline" size="sm">
                <Link href="/admin">
                  <Settings className="h-4 w-4 mr-2" />
                  Admin
                </Link>
              </Button>
            )}
            <form action={handleSignOut}>
              <Button variant="ghost" size="sm" type="submit">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Welcome Section */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-balance">
              Welcome back, {profile?.full_name?.split(' ')[0]}!
            </h1>
            <p className="text-muted-foreground">
              Explore resources tailored to your interests and register for upcoming events
            </p>
          </div>

          {/* Interests Manager */}
          <Card>
            <CardHeader>
              <CardTitle>Your Interests</CardTitle>
              <CardDescription>
                Select your interests to get personalized recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InterestsManager userId={user.id} initialInterests={userInterests || []} />
            </CardContent>
          </Card>

          {/* Resources Tabs */}
          <Tabs defaultValue="events" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="events" className="gap-2">
                <Calendar className="h-4 w-4" />
                Events
              </TabsTrigger>
              <TabsTrigger value="workshops" className="gap-2">
                <Calendar className="h-4 w-4" />
                Workshops
              </TabsTrigger>
              <TabsTrigger value="documents" className="gap-2">
                <FileText className="h-4 w-4" />
                Documents
              </TabsTrigger>
              <TabsTrigger value="contacts" className="gap-2">
                <Users className="h-4 w-4" />
                Contacts
              </TabsTrigger>
              <TabsTrigger value="projects" className="gap-2">
                <Briefcase className="h-4 w-4" />
                Projects
              </TabsTrigger>
            </TabsList>

            <TabsContent value="events" className="space-y-4">
              <EventsList userId={user.id} userInterests={userInterests || []} />
            </TabsContent>

            <TabsContent value="workshops" className="space-y-4">
              <WorkshopsList userId={user.id} userInterests={userInterests || []} />
            </TabsContent>

            <TabsContent value="documents" className="space-y-4">
              <DocumentsList userInterests={userInterests || []} />
            </TabsContent>

            <TabsContent value="contacts" className="space-y-4">
              <ContactsList userInterests={userInterests || []} />
            </TabsContent>

            <TabsContent value="projects" className="space-y-4">
              <ProjectsList userInterests={userInterests || []} />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
