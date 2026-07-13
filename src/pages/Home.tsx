import { Link } from "react-router-dom"
import {
  ArrowRight,
  FileCheck2,
  Gavel,
  LayoutDashboard,
  ScrollText,
  Users,
} from "lucide-react"
import StatCard from "../components/StatCard"
import TenderCard from "../components/TenderCard"
import { fakeStats, fakeTenders } from "../lib/fakeData"

const steps = [
  {
    title: "Authority publishes a tender",
    description:
      "Title, description, and a price/timeline scoring split are locked on-chain before bidding opens.",
  },
  {
    title: "Bidders submit sealed bids",
    description:
      "Price, timeline, and a quality certification are recorded against the tender until its deadline.",
  },
  {
    title: "Tender is finalized on-chain",
    description:
      "The authority finalizes the tender and the winning bid is written permanently to the ledger.",
  },
]

export default function Home() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <span className="badge-info">Solana devnet · on-chain procurement</span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight text-ink-900">
            Procurement tenders, scored and settled on-chain.
          </h1>
          <p className="mt-4 text-base text-ink-600">
            Tender Chain locks the scoring formula before bidding opens, so
            every published tender is transparent, auditable, and impossible
            to quietly re-weight after bids come in.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/authority" className="btn-primary">
              <LayoutDashboard size={16} /> Publish a tender
              <ArrowRight size={15} />
            </Link>
            <Link to="/bidder" className="btn-secondary">
              <Gavel size={16} /> Browse open tenders
            </Link>
          </div>
        </div>
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-400">
              Example tenders
            </span>
            <span className="badge-demo">Preview data</span>
          </div>
          <div className="space-y-3">
            {fakeTenders.slice(0, 2).map((t) => (
              <TenderCard
                key={t.id}
                title={t.title}
                isOpenStatus={t.status === "open"}
                priceWeight={t.priceWeight}
                timelineWeight={t.timelineWeight}
                deadlineLabel={t.deadline}
                bidsLabel={`${t.bids} bids`}
                winnerShort={t.winnerShort}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-400">
            Network activity
          </h2>
          <span className="badge-demo">Preview data</span>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard
            icon={FileCheck2}
            label="Tenders published"
            value={fakeStats.tendersPublished}
          />
          <StatCard
            icon={Users}
            label="Active bidders"
            value={fakeStats.activeBidders}
            tone="info"
          />
          <StatCard
            icon={Gavel}
            label="Bids submitted"
            value={fakeStats.totalBidsSubmitted}
            tone="success"
          />
          <StatCard
            icon={ScrollText}
            label="Avg. time to finalize"
            value={fakeStats.avgFinalizeTime}
            tone="warning"
          />
        </div>
      </section>

      {/* How it works */}
      <section>
        <h2 className="mb-6 text-sm font-semibold uppercase tracking-wide text-ink-400">
          How it works
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step, i) => (
            <div key={step.title} className="card">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {i + 1}
              </div>
              <h3 className="mt-4 text-sm font-semibold text-ink-900">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm text-ink-400">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* More example tenders */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-400">
            More example tenders
          </h2>
          <span className="badge-demo">Preview data</span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {fakeTenders.map((t) => (
            <TenderCard
              key={t.id}
              title={t.title}
              isOpenStatus={t.status === "open"}
              priceWeight={t.priceWeight}
              timelineWeight={t.timelineWeight}
              deadlineLabel={t.deadline}
              bidsLabel={`${t.bids} bids`}
              winnerShort={t.winnerShort}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
