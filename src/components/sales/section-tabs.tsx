"use client";

import type { ReactNode } from "react";
import { ChartNoAxesColumn, List } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const triggerClass =
  "px-3 data-[state=active]:bg-white data-[state=active]:text-primary";

/** Ventas y Comisiones: el trabajo diario en Principal y los rankings en Métricas. */
export function SectionTabs({
  main,
  metrics,
}: {
  main: ReactNode;
  metrics: ReactNode;
}) {
  return (
    <Tabs defaultValue="main" className="gap-6">
      <TabsList>
        <TabsTrigger value="main" className={triggerClass}>
          <List />
          Principal
        </TabsTrigger>
        <TabsTrigger value="metrics" className={triggerClass}>
          <ChartNoAxesColumn />
          Métricas
        </TabsTrigger>
      </TabsList>
      <TabsContent value="main" className="flex min-w-0 flex-col gap-6">
        {main}
      </TabsContent>
      <TabsContent value="metrics" className="max-w-3xl">
        {metrics}
      </TabsContent>
    </Tabs>
  );
}
