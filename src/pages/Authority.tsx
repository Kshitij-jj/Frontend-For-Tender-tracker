import { useMemo, useState } from "react"
import { CheckCircle2, LayoutDashboard, RefreshCw } from "lucide-react"
import { useTenderProgram, isOpen } from "../context/TenderProgramContext"
import ConnectPrompt from "../components/ConnectPrompt"
import StatusBanner from "../components/StatusBanner"
import TenderCard from "../components/TenderCard"
import EmptyState from "../components/EmptyState"

export default function Authority() {
  const {
    publicKey,
    tenders,
    selected,
    setSelected,
    status,
    refreshTenders,
    handleCreateTender,
    handleFinalize,
  } = useTenderProgram()

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priceWeight, setPriceWeight] = useState(60)
  const [timelineWeight, setTimelineWeight] = useState(40)
  const [minutesUntilDeadline, setMinutesUntilDeadline] = useState(10)
  const [publishing, setPublishing] = useState(false)

  const myTenders = useMemo(() => {
    if (!publicKey) return []
    return tenders
      .filter((t) => t.account.authority.toBase58() === publicKey.toBase58())
      .sort(
        (a, b) => b.account.tenderId.toNumber() - a.account.tenderId.toNumber(),
      )
  }, [tenders, publicKey])

  if (!publicKey) {
    return (
      <ConnectPrompt message="Connect the wallet you'll publish tenders with to see your dashboard." />
    )
  }

  async function onPublish() {
    setPublishing(true)
    const ok = await handleCreateTender({
      title,
      description,
      priceWeight,
      timelineWeight,
      minutesUntilDeadline,
    })
    setPublishing(false)
    if (ok) {
      setTitle("")
      setDescription("")
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900">
            Authority dashboard
          </h1>
          <p className="text-sm text-ink-400">
            Your last published tenders and finalization controls.
          </p>
        </div>
        <button onClick={refreshTenders} className="btn-secondary">
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <StatusBanner status={status} />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        {/* Last published tenders */}
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-400">
            Last published ({myTenders.length})
          </h2>

          {myTenders.length === 0 ? (
            <EmptyState
              icon={LayoutDashboard}
              title="No tenders published yet"
              description="Use the form to publish your first tender. It will appear here immediately after it confirms."
            />
          ) : (
            <div className="space-y-3">
              {myTenders.map((t) => (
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

          {selected &&
            myTenders.some(
              (t) => t.publicKey.toBase58() === selected.publicKey.toBase58(),
            ) &&
            isOpen(selected) && (
              <div className="card mt-4">
                <h3 className="text-sm font-semibold text-ink-900">
                  {selected.account.title}
                </h3>
                <p className="mt-1 text-sm text-ink-400">
                  {selected.account.description}
                </p>
                <button
                  onClick={handleFinalize}
                  className="btn-primary mt-4 w-full"
                >
                  <CheckCircle2 size={16} /> Finalize this tender
                </button>
              </div>
            )}
        </div>

        {/* Publish form */}
        <div className="card h-fit">
          <h2 className="text-sm font-semibold text-ink-900">
            Publish a new tender
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="field-label">Title</label>
              <input
                className="input-field"
                placeholder="Municipal road resurfacing — Ward 7"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">Description</label>
              <textarea
                className="input-field min-h-[88px] resize-y"
                placeholder="Scope, deliverables, and any eligibility requirements"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="field-label">Price weight (%)</label>
                <input
                  type="number"
                  className="input-field"
                  value={priceWeight}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setPriceWeight(v)
                    setTimelineWeight(100 - v)
                  }}
                />
              </div>
              <div>
                <label className="field-label">Timeline weight (%)</label>
                <input
                  type="number"
                  className="input-field"
                  value={timelineWeight}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setTimelineWeight(v)
                    setPriceWeight(100 - v)
                  }}
                />
              </div>
            </div>
            <div>
              <label className="field-label">
                Deadline (minutes from now, for testing)
              </label>
              <input
                type="number"
                className="input-field"
                value={minutesUntilDeadline}
                onChange={(e) =>
                  setMinutesUntilDeadline(Number(e.target.value))
                }
              />
            </div>
            <button
              onClick={onPublish}
              disabled={publishing || !title}
              className="btn-primary w-full"
            >
              {publishing ? "Publishing..." : "Publish tender"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
