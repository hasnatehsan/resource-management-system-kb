import { redirect } from 'next/navigation';
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, FileText, Users, Briefcase, Tag, ArrowLeft, Sparkles } from 'lucide-react';
import Link from "next/link";
import { EventsManager } from "@/components/admin/events-manager";
import { WorkshopsManager } from "@/components/admin/workshops-manager";
import { DocumentsManager } from "@/components/admin/documents-manager";
import { ContactsManager } from "@/components/admin/contacts-manager";
import { ProjectsManager } from "@/components/admin/projects-manager";
import { InterestsAdminManager } from "@/components/admin/interests-admin-manager";

export default async function AdminPage() {
  const supabase = await createClient();

  const { data: { user }, error } = await supabase.auth.getUser();
  
  if (error || !user) {
    redirect("/auth/login");
  }

  // Check if user is admin
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    redirect("/dashboard");
  }

  // Fetch all interests for dropdowns
  const { data: allInterests } = await supabase
    .from("interests")
    .select("*")
    .order("name");

  return (
    <div className="flex min-h-svh flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl">Admin Panel</span>
            </div>
          </div>
          <div className="text-sm">
            <p className="font-medium">{profile.full_name}</p>
            <p className="text-muted-foreground text-xs">Administrator</p>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-balance">Resource Management</h1>
            <p className="text-muted-foreground">
              Create and manage all institute resources
            </p>
          </div>

          <Tabs defaultValue="events" className="space-y-6">
            <TabsList className="grid w-full grid-cols-6">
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
              <TabsTrigger value="interests" className="gap-2">
                <Tag className="h-4 w-4" />
                Interests
              </TabsTrigger>
            </TabsList>

            <TabsContent value="events">
              <EventsManager userId={user.id} allInterests={allInterests || []} />
            </TabsContent>

            <TabsContent value="workshops">
              <WorkshopsManager userId={user.id} allInterests={allInterests || []} />
            </TabsContent>

            <TabsContent value="documents">
              <DocumentsManager userId={user.id} allInterests={allInterests || []} />
            </TabsContent>

            <TabsContent value="contacts">
              <ContactsManager userId={user.id} allInterests={allInterests || []} />
            </TabsContent>

            <TabsContent value="projects">
              <ProjectsManager userId={user.id} allInterests={allInterests || []} />
            </TabsContent>

            <TabsContent value="interests">
              <InterestsAdminManager />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
