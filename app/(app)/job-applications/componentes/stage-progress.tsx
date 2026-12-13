import { STAGE_FLOW } from "@/lib/domain/stage-flow"
import { cn } from "cn"

interface StageProgressProps {
  filled: number
  isOffer: boolean
  // Segment size; the list uses 16px, the stage picker a smaller one.
  segmentClassName?: string
}

// One segment per stage of the default flow; the offer fills in the accent.
const StageProgress = ({
  filled,
  isOffer,
  segmentClassName = "h-[6px] w-4",
}: StageProgressProps) => (
  <span aria-hidden className="flex gap-[3px]">
    {STAGE_FLOW.map((stage, i) => (
      <span
        key={stage}
        className={cn(
          segmentClassName,
          i < filled ? (isOffer ? "bg-primary" : "bg-foreground") : "bg-border"
        )}
      />
    ))}
  </span>
)

export default StageProgress
