import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { Connection, PublicKey, SystemProgram } from "@solana/web3.js"
import { AnchorProvider, BN, Program } from "@coral-xyz/anchor"
import { useAnchorWallet, useWallet } from "@solana/wallet-adapter-react"
import { idl, PROGRAM_ID, RPC_URL } from "../lib/constants"
import { getBidPda, getTenderPda } from "../lib/pda"

// ---------- shared "is this tender still accepting bids" helper ----------
export const isOpen = (t: any) => "open" in t.account.status

interface TenderProgramContextValue {
  program: Program | null
  tenders: any[]
  selected: any | null
  setSelected: (t: any | null) => void
  status: string
  setStatus: (s: string) => void
  publicKey: PublicKey | null
  connected: boolean
  refreshTenders: () => Promise<void>
  handleCreateTender: (params: {
    title: string
    description: string
    priceWeight: number
    timelineWeight: number
    minutesUntilDeadline: number
  }) => Promise<boolean>
  handleSubmitBid: (params: {
    bidPrice: string
    bidTimeline: string
    bidCert: string
  }) => Promise<boolean>
  handleFinalize: () => Promise<void>
}

const TenderProgramCtx = createContext<TenderProgramContextValue | null>(null)

export function TenderProgramProvider({ children }: { children: ReactNode }) {
  const wallet = useAnchorWallet()
  const walletContext = useWallet()
  const { publicKey } = walletContext
  const [program, setProgram] = useState<Program | null>(null)
  const [tenders, setTenders] = useState<any[]>([])
  const [selected, setSelected] = useState<any | null>(null)
  const [status, setStatus] = useState("")

  useEffect(() => {
    if (!wallet) {
      setProgram(null)
      return
    }
    const connection = new Connection(RPC_URL, "confirmed")
    const provider = new AnchorProvider(connection, wallet, {
      commitment: "confirmed",
    })
    setProgram(new Program(idl as any, provider))
  }, [wallet])

  async function refreshTenders() {
    if (!program) return
    try {
      const all = await (program.account as any).tender.all()
      setTenders(all)
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    refreshTenders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [program])

  async function handleCreateTender({
    title,
    description,
    priceWeight,
    timelineWeight,
    minutesUntilDeadline,
  }: {
    title: string
    description: string
    priceWeight: number
    timelineWeight: number
    minutesUntilDeadline: number
  }): Promise<boolean> {
    if (!program || !publicKey || !wallet) {
      console.log("DEBUG: missing program, wallet or publicKey", {
        program,
        wallet,
        publicKey,
      })
      return false
    }

    try {
      console.log("DEBUG: starting create_tender")

      setStatus(
        "Sending create_tender transaction... approve it in your wallet.",
      )

      const tenderId = Math.floor(Date.now() / 1000)
      const tenderPda = getTenderPda(tenderId)
      const deadline = Math.floor(Date.now() / 1000) + minutesUntilDeadline * 60

      console.log("DEBUG: computed values", {
        tenderId,
        tenderPda: tenderPda.toBase58(),
        deadline,
      })

      console.log(
        "Provider wallet:",
        (program.provider as any).wallet?.publicKey?.toBase58?.(),
      )

      console.log("Context wallet:", publicKey.toBase58())

      const builder = program.methods
        .createTender(
          new BN(tenderId),
          title,
          description,
          priceWeight,
          timelineWeight,
          new BN(deadline),
        )
        .accounts({
          payer: publicKey,
          tender: tenderPda,
          systemProgram: SystemProgram.programId,
        })

      console.log("STEP 1")

      const tx = await builder.transaction()

      console.log("STEP 2", tx)

      const provider = program.provider as AnchorProvider

      console.log("STEP A")

      const latest = await provider.connection.getLatestBlockhash()

      console.log("STEP B", latest)

      tx.feePayer = publicKey
      tx.recentBlockhash = latest.blockhash

      console.log("STEP C")

      const signed = await provider.wallet.signTransaction(tx)

      console.log("STEP D", signed)

      const sig = await provider.connection.sendRawTransaction(
        signed.serialize(),
      )

      console.log("STEP E", sig)

      await provider.connection.confirmTransaction({
        signature: sig,
        blockhash: latest.blockhash,
        lastValidBlockHeight: latest.lastValidBlockHeight,
      })

      console.log("STEP F")

      setStatus(`Tender created!\n${sig}`)

      await refreshTenders()

      console.log("DEBUG: refreshTenders done")
      return true
    } catch (err: any) {
      console.log("DEBUG: caught error in handleCreateTender:", err)
      console.error(err)
      setStatus(`Error: ${err.message ?? err.toString()}`)
      return false
    }
  }

  async function handleSubmitBid({
    bidPrice,
    bidTimeline,
    bidCert,
  }: {
    bidPrice: string
    bidTimeline: string
    bidCert: string
  }): Promise<boolean> {
    if (!program || !publicKey || !selected) return false
    try {
      setStatus("Sending submit_bid transaction... approve it in your wallet.")
      const tenderId = selected.account.tenderId.toNumber()
      const bidPda = getBidPda(tenderId, publicKey)
      console.log("BEfore rpc()")
      await program.methods
        .submitBid(
          new BN(tenderId),
          new BN(Number(bidPrice)),
          Number(bidTimeline),
          bidCert,
        )
        .accounts({
          bidder: publicKey,
          bid: bidPda,
          tender: selected.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc()
      console.log("AFter rpc()")
      setStatus("Bid submitted!")
      return true
    } catch (err: any) {
      console.error(err)
      const code = err?.error?.errorCode?.code
      setStatus(
        code === "DeadlinePassed"
          ? "Bidding has closed for this tender."
          : `Error: ${err.message ?? err.toString()}`,
      )
      return false
    }
  }

  async function handleFinalize() {
    if (!program || !publicKey || !selected) return
    try {
      setStatus("Finding all bids for this tender...")
      const connection = new Connection(RPC_URL, "confirmed")
      const allBidAccounts = await connection.getProgramAccounts(PROGRAM_ID, {
        filters: [
          { memcmp: { offset: 8, bytes: selected.publicKey.toBase58() } },
        ],
      })
      const remainingAccounts = allBidAccounts.map((a) => ({
        pubkey: a.pubkey,
        isWritable: false,
        isSigner: false,
      }))

      setStatus(
        `Finalizing with ${remainingAccounts.length} bid(s)... approve in your wallet.`,
      )
      await program.methods
        .finalizeTender()
        .accounts({ tender: selected.publicKey, authority: publicKey })
        .remainingAccounts(remainingAccounts)
        .rpc()

      setStatus("Tender finalized!")
      await refreshTenders()
    } catch (err: any) {
      console.error(err)
      const code = err?.error?.errorCode?.code
      setStatus(
        code === "Unauthorized"
          ? "Only the tender's authority can finalize it."
          : `Error: ${err.message ?? err.toString()}`,
      )
    }
  }

  const value: TenderProgramContextValue = {
    program,
    tenders,
    selected,
    setSelected,
    status,
    setStatus,
    publicKey: publicKey ?? null,
    connected: walletContext.connected,
    refreshTenders,
    handleCreateTender,
    handleSubmitBid,
    handleFinalize,
  }

  return (
    <TenderProgramCtx.Provider value={value}>
      {children}
    </TenderProgramCtx.Provider>
  )
}

export function useTenderProgram() {
  const ctx = useContext(TenderProgramCtx)
  if (!ctx) {
    throw new Error(
      "useTenderProgram must be used within a TenderProgramProvider",
    )
  }
  return ctx
}
