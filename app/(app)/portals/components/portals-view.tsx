"use client"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { usePortals } from "@/hooks/use-portals"
import { getErrorMessage, isConflictError } from "@/lib/api/error-messages"
import {
  stageBadgeConfig,
  statusBadgeConfig,
} from "@/lib/components/badge-config"
import {
  filterPortals,
  filterPortalsByState,
  portalCounts,
  PortalStateFilter,
  sortPortals,
  splitApplications,
} from "@/lib/domain/portal-list"
import { safeHttpUrl } from "@/lib/safe-url"
import { Portal, PortalApplication } from "@/types/portal.types"
import { cn } from "cn"
import { Collapsible } from "@base-ui/react/collapsible"
import { ChevronDown, Globe, Plus, SquareArrowOutUpRight } from "lucide-react"
import Link from "next/link"
import { ReactNode, useRef, useState } from "react"
import DeletePortalDialog from "./delete-portal-dialog"
import PortalDialog from "./portal-dialog"

const LABEL = "font-mono text-xs tracking-wider text-muted-foreground uppercase"

// Eased like the rest of the app; people who ask for less motion get none.
const COLLAPSE_MOTION =
  "duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"

const stateItems: { value: PortalStateFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Activos" },
  { value: "inactive", label: "Inactivos" },
]

interface ApplicationListProps {
  applications: PortalApplication[]
  stateOf: (application: PortalApplication) => ReactNode
}

const ApplicationList = ({ applications, stateOf }: ApplicationListProps) => (
  <ul className="flex flex-col">
    {applications.map((application) => (
      <li key={application.id}>
        <Link
          href={`/job-applications/${application.id}`}
          className="flex min-h-11 items-center justify-between gap-3 text-sm hover:underline"
        >
          <span className="min-w-0 wrap-anywhere">
            <span className="font-medium">{application.jobTitle}</span>
            <span className="text-muted-foreground">
              {" "}
              · {application.company}
            </span>
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {stateOf(application)}
          </span>
        </Link>
      </li>
    ))}
  </ul>
)

interface PortalCardProps {
  portal: Portal
  onEdit: () => void
  onDelete: () => void
}

const PortalCard = ({ portal, onEdit, onDelete }: PortalCardProps) => {
  const url = safeHttpUrl(portal.url)
  const { active, closed } = splitApplications(portal)
  const counts = portalCounts(portal)

  return (
    <section className="flex min-w-0 flex-col gap-3 border border-border bg-card p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold wrap-anywhere">{portal.name}</h2>
        <p className="text-sm wrap-anywhere text-muted-foreground">
          {portal.url}
        </p>
      </div>

      {portal.notes && (
        <p className="bg-muted px-3.5 py-3 text-sm wrap-anywhere whitespace-pre-wrap">
          {portal.notes}
        </p>
      )}

      <div className="flex flex-col gap-1 border-t border-muted pt-3">
        <h3 className={LABEL}>
          {portal.applications.length === 0 ? (
            "Sin postulaciones"
          ) : (
            <>
              <span
                className={cn(
                  counts.hasActive && "font-semibold text-foreground"
                )}
              >
                {counts.active}
              </span>
              {` · ${counts.closed}`}
            </>
          )}
        </h3>
        {portal.applications.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Aún no sigues ninguna aquí.
          </p>
        )}
        {active.length > 0 && (
          <ApplicationList
            applications={active}
            stateOf={(a) => stageBadgeConfig[a.stage].label}
          />
        )}
        {closed.length > 0 && (
          <Collapsible.Root>
            <Collapsible.Trigger className="group flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-muted-foreground">
              Ver cerradas ({closed.length})
              <ChevronDown
                aria-hidden
                className={cn(
                  "size-4 transition-transform group-data-panel-open:rotate-180",
                  COLLAPSE_MOTION
                )}
              />
            </Collapsible.Trigger>
            <Collapsible.Panel
              className={cn(
                "h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
                COLLAPSE_MOTION
              )}
            >
              <ApplicationList
                applications={closed}
                stateOf={(a) => statusBadgeConfig[a.status].label}
              />
            </Collapsible.Panel>
          </Collapsible.Root>
        )}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-muted pt-3">
        {url && (
          <Button
            variant="outline"
            className="h-11 px-4 text-sm"
            nativeButton={false}
            render={<a href={url} target="_blank" rel="noopener noreferrer" />}
          >
            <SquareArrowOutUpRight /> Abrir portal
          </Button>
        )}
        <Button variant="ghost" className="h-11 px-4 text-sm" onClick={onEdit}>
          Editar
        </Button>
        <Button
          variant="ghost"
          className="h-11 px-4 text-sm text-destructive"
          onClick={onDelete}
        >
          Eliminar
        </Button>
      </div>
    </section>
  )
}

const PortalsView = () => {
  const {
    portals,
    isLoading,
    hasError,
    reload,
    createPortal,
    updatePortal,
    deletePortal,
  } = usePortals()
  const [isCreating, setIsCreating] = useState(false)
  const [editing, setEditing] = useState<Portal | null>(null)
  // Set when saving an edit hit concurrent_update: closing reloads the list.
  const editStaleRef = useRef(false)
  const [deleting, setDeleting] = useState<Portal | null>(null)
  const [search, setSearch] = useState("")
  const [state, setState] = useState<PortalStateFilter>("all")

  const visiblePortals = sortPortals(
    filterPortalsByState(filterPortals(portals, search), state)
  )

  async function confirmDelete(portal: Portal) {
    setDeleting(null)
    try {
      await deletePortal(portal.id)
      toast.add({
        title: "Listo",
        description: "Eliminamos el portal.",
        type: "success",
      })
    } catch (error) {
      toast.add({
        title: "Uy",
        description: getErrorMessage(
          error,
          "No pudimos eliminar el portal. ¿Le damos otra vez?"
        ),
        type: "error",
      })
    }
  }

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className={LABEL}>Donde sigues tus procesos</span>
          <h1 className="text-4xl leading-none font-semibold tracking-tighter">
            Mis portales<span className="text-primary">.</span>
          </h1>
        </div>
        <Button
          className="h-11 px-4 text-sm"
          onClick={() => setIsCreating(true)}
        >
          <Plus /> Agregar portal
        </Button>
      </header>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      ) : hasError ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No pudimos cargar tus portales</EmptyTitle>
            <EmptyDescription>Puede ser algo momentáneo.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" className="h-11 px-4" onClick={reload}>
              Reintentar
            </Button>
          </EmptyContent>
        </Empty>
      ) : portals.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Globe />
            </EmptyMedia>
            <EmptyTitle>Aún no tienes portales</EmptyTitle>
            <EmptyDescription>
              Guarda aquí los sitios donde las empresas llevan tu proceso, para
              abrirlos sin buscar el enlace.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Buscar portal por nombre"
              placeholder="Buscar por nombre"
              autoComplete="off"
              className="h-11 max-w-sm text-base sm:text-sm md:text-sm"
            />
            <ToggleGroup
              aria-label="Estado de los portales"
              className="grid auto-cols-fr grid-flow-col"
              variant="outline"
              spacing={0}
              value={[state]}
              onValueChange={(next) => {
                // Ignore the "untoggle" event: one option is always selected.
                if (next[0]) setState(next[0] as PortalStateFilter)
              }}
            >
              {stateItems.map((item) => (
                <ToggleGroupItem
                  key={item.value}
                  value={item.value}
                  className="h-11 border-foreground px-4 text-sm font-medium data-pressed:bg-foreground data-pressed:text-background"
                >
                  {item.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          {visiblePortals.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Ningún portal coincide con tus filtros.
            </p>
          ) : (
            <div className="grid items-stretch gap-4 md:grid-cols-2">
              {visiblePortals.map((portal) => (
                <PortalCard
                  key={portal.id}
                  portal={portal}
                  onEdit={() => setEditing(portal)}
                  onDelete={() => setDeleting(portal)}
                />
              ))}
            </div>
          )}
        </>
      )}

      <PortalDialog
        open={isCreating}
        onOpenChange={setIsCreating}
        onSave={createPortal}
      />

      <PortalDialog
        key={editing?.id}
        portal={editing ?? undefined}
        open={editing !== null}
        onOpenChange={(open) => {
          if (open) return
          setEditing(null)
          if (editStaleRef.current) {
            editStaleRef.current = false
            reload()
          }
        }}
        // The version read when the dialog opened: a newer change answers
        // concurrent_update and the dialog keeps the typed values; closing it
        // then reloads, so the next edit starts from the current version.
        onSave={async (data) => {
          try {
            return await updatePortal(editing!.id, {
              ...data,
              version: editing!.version,
            })
          } catch (error) {
            if (isConflictError(error)) editStaleRef.current = true
            throw error
          }
        }}
      />

      <DeletePortalDialog
        portal={deleting}
        onCancel={() => setDeleting(null)}
        onConfirm={(portal) => void confirmDelete(portal)}
      />
    </>
  )
}

export default PortalsView
