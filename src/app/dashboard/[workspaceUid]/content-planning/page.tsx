"use client";

import React from "react";
import { useWorkspaceStore } from "@/store/workspace.store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ContentPlanningPage() {
  const { workspace } = useWorkspaceStore();

  return (
    <div className="flex flex-col w-full h-full min-h-screen p-6 bg-background">
      <Tabs defaultValue="plan" className="flex-1 w-full">
        <TabsList>
          <TabsTrigger value="plan">Plan Diciembre - Enero 2027</TabsTrigger>
          <TabsTrigger value="cierres">Cierres YEL 2026</TabsTrigger>
        </TabsList>

        <TabsContent value="plan">
          {/* Contenedor del Iframe */}
          <div className="w-full bg-white border rounded-xl shadow-sm overflow-hidden">
            <iframe
              src="/plan-diciembre-enero-2027.html"
              className="w-full h-[85vh]"
              title="Módulo de Planeaciones de Contenido"
              frameBorder="0"
              allowFullScreen
            />
          </div>
        </TabsContent>

        <TabsContent value="cierres">
          <div className="w-full bg-white border rounded-xl shadow-sm overflow-hidden">
            <iframe
              src="/Cierres_YEL_2026.html"
              className="w-full h-[85vh]"
              title="Cierres YEL 2026"
              frameBorder="0"
              allowFullScreen
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
