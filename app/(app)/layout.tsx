import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import AppSidebar from "@/components/app-sidebar"
import UserNav from "@/components/user-nav"
import TaiFigure from "@/components/tai/tai-figure"
import Link from "next/link"

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <TooltipProvider>
      {/* h-svh (not min-h) bounds the app to the viewport; pages scroll inside the content wrapper. */}
      <SidebarProvider className="h-svh">
        <AppSidebar />
        <SidebarInset className="min-h-0 overflow-hidden">
          <header className="relative flex h-12 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger />
            {/* Phones: the sidebar is a drawer, so the brand sits in the bar. */}
            <Link
              href="/dashboard"
              aria-label="Ebistai, ir al dashboard"
              className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2 md:hidden"
            >
              <TaiFigure
                pose="neutral"
                outlined={false}
                tight
                idle="blink"
                className="w-7"
              />
              <span className="text-xl font-bold tracking-tight">Ebistai</span>
            </Link>
            <div className="ml-auto">
              <UserNav />
            </div>
          </header>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
