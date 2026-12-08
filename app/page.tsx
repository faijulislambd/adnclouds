import { CalendarClockIcon, SearchIcon } from "lucide-react";
import { AvailabilityChecker } from "@/components/availability-checker";
import { SiteHeader } from "@/components/site-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Tabs defaultValue="expiring" className="gap-6">
          <TabsList className="h-11">
            <TabsTrigger value="expiring" className="px-4">
              <CalendarClockIcon aria-hidden /> Expiring domains
            </TabsTrigger>
            <TabsTrigger value="availability" className="px-4">
              <SearchIcon aria-hidden /> Availability
            </TabsTrigger>
          </TabsList>
          <TabsContent value="expiring">Expiring domains (coming soon)</TabsContent>
          <TabsContent value="availability">
            <AvailabilityChecker />
          </TabsContent>
        </Tabs>
      </main>
    </>
  );
}
