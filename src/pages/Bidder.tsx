import { useMemo, useState } from "react"
import { Gavel, RefreshCw, Send } from "lucide-react"
import { useTenderProgram, isOpen } from "../context/TenderProgramContext"
import ConnectPrompt from "../components/ConnectPrompt"
import StatusBanner from "../components/StatusBanner"
import TenderCard from "../components/TenderCard"
import EmptyState from "../components/EmptyState"

export default function Bidder() {
  const {
    publicKey,
    tenders,
    selected,
    setSelected,
    status,
    refreshTenders,
    handleSubmitBid,
  } = useTenderProgram()

  const [bidPrice, setBidPrice] = useState("")
  const [bidTimeline, setBidTimeline] = useState("")
  const [bidCert, setBidCert] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const openTenders = useMemo(
    () =>
      tenders
        .filter(isOpen)
        .sort(
          (a, b) =>
            b.account.tenderId.toNumber() - a.account.tenderId.toNumber(),
        ),
    [tenders],
  )

  if (!publicKey) {
    return (
      <ConnectPrompt message="Connect a wallet to browse open tenders and submit bids." />
    )
  }

  async function onSubmitBid() {
    setSubmitting(true)
    const ok = await handleSubmitBid({ bidPrice, bidTimeline, bidCert })
    setSubmitting(false)
    if (ok) {
      setBidPrice("")
      setBidTimeline("")
      setBidCert("")
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900">
            Bidder dashboard
          </h1>
          <p className="text-sm text-ink-400">
            Open tenders you can apply to right now.
          </p>
        </div>
        <button onClick={refreshTenders} className="btn-secondary">
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <StatusBanner status={status} />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-400">
            Open tenders ({openTenders.length})
          </h2>

          {openTenders.length === 0 ? (
            <EmptyState
              icon={Gavel}
              title="No open tenders right now"
              description="Check back soon, or refresh — new tenders appear here as soon as an authority publishes them."
            />
          ) : (
            <div className="space-y-3">
              {openTenders.map((t) => (
                <TenderCard
                  key={t.publicKey.toBase58()}
                  title={t.account.title}
                  isOpenStatus={isOpen(t)}
                  priceWeight={t.account.priceWeight}
                  timelineWeight={t.account.timelineWeight}
                  deadlineLabel={new Date(
                    t.account.deadline.toNumber() * 1000,
                  ).toLocaleString()}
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
          {!selected ? (
            <EmptyState
              icon={Send}
              title="Select a tender"
              description="Choose an open tender from the list to view its details and submit a bid."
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

              {isOpen(selected) ? (
                <div className="mt-5 space-y-4 border-t border-line pt-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                    Submit a bid
                  </h4>
                  <div>
                    <label className="field-label">Price</label>
                    <input
                      className="input-field"
                      placeholder="e.g. 45000"
                      value={bidPrice}
                      onChange={(e) => setBidPrice(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="field-label">Timeline (days)</label>
                    <input
                      className="input-field"
                      placeholder="e.g. 30"
                      value={bidTimeline}
                      onChange={(e) => setBidTimeline(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="field-label">Quality certification</label>
                    <input
                      className="input-field"
                      placeholder="e.g. ISO9001"
                      value={bidCert}
                      onChange={(e) => setBidCert(e.target.value)}
                    />
                  </div>
                  <button
                    onClick={onSubmitBid}
                    disabled={submitting || !bidPrice || !bidTimeline}
                    className="btn-primary w-full"
                  >
                    {submitting ? "Submitting..." : "Submit bid"}
                  </button>
                </div>
              ) : (
                <p className="mt-5 text-sm text-ink-400">
                  Bidding has closed for this tender.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
