"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users } from 'lucide-react';
import { format } from 'date-fns';

interface Project {
  id: string;
  title: string;
  description: string;
  status: string;
  start_date: string;
  end_date: string | null;
  team_size: number | null;
  project_interests: { interests: { name: string } }[];
}

interface UserInterest {
  interest_id: string;
  interests: { name: string };
}

export function ProjectsList({ userInterests }: { userInterests: UserInterest[] }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    const { data } = await supabase
      .from("projects")
      .select(`
        *,
        project_interests (
          interests (name)
        )
      `)
      .order("start_date", { ascending: false });

    if (data) {
      const userInterestNames = userInterests.map(ui => ui.interests.name);
      const sorted = data.sort((a, b) => {
        const aMatches = a.project_interests.some(pi => userInterestNames.includes(pi.interests.name));
        const bMatches = b.project_interests.some(pi => userInterestNames.includes(pi.interests.name));
        if (aMatches && !bMatches) return -1;
        if (!aMatches && bMatches) return 1;
        return 0;
      });
      setProjects(sorted);
    }
    setLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700 border-green-200';
      case 'completed': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'archived': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const userInterestNames = userInterests.map(ui => ui.interests.name);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading projects...</div>;
  }

  if (projects.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No projects found
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {projects.map((project) => {
        const isRecommended = project.project_interests.some(pi => userInterestNames.includes(pi.interests.name));
        
        return (
          <Card key={project.id} className={isRecommended ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <CardTitle className="text-lg">{project.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{project.description}</CardDescription>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  {isRecommended && <Badge variant="default">Recommended</Badge>}
                  <Badge className={getStatusColor(project.status)}>
                    {project.status}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Started: {format(new Date(project.start_date), 'PPP')}
                  </span>
                </div>
                {project.end_date && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>
                      Ended: {format(new Date(project.end_date), 'PPP')}
                    </span>
                  </div>
                )}
                {project.team_size && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>Team size: {project.team_size}</span>
                  </div>
                )}
              </div>
              
              {project.project_interests.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {project.project_interests.map((pi, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {pi.interests.name}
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
