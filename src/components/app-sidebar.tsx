
"use client";

import * as React from "react";

import { useWorkspaceStore } from "@/store/workspace.store";
import { NavMain } from "@/components/nav-main";
import Logo from "@/assets/logoytl.png"
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import { NavCourses } from "./nav-courses";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  FolderTree,
  Users,
  Settings,
  HelpCircle,
  Megaphone,
  File,
  Link2,
  Link2Icon,
  Calendar1,
  BadgeDollarSign,
  Percent,
  MessageCircleMore,
  MessagesSquare,
  Package,
  Clock,
  ShieldCheck,
  KanbanSquare,
  HandCoins,
  Handshake,
  FileText,
  SquareTerminal,
  BriefcaseBusiness,
  Contact,
  Ticket,
  BarChart3,
  GraduationCap,
  ClipboardList,
  FileQuestion,
  Award,
  ListChecks,
} from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import Image from "next/image";
import { NavBussines } from "./nav-bussines";

const getInitials = (name?: string) => {
  if (!name) return "WS"; // Por defecto si no hay nombre
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
};

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { workspace, hasPermission } = useWorkspaceStore();
  const user = useAuthStore((state) => state.user);

  const { setOpen, isMobile } = useSidebar();


  const rawNavMain = [
    {
      title: "Dashboard",
      url: workspace ? `/dashboard/${workspace.uid}` : "#",
      icon: LayoutDashboard,
      requiredPermission: "view_dashboard",
    },
    {
      title: "Reportes",
      url: workspace ? `/dashboard/${workspace.uid}/reporting` : "#",
      icon: BarChart3,
      // requiredPermission: "view_reports", // Opcional: Agrega un permiso si lo necesitas
    },
    {
      title: "Analíticas Redes",
      url: workspace ? `/dashboard/${workspace.uid}/analytics/meta` : "#",
      icon: BarChart3,
      requiredPermission: "view_dashboard",
    },
     {
      title: "Proyectos",
      url: workspace ? `/dashboard/${workspace.uid}/projects-v1`:"#",
      icon: ListChecks,
     
    },
    {
      title: "Planeaciones",
      url: workspace ? `/dashboard/${workspace.uid}/content-planning` : "#",
      icon: Megaphone, 
    },
    {
      title: "Clientes",
      url: workspace ? `/dashboard/${workspace.uid}/customers` : "#",
      icon: Contact,
      requiredPermission: "view_customers",
    },
    {
      title: "Eventos",
      url: workspace ? `/dashboard/${workspace.uid}/events` : "#",
      icon: Ticket,
      requiredPermission: "view_calendar",
    },
    {
      title: "Calendario",
      url: workspace ? `/dashboard/${workspace.uid}/calendar` : "#",
      icon: Calendar1,
      requiredPermission: "view_calendar",
    },
    {
      title: "Avisos",
      url: workspace ? `/dashboard/${workspace.uid}/notices` : "#",
      icon: Megaphone,
      requiredPermission: "view_notices",
    },
    {
      title: "Pipeline de Servicios",
      url: workspace ? `/dashboard/${workspace.uid}/service-orders` : "#",
      icon: KanbanSquare,
    },

    {
      title: "Links",
      url: workspace ? `/dashboard/${workspace.uid}/links` : "#",
      icon: Link2Icon,
      requiredPermission: "view_company_links",
    },

    {
      title: "Archivos",
      url: workspace ? `/dashboard/${workspace.uid}/resources` : "#",
      icon: File,
      requiredPermission: "view_documents",
    },
    {
      title: "Equipo",
      url: workspace ? `/dashboard/${workspace.uid}/team` : "#",
      icon: Users,
      requiredPermission: "view_users",
    },

    {
      title: "Control de Tiempo",
      url: workspace ? `/dashboard/${workspace.uid}/time-tracking` : "#",
      icon: Clock,
      requiredPermission: "view_time_tracking",
    },
  ];

  const rawNavBussines = [


    {
      title: "Ventas",
      url: workspace ? `/dashboard/${workspace.uid}/sales` : "#",
      icon: BadgeDollarSign,
      requiredPermission: "view_sales",
    },
    {
      title: "Comisiones",
      url: workspace ? `/dashboard/${workspace.uid}/commissions` : "#",
      icon: Percent,
      requiredPermission: "view_sales",
    },
    {
      title: "Vendedores",
      url: workspace ? `/dashboard/${workspace.uid}/partners` : "#",
      icon: HandCoins,
      requiredPermission: "view_sales",
    },
    {
      title: "Aliados",
      url: workspace ? `/dashboard/${workspace.uid}/allies` : "#",
      icon: Handshake,
      requiredPermission: "view_allies",
    },
    {
      title: "Servicios",
      url: workspace ? `/dashboard/${workspace.uid}/services` : "#",
      icon: Package,
      requiredPermission: "view_services",
    },
    {
      title: "Seguros",
      url: workspace ? `/dashboard/${workspace.uid}/insurance` : "#",
      icon: ShieldCheck, // Icono de protección/seguro
    },
    {
      title: "Prestamos",
      url: workspace ? `/dashboard/${workspace.uid}/loans` : "#",
      icon: FileText,
    },
    {
      title: "Mapeo de Enlaces",
      url: workspace ? `/dashboard/${workspace.uid}/link-mappings` : "#",
      icon: Link2,
      requiredPermission: "view_payment_links",
    },

  ];

  const rawNavSecondary = [
    {
      title: "Configuración",
      url: workspace ? `/dashboard/${workspace.uid}/settings` : "#",
      icon: Settings,
      // Si quieres que solo admins vean Configuración, le pones manage_users o similar.
      // Si no pones requiredPermission, todos lo verán.
      requiredPermission: "manage_users",
    },
    {
      title: "Ayuda",
      url: "#",
      icon: HelpCircle,
      // Al no tener requiredPermission, siempre se mostrará
    },
  ];

  const rawNavCourses = [
    {
      title: "Comunidad",
      url: workspace ? `/dashboard/${workspace.uid}/community` : "#",
      icon: MessagesSquare,
      requiredPermission: "view_community",
    },
    {
      title: "Cursos",
      url: workspace ? `/dashboard/${workspace.uid}/courses` : "#",
      icon: GraduationCap,
     requiredPermission: "manage_courses",
    },
    {
      title: "Estudiantes",
      url: workspace ? `/dashboard/${workspace.uid}/students` : "#",
      icon: Users,
     requiredPermission: "manage_courses",
    },
    {
      title: "Inscripciones",
      url: workspace ? `/dashboard/${workspace.uid}/enrollments` : "#",
      icon: ClipboardList,
       requiredPermission: "manage_courses",
    },
    {
      title: "Evaluaciones",
      url: workspace ? `/dashboard/${workspace.uid}/quizzes` : "#",
      icon: FileQuestion,
     requiredPermission: "manage_courses",
    },
    {
      title: "Certificados",
      url: workspace ? `/dashboard/${workspace.uid}/certificates` : "#",
      icon: Award,
       requiredPermission: "manage_courses",
    },
  ];

  const navMain = rawNavMain.filter(
    (item) =>
      !item.requiredPermission || hasPermission(item.requiredPermission),
  );

  const navSecondary = rawNavSecondary.filter(
    (item) =>
      !item.requiredPermission || hasPermission(item.requiredPermission),
  );

  const navBussines = rawNavBussines.filter(
    (item) =>
      !item.requiredPermission || hasPermission(item.requiredPermission),
  );

  const navCourses = rawNavCourses.filter(
    (item) => !item.requiredPermission || hasPermission(item.requiredPermission),
  );

  const handleMouseEnter = () => {
    // Si estamos en móvil, no queremos este comportamiento de hover
    if (!isMobile) {
      setOpen(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile) {
      setOpen(false);
    }
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="h-full"
    >

      <Sidebar collapsible="icon"  {...props}>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <Link
                href={`/dashboard/${workspace?.uid}`}
                className="flex items-center justify-center py-2 overflow-hidden"
              >
                {/* ✅ LOGO COMPLETO: Se muestra expandido, se oculta cuando el sidebar está colapsado */}
                <div className="flex items-center justify-center group-data-[collapsible=icon]:hidden">
                  <Image src={Logo} width={160} alt="YEL GROUP" priority />
                </div>

                {/* ✅ INICIALES / LOGO REDUCIDO: Se muestra EXCLUSIVAMENTE cuando está colapsado */}
                <span className="hidden group-data-[collapsible=icon]:flex items-center justify-center h-10 w-10 font-black text-pink-600  text-lg tracking-wider ">
                  YG
                </span>
              </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarSeparator ></SidebarSeparator>
        <SidebarContent className=" text-xl font-semibold">
          {/* Renderizamos los arreglos ya filtrados */}
          <NavMain items={navMain} />
          <NavBussines items={navBussines}></NavBussines>
          <NavCourses items={navCourses} />
          <NavSecondary items={navSecondary} className="mt-auto" />
        </SidebarContent>

        <SidebarFooter></SidebarFooter>
      </Sidebar>
    </div>
  );
}
