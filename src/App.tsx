import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react"
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui"
import "@solana/wallet-adapter-react-ui/styles.css"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { RPC_URL } from "./lib/constants"
import { TenderProgramProvider } from "./context/TenderProgramContext"
import Layout from "./components/Layout"
import Home from "./pages/Home"
import Authority from "./pages/Authority"
import Bidder from "./pages/Bidder"
import Explore from "./pages/Explore"

export default function App() {
  return (
    <ConnectionProvider endpoint={RPC_URL}>
      <WalletProvider wallets={[]} autoConnect={false}>
        <WalletModalProvider>
          <TenderProgramProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<Navigate to="/home" replace />} />
                  <Route path="/home" element={<Home />} />
                  <Route path="/authority" element={<Authority />} />
                  <Route path="/bidder" element={<Bidder />} />
                  <Route path="/explore" element={<Explore />} />
                  <Route path="*" element={<Navigate to="/home" replace />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </TenderProgramProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  )
}
