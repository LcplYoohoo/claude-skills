# Current state: the facts that go stale

**Snapshot date: 2026-12-24.** Everything here was gathered that day by three Sonnet research lanes and read by the author. Nothing in this file is timeless. If today is more than about 60 days past the snapshot, or the question depends on an exact number, check a live source (list at the bottom) before quoting it, and say which you did.

Labels:
- **CONFIRMED**: the primary page or data source was opened (through a fetch tool that summarises, so exact wording is not guaranteed).
- **REPORTED**: a secondary source was opened.
- **SNIPPET**: seen only in a search summary; treat as a lead, not a fact.
- **NOT FOUND**: looked for and not established. It does not mean "does not exist".

The lane files use a fifth label, EXCERPT (a search tool's summary of a primary page that was not opened). It is mapped to SNIPPET here. A row's label covers the row's main statement; where a cell mixes grades, the weaker ones are marked inside the cell.

The raw lane files with every URL are not published with this skill; the source named in each row is the thing to re-open.

## Contents
1. Ethereum
2. Layer 2s
3. Bitcoin and Lightning
4. Solana and other chains
5. Stablecoins
6. DeFi, RWAs, perps
7. Hacks and failures in 2026
8. ETFs
9. Agent payments and prediction markets
10. US regulation
11. EU and UK
12. Dates to recheck
13. Live sources

---

## 1. Ethereum

| Fact | Label |
|---|---|
| Last mainnet fork: Fusaka (3 Dec 2025). Since then only blob-parameter forks: BPO1 9 Dec 2025 (target 10 / max 15), BPO2 7 Jan 2026 (**target 14 / max 21**, current). | CONFIRMED, ethereum.org + consensus-specs v1.7.0 |
| Mainnet gas limit about **60M** (blocks on 24 Dec ran 59.88M to 60.00M). 200M is a testnet setting only. | CONFIRMED, etherscan |
| **Glamsterdam is not on mainnet.** Live on Sepolia (6 Oct 2026) and Hoodi (15 Dec 2026). Tentative mainnet date **26 Jan 2027** in the spec config; ethereum.org says "date not yet confirmed" and the EIP-7773 table still shows mainnet unset. | CONFIRMED (tentative) |
| Glamsterdam contents: 20 EIPs; headliners enshrined PBS (EIP-7732) and block-level access lists (EIP-7928). | CONFIRMED, EIP-7773 |
| Next fork **Hegotá**: on devnets. Main feature EIP-8141 (frame transactions, the next account-abstraction step) plus post-quantum key registration (EIP-8483). **FOCIL (EIP-7805) was declined for Hegotá on 10 Dec 2026.** Mainnet target Q1 to Q2 2027, unconfirmed. | CONFIRMED, ethereum.org |
| Fork after that: Izar, carrying "PQ Orbit" (post-quantum signatures: hash-based, leanXMSS for consensus). No date. | CONFIRMED, pq.ethereum.org |
| Staking: about **44.7M ETH staked, roughly 36% of supply** (29.8% at the start of 2026). Exit queue about 1.31M ETH (about 23 days) against an entry queue of about 156k ETH after a December selloff. | REPORTED, third-party trackers |
| Active validators: roughly 600k to 680k depending on the dashboard (down from about a million because of EIP-7251 consolidation). | REPORTED |
| ETH price context: one headline put ETH "near $1,400" on 16 Dec 2026. | SNIPPET |
| Account abstraction counts (UserOperations, 7702 delegations) | Conflicting secondary figures; do not quote without checking BundleBear |

## 2. Layer 2s

**L2BEAT renamed itself ETHBEAT** (announced 4 Nov 2026, REPORTED). l2beat.com redirects to ethbeat.org and the header says "formerly L2BEAT" (CONFIRMED).

Top six by value secured, read 24 Dec 2026 (CONFIRMED, ethbeat.org):

| # | Rollup | Value secured | Stage | Type |
|---|---|---|---|---|
| 1 | Base | $13.11B | 1 | Optimistic |
| 2 | Arbitrum One | $7.21B | 1 | Optimistic |
| 3 | OP Mainnet | $1.40B | 1 | Optimistic |
| 4 | Mantle | $870M | 0 | ZK (since Apr 2026) |
| 5 | Lighter | $852M | 0 | ZK app-chain (perp exchange) |
| 6 | Ink | $836M | 1 | Optimistic (OP Stack) |

Also Starknet $410M (Stage 1), Linea $225M (Stage 0). **No top-six rollup is Stage 2.**

2026 changes:
- Base announced (18 Feb 2026) it is moving off the OP Stack software to its own stack while staying spec-compatible (CONFIRMED). Whether the cutover finished: NOT FOUND.
- **Shutdowns**: Polygon zkEVM (sequencer off 1 July 2026, REPORTED); Blast wind-down announced 2 Oct 2026 (REPORTED); Eclipse stops 31 Mar 2027 (CONFIRMED); Loopring DEX, Zero Network, Mint, Lisk, Moonbeam (SNIPPET). The lesson is in `scaling-interop.md`: a rollup is a business and can close.
- New: MegaETH mainnet 9 Feb 2026 (SNIPPET); Robinhood Chain (Arbitrum-based) mainnet 1 July 2026 (SNIPPET), already about $1.0B TVL.

## 3. Bitcoin and Lightning

| Fact | Label |
|---|---|
| Block height 981,482 on 24 Dec 2026. Subsidy 3.125 BTC. Next halving at block 1,050,000, about **April 2028** (68,518 blocks left; the author's arithmetic at 10 min/block). | CONFIRMED height, mempool.space |
| Hashrate about **847 EH/s**; difficulty 134.68T. | CONFIRMED (estimate) |
| **Bitcoin Core 32.1** (27 Oct 2026) is current. 31.0 (19 Apr 2026) brought cluster mempool and private broadcast. No consensus changes in either. | CONFIRMED, bitcoincore.org |
| **No soft fork activated in 2026.** | CONFIRMED, Optech year in review 18 Dec 2026 |
| BIP-110 (a temporary data-restriction soft fork pushed by the filter camp): enforcing nodes split onto their own chain in August 2026, it stalled, and the BIP was closed 14 Aug. | CONFIRMED, Optech |
| Covenants: BIP-119 CTV still Draft. A BIP-448 bundle (OP_TEMPLATEHASH + CSFS + OP_INTERNALKEY) is published and TEMPLATEHASH runs on signet. A November proposal would activate a five-document script bundle as one soft fork. OP_CAT movement: NOT FOUND. | CONFIRMED / NOT FOUND |
| Post-quantum: **no decision.** BIP-360 (number assigned 18 Dec 2024) was renamed "P2MR" (pay-to-merkle-root) in revision 0.11.0 on 10 Feb 2026; not activated. BIP-361 proposes a phased sunset of quantum-vulnerable spends. Nine developers said on 4 Dec 2026 that PQ signatures are the top priority, with drafts due by end of January 2027. | CONFIRMED, Optech |
| Lightning public capacity: sources disagree, about 3,040 BTC (1 Dec) to 4,451 BTC (a stale July record). No solid figure. | REPORTED |
| Lightning protocol: splicing merged into the BOLT spec (Mar 2026); simple taproot channels and zero-fee commitments added (May 2026); LND 0.21 ships production taproot channels (June 2026). | CONFIRMED, Optech |
| "USDT live on Lightning": a primary launch announcement was NOT FOUND; Lightning Labs' July 2026 post still said stablecoins were "coming soon". | NOT FOUND |

## 4. Solana and other chains

- **Alpenglow is half live.** Votor (voting and finality) replaced Tower BFT in October 2026; Rotor (data propagation) is still planned and Turbine still propagates blocks (Solana developer guide, read by a second reviewer 2026-12-24). The exact day, 21 Oct 2026, is REPORTED only (the official page was rate-limited; check solana.com/upgrades/alpenglow). Target finality about 150 ms, down from about 12.8 s (SNIPPET).
- Firedancer: about 15% of stake on 26 Oct 2026 (SNIPPET). The hybrid "Frankendancer" was retired at Alpenglow activation (SNIPPET).
- No full Solana halt found in 2026. On 12 Aug 2026 a hosting-provider routing failure took 28.8% of stake offline for about 33 minutes; the halt threshold is a third, so it kept finalising (REPORTED). Absence of a found outage is not an uptime record.

Chains by DeFi TVL, DefiLlama 24 Dec 2026 (CONFIRMED), $B: Ethereum 33.11, Base 4.14, Solana 4.08, Tron 4.01, BSC 3.68, Hyperliquid L1 2.33, Arbitrum 1.09, Robinhood Chain 1.00, Monad 0.63, Polygon 0.60, Arc 0.57, Anubis 0.46, Bitcoin 0.44, Avalanche 0.42, Stable 0.40, OP 0.39, Sui 0.39, Plasma 0.34.

2026 mainnets already in a top 20: Robinhood Chain (1 July), Arc (Circle, 16 Sept, announced date), Tempo (Stripe/Paradigm, 18 Mar; stablecoin ranking only), Anubis (April). Launch dates are SNIPPET or official pre-announcement.

## 5. Stablecoins

DefiLlama, 24 Dec 2026 (CONFIRMED). **Total $283.1B** (passed $300B in May 2026, then fell; REPORTED).

| Coin | Supply $B | Share |
|---|---|---|
| USDT | 169.53 | 59.9% |
| USDC | 69.13 | 24.4% |
| USDe (Ethena) | 5.05 | 1.8% |
| USDS (Sky) | 4.52 | 1.6% |
| DAI | 3.61 | 1.3% |

Next: RLUSD 3.14, USDG 2.55, PYUSD 2.43, USD1 1.97.

By chain: Ethereum 46.6%, Tron 32.1%, BSC 5.0%, Solana 4.6%, Hyperliquid 2.0%, Base 1.8%.

## 6. DeFi, RWAs, perps

- **DeFi TVL $60.3B** (DefiLlama, CONFIRMED). Top: Lido 14.93, Aave 14.12, Morpho 8.94, SSV 8.29, Binance staked ETH 6.03, Spark 5.53, JustLend 5.45, Ethena 5.44, Sky 4.49, ether.fi 3.86 ($B). Protocol figures and the chain total use different counting rules; do not add them up.
- DEX TVL leaders: Uniswap v3 1.11, PancakeSwap 1.03, Uniswap v4 0.91, Curve 0.87. Restaking leader EigenCloud 3.26.
- **Tokenized real-world assets (excluding stablecoins): $41.8B** (rwa.xyz, 23 Dec 2026, CONFIRMED), up from $25.0B a year earlier. US Treasuries 15.41, commodities 7.13, stocks 3.64. Top issuers: Securitize 4.57, Ondo 4.18, Spiko 3.80, Franklin Templeton 3.48.
- **Perp DEXs**, one-day snapshot 24 Dec 2026 (REPORTED, Castle Labs): Hyperliquid 42% of volume and 57% of open interest; Variational 17%; Lighter 14%; Aster 8.6%. A 30-day share: NOT FOUND.

## 7. Hacks and failures in 2026

**Over $10B stolen January to early December 2026** (Chainalysis, 17 Dec 2026, CONFIRMED); the same report gives 2025 as $4.34B. About 88% from services, about $1.3B from personal wallets, nearly 86% attributed to North Korea.

| Date | Victim | Amount | Cause as reported | Label |
|---|---|---|---|---|
| 29 Oct | Binance | about $6.36B | Hot-wallet signing infrastructure compromised (TRM's assessment; no root cause published by Binance at the time) | REPORTED |
| 24 Sept | Bitget | $352M to $387M | Wallet backend compromised; spoofed transaction data approved | REPORTED |
| 6 Sept | Liquid Network | about $319M (about $272M returned) | Bug in Elements allowed unbacked L-BTC to be minted | REPORTED |
| 18 Apr | KelpDAO (rsETH) | about $292M | Bridge: poisoned off-chain RPC nodes plus a 1-of-1 verifier setup | REPORTED |
| 1 Apr | Drift | about $285M | Social engineering: pre-signed multisig approvals took admin control | REPORTED |
| 30 Aug | Tectonic (Cronos) | $75M to $124M | Thin-token price pumped, then borrowed against; Cronos halted the chain | REPORTED |
| from 29 July | Coldcard users | about $112M to $116M | Firmware build flaw gave weak seed randomness | REPORTED |
| 9 Oct | Ledger buyers via a reseller | about $93M | Hardware supply-chain implant captured recovery phrases | REPORTED |

Other second-half failures: USD1 depeg to $0.94 on 28 Nov, recovered within about an hour (REPORTED); BounceBit L1 stopped after an exploit (SNIPPET); Balancer holders approved a wind-down (SNIPPET).

Every row is a single secondary source. Before building anything on one of these (a class, a product claim), open a second source.

## 8. ETFs

- US spot BTC ETFs: net assets **$53.98B** (23 Dec 2026, REPORTED). Over $6B left in November.
- US spot ETH ETFs: **$7.59B** (REPORTED). Net flows negative for 2026.
- XRP funds about $572M (REPORTED); SOL funds about $798M (SNIPPET). Spot SOL and XRP funds began in late 2025.
- 2026 launches (SNIPPET): BlackRock staked-ether ETF (12 Mar); HYPE funds (May to June).

## 9. Agent payments and prediction markets

- **x402 real volume is small**: about $1.6M to $1.75M a month after wash-trade filtering (two trackers, REPORTED); a third tracker shows $15.9M. An earlier Artemis estimate put about 81% of x402 volume as gamed (SNIPPET). Stripe/Tempo's MPP on-chain: $11,590 in November 2026. Google AP2 was donated to the FIDO Alliance (SNIPPET); real usage NOT FOUND.
- **Prediction markets**, November 2026 (The Block, REPORTED): Kalshi $124.6B, Polymarket US $17.1B, Polymarket international $4.8B. DefiLlama's 30-day figures are far lower (Kalshi $20.3B); the two series are not comparable and the gap was not resolved. The legal status of these venues is not graded in this file beyond the CFTC row in section 10.
- Legal: sports contracts are split in the appeals courts (3rd Circuit for Kalshi; 9th, 6th and 4th against). A Supreme Court petition is pending with no decision on review. CFTC final rule effective 8 Feb 2027.

## 10. US regulation

Reference only, not legal advice. Anything you would act on goes to a licensed professional.

| Area | State on 24 Dec 2026 | Label |
|---|---|---|
| **GENIUS Act** (stablecoins, Pub. L. 119-27, signed 18 July 2025) | Takes effect on the earlier of **18 Jan 2027** (the 18-month backstop in section 20) or 120 days after final rules. The ban on service providers offering non-permitted stablecoins runs on a separate three-year clock under section 3(b) (a second reviewer's read of the source, 2026-12-24; not re-opened by the author). Final rules: OCC (21 Oct 2026), FDIC (10 Dec), Treasury state-regime rule (23 Dec). Fed: proposal only (SNIPPET: an unopened search summary, not a confirmed read). FinCEN/OFAC issuer AML rule and NCUA final: NOT FOUND. Issuers may not pay holders yield; the OCC's final rule looks at indirect yield case by case (REPORTED). | CONFIRMED |
| **Market structure (CLARITY Act, H.R.3633)** | **Not law.** House passed July 2025; Senate cloture failed 49 to 50 on 15 Sept 2026; lapses with the Congress about 3 Jan 2027. | CONFIRMED |
| **SEC** | Joint SEC/CFTC interpretation effective 23 Mar 2026 sorts tokens into five groups (digital commodities, collectibles, tools, stablecoins, digital securities) and names BTC, ETH, SOL, XRP, ADA, AVAX, LINK, DOGE and others as digital commodities. Howey still governs. "Regulation Crypto Assets" (exemptions and a safe harbor) is **proposed only**. A temporary exemption order (17 Sept 2026) allows tokenized-stock trading venues under caps. | CONFIRMED |
| **CFTC** | Spot crypto may list on CFTC-registered exchanges (Dec 2025). First US perpetual approved (bitcoin, 29 May 2026). Prediction-market final rule effective 8 Feb 2027. | CONFIRMED |
| **IRS** | 1099-DA: gross proceeds for sales from 1 Jan 2025; basis for covered assets acquired from 2026 and held in the same custodial account. Staking, wrapping, lending and liquidity provision still excepted from broker reporting. DeFi broker rule repealed (Apr 2025). **Wash-sale rule (26 USC 1091) is not applied to ordinary crypto held as property, but it does apply to tokenized securities**: Form 1099-DA box 1i reports wash-sale loss disallowed for them (CONFIRMED, IRS instructions). H.R.10357 would extend it to digital assets generally and cleared committee 38 to 5 but is not law. No de minimis tax exemption has passed. | CONFIRMED; the bill's committee vote is SNIPPET |
| **FinCEN** | Withdrew both the unhosted-wallet and the mixer proposals on 5 Oct 2026. The 2019 guidance (non-custodial software is generally not money transmission) is still posted. | CONFIRMED |
| **Developer liability** | Roman Storm (Tornado Cash): convicted Aug 2025 on one count; retrial on the others set for 26 Apr 2027; ruling on acquittal reported due 8 Jan 2027. Samourai developers sentenced to 5 and 4 years (Nov 2025). | REPORTED |
| **States** | California DFAL licensing in force from 1 July 2026. New York proposed a GENIUS-aligned stablecoin rule. | CONFIRMED |
| **Federal bitcoin reserve** | Executive order of Mar 2025 holds forfeited BTC. A bill (H.R.8957) was reported out of committee Nov 2026; not passed. | CONFIRMED |
| **Bank charters** | OCC trust-charter approvals for Coinbase and Kraken's parent (SNIPPET). Fed "skinny" payment account: still a proposal (CONFIRMED). | mixed, see cell |

## 11. EU and UK

- MiCA transitional period ended **1 July 2026**: providers without a valid legal route must wind down EU business (CONFIRMED, ESMA). The routes are a CASP authorisation (Article 59) or, for eligible financial institutions such as banks and investment firms, notification under Article 60.
- DAC8 (tax reporting by crypto providers) applies from 1 Jan 2026; first exchange of data by 30 Sept 2027 (CONFIRMED).
- UK regime expected in force **25 Oct 2027** (CONFIRMED, FCA).

## 12. Dates to recheck

| Date | What |
|---|---|
| 3 Jan 2027 | CLARITY Act lapses with the 119th Congress |
| 8 Jan 2027 | Storm acquittal ruling (reported) |
| 18 Jan 2027 | GENIUS Act effective |
| 26 Jan 2027 | Glamsterdam mainnet (tentative) |
| end Jan 2027 | Bitcoin post-quantum drafts due |
| 8 Feb 2027 | CFTC prediction-market rule effective |
| 31 Mar 2027 | Eclipse shuts down |
| 26 Apr 2027 | Storm retrial |
| about Apr 2028 | Bitcoin halving |

## 13. Live sources (free, no key unless noted)

| Need | Source |
|---|---|
| Bitcoin height, fees, hashrate | `mempool.space/api` |
| Bitcoin Core releases; soft-fork news | bitcoincore.org; bitcoinops.org newsletters |
| Ethereum fork status | ethereum.org/roadmap; eips.ethereum.org; `ethereum/consensus-specs` mainnet config |
| Gas, blocks | etherscan.io |
| Rollup stages and value secured | ethbeat.org (formerly l2beat.com) |
| Stablecoin supply | `stablecoins.llama.fi/stablecoins` |
| TVL by protocol and chain | `api.llama.fi/protocols`, `api.llama.fi/v2/chains` |
| Hacks | `api.llama.fi/hacks`; Chainalysis and TRM blogs |
| Tokenized assets | app.rwa.xyz |
| US rules | govinfo.gov; sec.gov; cftc.gov; occ.gov; irs.gov/filing/digital-assets; fincen.gov. congress.gov and federalregister.gov blocked automated reads on 24 Dec 2026: leave them alone, use govinfo. |
| EU | esma.europa.eu; eur-lex.europa.eu |
