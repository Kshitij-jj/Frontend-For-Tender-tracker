import { Clock, Trophy } from "lucide-react"
import ScoreDonut from "./ScoreDonut"

interface TenderCardProps {
  title: string
  isOpenStatus: boolean
  priceWeight: number
  timelineWeight: number
  deadlineLabel: string
  bidsLabel?: string
  winnerShort?: string
  selected?: boolean
  onClick?: () => void
}

export default function TenderCard({
  title,
  isOpenStatus,
  priceWeight,
  timelineWeight,
  deadlineLabel,
  bidsLabel,
  winnerShort,
  selected,
  onClick,
}: TenderCardProps) {
  return (
    <div
      onClick={onClick}
      className={`${onClick ? "card-interactive" : "card"} ${
        selected ? "!border-primary ring-4 ring-primary/10" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold leading-snug text-ink-900">
          {title}
        </h3>
        <span className={isOpenStatus ? "badge-open" : "badge-closed"}>
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isOpenStatus ? "bg-success" : "bg-ink-400"
            }`}
          />
          {isOpenStatus ? "Open" : "Finalized"}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <ScoreDonut priceWeight={priceWeight} timelineWeight={timelineWeight} />
        <div className="text-xs text-ink-600">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary" /> Price{" "}
            {priceWeight}%
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-success" /> Timeline{" "}
            {timelineWeight}%
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-ink-400">
        <span className="flex items-center gap-1">
          <Clock size={13} /> {deadlineLabel}
        </span>
        {bidsLabel && <span>{bidsLabel}</span>}
      </div>

      {winnerShort && (
        <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-warning/10 px-2.5 py-1.5 text-xs font-medium text-warning-700">
          <Trophy size={13} /> Winner: {winnerShort}...
        </div>
      )}
    </div>
  )
}
