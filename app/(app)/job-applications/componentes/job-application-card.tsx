"use client"

import OptionSheetSelect from "@/components/option-sheet-select"
import {
  modalityBadgeConfig,
  statusBadgeConfig,
} from "@/lib/components/badge-config"
import {
  getCombinedLabel,
  getStageTargets,
  getStatusTargets,
} from "@/lib/domain/application-rules"
import { getApplicationRowView } from "@/lib/domain/application-row-view"
import { STAGE_FLOW } from "@/lib/domain/stage-flow"
import { Stage } from "@/types/enums"
import { stageOptions, statusOptions } from "@/types/enums-options"
import { cn } from "cn"
import Link from "next/link"
import ApplicationActionsMenu from "./application-actions-menu"
import { chipClassName, JobApplicationItemProps } from "./job-application-row"
import StageProgress from "./stage-progress"

// Phone layout of one list row: the same data and actions as the table row,
// stacked so nothing needs a sideways scroll.
const JobApplicationCard = ({
  jobApplication,
  staleThreshold,
  handleStatusChange,
  handleStageChange,
  handleRevive,
  onDelete,
  onUpdated,
}: JobApplicationItemProps) => {
  const view = getApplicationRowView(jobApplication, staleThreshold, new Date())
  const { closed } = view
  const sheetDescription = `${jobApplication.jobTitle} · ${jobApplication.company}`
  const meta = [
    modalityBadgeConfig[jobApplication.mode]?.label,
    jobApplication.applicationSource,
    `Aplicada ${view.appliedLabel}`,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <li
      className={cn(
        "flex flex-col gap-2.5 border-b border-border py-3.5 pr-1 pl-4 last:border-b-0",
        closed && "opacity-55"
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="mt-0.5 flex size-8 shrink-0 items-center justify-center bg-foreground text-sm font-bold text-background"
        >
          {jobApplication.company.charAt(0).toUpperCase()}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <Link
            href={`/job-applications/${jobApplication.id}`}
            className="text-base leading-tight font-semibold hover:underline"
          >
            {jobApplication.jobTitle}
          </Link>
          <span className="text-sm text-foreground/80">
            {jobApplication.company}
          </span>
        </div>
        <div className="-mt-1.5 shrink-0">
          <ApplicationActionsMenu
            jobApplication={jobApplication}
            onRevive={handleRevive}
            onDelete={onDelete}
            onUpdated={onUpdated}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pr-3">
        <div className="flex min-w-0 flex-col">
          <StageProgress filled={view.filledSegments} isOffer={view.isOffer} />
          <OptionSheetSelect
            aria-label="Cambiar etapa"
            title="Cambiar etapa"
            description={sheetDescription}
            value={jobApplication.stage}
            options={stageOptions}
            targets={getStageTargets(jobApplication)}
            disabled={closed}
            triggerClassName="text-sm"
            renderMark={(stage: Stage) => (
              <StageProgress
                filled={STAGE_FLOW.indexOf(stage) + 1}
                isOffer={stage === Stage.Offer}
                segmentClassName="h-[6px] w-2"
              />
            )}
            onChange={(newStage) =>
              handleStageChange(jobApplication.id, newStage)
            }
          />
        </div>

        {closed ? (
          <span
            title={getCombinedLabel(jobApplication)}
            className={cn(
              chipClassName,
              "shrink-0 border-border text-muted-foreground"
            )}
          >
            {statusBadgeConfig[jobApplication.status].label}
            <span className="sr-only">
              {" "}
              — {getCombinedLabel(jobApplication)}
            </span>
          </span>
        ) : (
          <OptionSheetSelect
            aria-label="Cambiar estado"
            title="Cambiar estado"
            description={sheetDescription}
            value={jobApplication.status}
            options={statusOptions}
            targets={getStatusTargets(jobApplication)}
            triggerClassName={cn(
              chipClassName,
              "shrink-0 gap-1.5 border-foreground px-2.5 py-0"
            )}
            onChange={(newStatus) =>
              handleStatusChange(jobApplication.id, newStatus)
            }
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pr-3 font-mono text-[11px] tracking-wider uppercase">
        <span className="text-muted-foreground">{meta}</span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5",
            view.isStale
              ? "font-semibold text-primary-text"
              : "text-muted-foreground"
          )}
        >
          {view.isStale && <span aria-hidden className="size-1.5 bg-primary" />}
          {view.progressSummary}
        </span>
      </div>
    </li>
  )
}

export default JobApplicationCard
