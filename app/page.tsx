import { Button } from "@/components/ui/button";
import { BookOpen, Calendar, FileText, Users, Briefcase, GraduationCap } from 'lucide-react';
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center px-6 py-24 md:py-32 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="max-w-4xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-700">
            <GraduationCap className="h-4 w-4" />
            Institute Resource Hub
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-balance leading-tight">
            Your Gateway to Academic Resources
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
            Discover events, workshops, documents, and opportunities tailored to your interests.
            Connect with the right people and resources to advance your academic journey.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button asChild size="lg" className="min-w-40">
              <Link href="/auth/sign-up">Get Started</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="min-w-40">
              <Link href="/auth/login">Login</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-16 md:py-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-balance">
              Everything You Need in One Place
            </h2>
            <p className="text-muted-foreground text-lg text-balance max-w-2xl mx-auto">
              Access a comprehensive collection of academic resources, all personalized to your interests
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-lg border bg-card hover:shadow-md transition-shadow">
              <div className="rounded-full bg-blue-100 p-3">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-lg">Events & Workshops</h3>
              <p className="text-sm text-muted-foreground">
                Discover upcoming events and workshops aligned with your academic interests
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-lg border bg-card hover:shadow-md transition-shadow">
              <div className="rounded-full bg-green-100 p-3">
                <FileText className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-lg">Documents</h3>
              <p className="text-sm text-muted-foreground">
                Access study materials, guides, and resources curated for your field
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-lg border bg-card hover:shadow-md transition-shadow">
              <div className="rounded-full bg-purple-100 p-3">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-lg">Contacts</h3>
              <p className="text-sm text-muted-foreground">
                Connect with faculty, advisors, and experts in your areas of interest
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-lg border bg-card hover:shadow-md transition-shadow">
              <div className="rounded-full bg-orange-100 p-3">
                <Briefcase className="h-6 w-6 text-orange-600" />
              </div>
              <h3 className="font-semibold text-lg">Projects</h3>
              <p className="text-sm text-muted-foreground">
                Explore ongoing research projects and collaboration opportunities
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-lg border bg-card hover:shadow-md transition-shadow">
              <div className="rounded-full bg-pink-100 p-3">
                <BookOpen className="h-6 w-6 text-pink-600" />
              </div>
              <h3 className="font-semibold text-lg">Personalized Recommendations</h3>
              <p className="text-sm text-muted-foreground">
                Get AI-powered suggestions based on your interests and goals
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-3 p-6 rounded-lg border bg-card hover:shadow-md transition-shadow">
              <div className="rounded-full bg-indigo-100 p-3">
                <GraduationCap className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="font-semibold text-lg">Easy Registration</h3>
              <p className="text-sm text-muted-foreground">
                Register for events and workshops with just a few clicks
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-16 md:py-24 bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold text-balance">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-blue-100 text-balance max-w-2xl mx-auto">
            Join our community and unlock access to all the resources you need for academic success
          </p>
          <Button asChild size="lg" variant="secondary" className="min-w-40">
            <Link href="/auth/sign-up">Create Account</Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t">
        <div className="max-w-6xl mx-auto text-center text-sm text-muted-foreground">
          <p>© 2025 Institute Resource Hub. Built for academic excellence.</p>
        </div>
      </footer>
    </div>
  );
}
