import { useMemo } from "react"
import { CheckCircle2, RefreshCw, ScrollText, Trophy } from "lucide-react"
import { useTenderProgram, isOpen } from "../context/TenderProgramContext"
import ConnectPrompt from "../components/ConnectPrompt"
import StatCard from "../components/StatCard"
import TenderCard from "../components/TenderCard"
import EmptyState from "../components/EmptyState"

export default function Explore() {
  const { publicKey, tenders, selected, setSelected, refreshTenders } =
    useTenderProgram()

  const finalized = useMemo(
    () =>
      tenders
        .filter((t) => !isOpen(t))
        .sort(
          (a, b) =>
            b.account.tenderId.toNumber() - a.account.tenderId.toNumber(),
        ),
    [tenders],
  )

  const withWinner = finalized.filter((t) => t.account.winner).length

  if (!publicKey) {
    return (
      <ConnectPrompt message="Connect a wallet to explore finalized tenders and past results." />
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900">Explore</h1>
          <p className="text-sm text-ink-400">
            Past tenders and their finalized results.
          </p>
        </div>
        <button onClick={refreshTenders} className="btn-secondary">
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon={ScrollText} label="Tenders tracked" value={tenders.length} />
        <StatCard
          icon={CheckCircle2}
          label="Finalized"
          value={finalized.length}
          tone="success"
        />
        <StatCard
          icon={Trophy}
          label="With a recorded winner"
          value={withWinner}
          tone="warning"
        />
        <StatCard
          icon={ScrollText}
          label="Still open"
          value={tenders.length - finalized.length}
          tone="info"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-400">
            Finalized tenders ({finalized.length})
          </h2>

          {finalized.length === 0 ? (
            <EmptyState
              icon={ScrollText}
              title="No finalized tenders yet"
              description="Once an authority finalizes a tender, its result will show up here."
            />
          ) : (
            <div className="space-y-3">
              {finalized.map((t) => (
                <TenderCard
                  key={t.publicKey.toBase58()}
                  title={t.account.title}
                  isOpenStatus={isOpen(t)}
                  priceWeight={t.account.priceWeight}
                  timelineWeight={t.account.timelineWeight}
                  deadlineLabel={new Date(
                    t.account.deadline.toNumber() * 1000,
                  ).toLocaleString()}
                  winnerShort={t.account.winner?.toBase58().slice(0, 8)}
                  selected={
                    selected?.publicKey.toBase58() === t.publicKey.toBase58()
                  }
                  onClick={() => setSelected(t)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="card h-fit">
          {!selected || isOpen(selected) ? (
            <EmptyState
              icon={Trophy}
              title="Select a finalized tender"
              description="Choose a finalized tender from the list to view its full result."
            />
          ) : (
            <div>
              <h3 className="text-sm font-semibold text-ink-900">
                {selected.account.title}
              </h3>
              <p className="mt-1 text-sm text-ink-400">
                {selected.account.description}
              </p>
              <p className="mt-3 text-xs text-ink-400">
                Formula locked: Price {selected.account.priceWeight}% ·
                Timeline {selected.account.timelineWeight}%
              </p>
              <p className="mt-1 text-xs text-ink-400">
                Deadline:{" "}
                {new Date(
                  selected.account.deadline.toNumber() * 1000,
                ).toLocaleString()}
              </p>
              {selected.account.winner ? (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-warning/10 px-3 py-2.5 text-sm font-medium text-warning-700">
                  <Trophy size={16} /> Winner:{" "}
                  {selected.account.winner.toBase58()}
                </div>
              ) : (
                <div className="mt-4 rounded-xl bg-ink-900/5 px-3 py-2.5 text-sm text-ink-600">
                  No winner was recorded for this tender.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
