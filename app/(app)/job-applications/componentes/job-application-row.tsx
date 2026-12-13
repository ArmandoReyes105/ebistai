"use client"

import StatusSelect from "@/components/status-select"
import { TableCell, TableRow } from "@/components/ui/table"
import {
  modalityBadgeConfig,
  stageBadgeConfig,
  statusBadgeConfig,
} from "@/lib/components/badge-config"
import {
  getCombinedLabel,
  getStageTargets,
  getStatusTargets,
} from "@/lib/domain/application-rules"
import { getApplicationRowView } from "@/lib/domain/application-row-view"
import { stageOptions, statusOptions } from "@/types/enums-options"
import { JobApplication } from "@/types/job-application.types"
import { cn } from "cn"
import Link from "next/link"
import { Stage, Status } from "@/types/enums"
import ApplicationActionsMenu from "./application-actions-menu"
import StageProgress from "./stage-progress"

export const chipClassName =
  "rounded-none border px-2 py-1.5 font-mono text-[11px] tracking-wider uppercase"

export interface JobApplicationItemProps {
  jobApplication: JobApplication
  // Days without progress from which an active application reads as stale.
  staleThreshold: number
  handleStatusChange: (id: string, status: Status) => Promise<unknown>
  handleStageChange: (id: string, stage: Stage) => Promise<unknown>
  handleRevive: (id: string) => Promise<unknown>
  onDelete: (id: string) => Promise<void>
  onUpdated: (updated?: JobApplication) => void
}

const JobApplicationRow = ({
  jobApplication,
  staleThreshold,
  handleStatusChange,
  handleStageChange,
  handleRevive,
  onDelete,
  onUpdated,
}: JobApplicationItemProps) => {
  const stageTargets = getStageTargets(jobApplication)
  const statusTargets = getStatusTargets(jobApplication)

  // The list has no event history, so progress follows the default flow order.
  const view = getApplicationRowView(jobApplication, staleThreshold, new Date())
  const { closed } = view

  return (
    <TableRow className={cn("border-b border-muted", closed && "opacity-55")}>
      <TableCell className="px-5 py-4 font-medium whitespace-normal">
        <div className="flex flex-col gap-1">
          <Link
            href={`/job-applications/${jobApplication.id}`}
            className="line-clamp-2 min-w-44 font-semibold hover:underline"
            title={jobApplication.jobTitle}
          >
            {jobApplication.jobTitle}
          </Link>
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
            Aplicada {view.appliedLabel}
          </span>
        </div>
      </TableCell>
      <TableCell className="px-3 py-4 whitespace-normal">
        <div className="flex min-w-36 items-center gap-3">
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center bg-foreground text-sm font-bold text-background"
          >
            {jobApplication.company.charAt(0).toUpperCase()}
          </span>
          <span>{jobApplication.company}</span>
        </div>
      </TableCell>
      <TableCell className="px-3 py-4">
        <div className="flex flex-col gap-1">
          <StageProgress filled={view.filledSegments} isOffer={view.isOffer} />
          <StatusSelect
            aria-label="Cambiar etapa"
            value={jobApplication.stage}
            items={stageOptions.filter((o) => stageTargets.includes(o.value))}
            config={stageBadgeConfig}
            plainValue
            triggerClassName="h-7 border-transparent bg-transparent pl-0 text-[14px] hover:border-input focus-visible:border-ring dark:bg-transparent dark:hover:bg-transparent"
            disabled={closed}
            onChange={(newStage) =>
              handleStageChange(jobApplication.id, newStage)
            }
          />
        </div>
      </TableCell>
      <TableCell className="px-3 py-4">
        {closed ? (
          // Static chip; the full state ("Rechazada en Entrevista técnica") stays in title and sr-only.
          <span
            title={getCombinedLabel(jobApplication)}
            className={cn(
              chipClassName,
              "inline-block border-border text-muted-foreground"
            )}
          >
            {statusBadgeConfig[jobApplication.status].label}
            <span className="sr-only">
              {" "}
              — {getCombinedLabel(jobApplication)}
            </span>
          </span>
        ) : (
          <StatusSelect
            aria-label="Cambiar estado"
            value={jobApplication.status}
            items={statusOptions.filter((o) => statusTargets.includes(o.value))}
            config={statusBadgeConfig}
            plainValue
            triggerClassName={cn(
              chipClassName,
              "h-auto border-foreground text-foreground dark:bg-transparent dark:hover:bg-transparent"
            )}
            onChange={(newStatus) =>
              handleStatusChange(jobApplication.id, newStatus)
            }
          />
        )}
      </TableCell>
      <TableCell className="px-3 py-4 text-foreground/80">
        {modalityBadgeConfig[jobApplication.mode]?.label}
      </TableCell>
      <TableCell className="px-3 py-4 whitespace-normal text-foreground/80">
        {jobApplication.applicationSource}
      </TableCell>
      <TableCell
        className={cn(
          "px-5 py-4 text-right font-mono text-xs",
          view.isStale
            ? "font-semibold text-primary-text"
            : "text-muted-foreground"
        )}
      >
        {view.progressLabel}
      </TableCell>
      <TableCell className="w-14 px-0 py-2 text-center">
        <ApplicationActionsMenu
          jobApplication={jobApplication}
          onRevive={handleRevive}
          onDelete={onDelete}
          onUpdated={onUpdated}
        />
      </TableCell>
    </TableRow>
  )
}

export default JobApplicationRow
