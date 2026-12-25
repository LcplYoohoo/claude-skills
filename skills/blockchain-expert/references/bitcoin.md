# Bitcoin

Evidence grade: protocol facts are from the Bitcoin source, BIPs and Bitcoin Optech unless marked. Lines marked **(check)** are time-sensitive: confirm against `current-state.md` or a live source before stating them as present fact.

## Contents
1. What it is and what it is for
2. Supply and the halving
3. Mining
4. Transactions and Script
5. Address types
6. The upgrades that matter
7. Lightning
8. Other layers and "Bitcoin L2s"
9. Ordinals, inscriptions, runes
10. Fees and the security budget
11. Governance and the soft-fork debates
12. Institutions: ETFs, treasuries, reserves
13. Privacy
14. Running a node; reading the chain

---

## 1. What it is

Launched 3 January 2009 by the pseudonymous Satoshi Nakamoto (white paper: 31 October 2008). A UTXO ledger secured by SHA-256 proof of work, ~10-minute blocks, deliberately limited scripting. Design priority order: do not break, stay verifiable on cheap hardware, change slowly. It is used mainly as a store of value and settlement asset; payments happen on Lightning or on custodial rails.

Units: 1 BTC = 100,000,000 satoshis (sats).

## 2. Supply and the halving

- Hard cap just under 21,000,000 BTC, enforced by every node.
- New coins enter only as the block subsidy, which halves every 210,000 blocks (~4 years): 50 → 25 (Nov 2012) → 12.5 (July 2016) → 6.25 (May 2020) → **3.125 (April 2024, block 840,000)** → 1.5625 at block 1,050,000, expected around **April 2028**. Last fraction is mined around 2140.
- About 19.9 to 20 million are mined (roughly 95%) **(check)**. An estimated 3 to 4 million are lost for good (estimate from chain-analysis firms; unprovable). Satoshi's ~1.1 million have never moved.

The "four-year cycle" trading narrative is built on the halving schedule. The supply fact is certain; the price pattern is three or four data points.

## 3. Mining

- Miners assemble a block, then vary a nonce until the double-SHA-256 of the header is below the target. Only ASICs (purpose-built chips) are competitive. Main makers: Bitmain, MicroBT, Canaan; Bitaxe is the open-source hobby miner.
- **Difficulty** retargets every 2,016 blocks to hold ~10 minutes.
- **Hashrate** is in the high hundreds of exahashes per second to around 1 zettahash **(check)**.
- **Pools**: miners pool work and split rewards. Foundry USA and AntPool together have repeatedly exceeded 50% of blocks. The pool chooses the block template unless miners use Stratum V2 or a decentralised pool (OCEAN/DATUM), so pool concentration is a real censorship-surface, softened by the fact that miners can switch pools in minutes.
- **Economics**: revenue = subsidy + fees, priced in "hashprice" ($ per petahash per day). Costs = power (the dominant one), hardware, hosting. After each halving the least efficient machines shut off. Many public miners have pivoted capacity to AI/HPC hosting since 2024.
- **Home/hobby mining** is a lottery, not income. A Bitaxe at ~1 TH/s against a ~1 ZH/s network finds a block on average once in tens of thousands of years.
- **Merged mining**: the same work secures another chain (Namecoin, RSK, and Dogecoin merge-mined with Litecoin).

## 4. Transactions and Script

A transaction spends inputs (references to earlier outputs plus the data that unlocks them) and creates outputs (an amount plus a locking script). Fee = inputs − outputs.

**Script** is a small stack language with no loops and no state. It can express: one signature, m-of-n multisig, hash locks (reveal a secret), time locks (`OP_CHECKLOCKTIMEVERIFY` absolute, `OP_CHECKSEQUENCEVERIFY` relative), and combinations. That is enough for payment channels (Lightning), atomic swaps and vaults of limited kinds. It is not enough for general contracts: a script cannot inspect the transaction that spends it (no **covenants**) or keep state.

**Miniscript / descriptors** are the modern way wallets describe spending conditions so that backups are portable.

**PSBT** (partially signed Bitcoin transaction, BIP-174/370) is the file format for passing an unsigned transaction between a watch-only wallet, hardware signers and co-signers.

## 5. Address types

| Prefix | Type | Notes |
|---|---|---|
| `1…` | P2PKH (legacy) | Large single-signature inputs, so higher fees than SegWit or Taproot for the same payment. Not always the largest: a legacy P2SH multisig input is bigger. Compare whole-transaction virtual size at the same fee rate. |
| `3…` | P2SH | Script hash; old multisig and wrapped SegWit. |
| `bc1q…` | P2WPKH / P2WSH (native SegWit, Bech32) | Default for most wallets. |
| `bc1p…` | P2TR (Taproot, Bech32m) | Schnorr; public key is on chain in the output. |

An **xpub** (extended public key) lets software derive the non-hardened addresses below it and watch their balance without being able to spend. It covers one branch only: one account, one script type, one derivation path. A wallet with several accounts or address types has several xpubs, and a balance check from one of them is partial. Handing someone an xpub hands them the entire history for that branch.

## 6. The upgrades that matter

- **SegWit (Aug 2017)**: moved signatures to a separate "witness" structure, fixed transaction malleability (the bug that blocked Lightning), and raised effective capacity by counting witness bytes at a quarter weight (the 4,000,000 weight-unit limit).
- **Taproot (Nov 2021; BIPs 340/341/342)**: Schnorr signatures, key aggregation (MuSig2: an n-of-n multisig looks like one key), and MAST (only the script branch actually used is revealed). Also loosened script size limits, which is what made inscriptions possible.
- **Mempool/relay policy, not consensus**: full-RBF became default in Bitcoin Core 28; package relay and TRUC (v3) transactions landed across 28/29 to make Lightning fee-bumping safe. Bitcoin Core 30 (Oct 2025) raised the default `OP_RETURN` data limit, which split opinion hard enough that a minority of nodes moved to the Bitcoin Knots client. Core 31.0 (Apr 2026) brought cluster mempool; 32.1 was current at the Dec 2026 snapshot (`current-state.md`). The filter camp's BIP-110 soft-fork attempt split onto its own chain and stalled in Aug 2026.

## 7. Lightning

A network of two-party **payment channels**. Two people lock coins in a 2-of-2 output on chain, then trade signed updates off chain; only open and close touch the chain. Payments hop across channels using hash-time-locked contracts (HTLCs), so no intermediate node can steal.

- Speed: sub-second. Fees: fractions of a cent, set by routing nodes.
- **Liquidity is directional.** You can only receive up to the amount sitting on the other side of your channels ("inbound liquidity"). This is the main UX wall and why Lightning Service Providers (LSPs) exist.
- You (or a watchtower) must be online to catch a counterparty publishing an old state.
- Implementations: LND (Lightning Labs), Core Lightning (Blockstream), Eclair (ACINQ), LDK (Spiral, a library).
- Invoices: BOLT11 (one-time), **BOLT12 offers** (reusable, better privacy), LNURL / Lightning Address (`name@domain`).
- Public capacity has hovered around 4,000 to 5,000 BTC for years **(check)**. Capacity understates use: custodial apps (Cash App, Strike, Coinbase, Binance, Kraken) route a large share of payments, and private channels are not counted.
- **Taproot Assets** (Lightning Labs) carries other assets, notably USDT, over Lightning channels. Announced with Tether in Jan 2025. A primary launch announcement for USDT on Lightning mainnet was NOT FOUND in the Dec 2026 check; do not state it as live.
- Honest read: Lightning works well for small payments between custodial apps and for technically capable self-custody users. Non-custodial Lightning for normal people is still hard. Alternatives growing in the same niche: **Ark** (shared UTXO, off-chain "virtual UTXOs", operator-coordinated) and **ecash mints** (Cashu, Fedimint: custodial but private, federated in Fedimint's case), and **Spark** (statechain-based, from Lightspark).

## 8. Other layers and "Bitcoin L2s"

"Bitcoin L2" is a marketing term covering very different trust models. Sort by the only question that matters: **who can take the BTC?**

| Design | Examples | Who holds the BTC |
|---|---|---|
| Payment channels | Lightning | You and your counterparty; unilateral exit enforced by Bitcoin. Real L2. |
| Federated sidechain | Liquid (Blockstream), Rootstock/RSK (merge-mined, federated peg) | A named federation multisig. |
| Wrapped BTC on another chain | WBTC (BitGo + BiT Global), cbBTC (Coinbase), tBTC (Threshold, decentralised signer set) | A custodian or signer network. |
| "BitVM" bridges and rollups | BitVM2-based designs (Citrea, BOB, Bitlayer and others) | 1-of-n honesty assumption among a fixed operator set; fraud proven on Bitcoin. Newer, improving. **(check which are live with real BitVM bridges)** |
| Staking / restaking BTC | Babylon | BTC stays on Bitcoin in a time-locked script and can be slashed. |
| Separate chain with BTC branding | Stacks | Own consensus and token, anchors to Bitcoin; sBTC peg is a signer set. |

A true trust-minimised two-way peg for a general rollup needs a Bitcoin change (a covenant or ZK-verify opcode). None is activated **(check)**.

## 9. Ordinals, inscriptions, runes

- **Ordinals** (Casey Rodarmor, Jan 2023): a convention for numbering individual sats so one can be tracked and traded. Pure social convention; Bitcoin itself knows nothing about it.
- **Inscriptions**: arbitrary data (images, text) placed in the witness of a Taproot spend and attached to a sat. Bitcoin-native NFTs, data fully on chain.
- **BRC-20**: fungible tokens done as JSON inscriptions, tracked by off-chain indexers. Clumsy and fee-heavy.
- **Runes** (launched at the April 2024 halving): Rodarmor's cleaner fungible-token protocol using `OP_RETURN`. Halving-block fees hit records because of it.
- Activity is spiky: fee spikes in 2023 and spring 2024, then long quiet stretches. The lasting effects are the filter/spam argument (see section 11) and proof that demand for block space can come from things other than payments.

## 10. Fees and the security budget

Miners are paid subsidy + fees. The subsidy halves forever, so long-run security depends on fee revenue (or on price rising enough to offset each halving). Fees are usually a few percent of miner revenue outside congestion spikes. Whether that is a real problem is an open debate with serious people on both sides: one side says a low fee floor invites cheap reorgs decades out; the other says security needed scales with value moved, miners adapt, and it is a 2040s problem. Label any confident claim either way as opinion.

Fee estimation in practice: mempool.space shows the current sat/vB needed for next-block, 30-minute and 1-hour confirmation.

## 11. Governance and the soft-fork debates

There is no foundation that decides. Changes are proposed as BIPs, argued on the mailing list and Delving Bitcoin, implemented mainly in Bitcoin Core, and activated only with overwhelming agreement. SegWit took about two years of conflict (the "block size war", ending in the Bitcoin Cash split and the failed SegWit2x). Taproot was uncontroversial and still took years.

Open proposals **(check status; none activated as of mid-2026 to my knowledge)**:
- **OP_CTV (BIP-119)** and **OP_CSFS (BIP-348)**: narrow covenants; better vaults, cheaper Lightning/Ark constructions. The bundle with the most developer signatures in 2025.
- **OP_CAT (BIP-347)**: re-enables concatenation; surprisingly powerful (enables covenants and STARK verification by composition).
- **BIP-360** (first drafted as P2QRH; since Feb 2026 "P2MR", pay-to-merkle-root: a Taproot-like output without the quantum-exposed key path) and related post-quantum signature work; BIP-361 proposes phasing out quantum-vulnerable spends. Nothing activated (`current-state.md`). Also the unresolved question of what to do with exposed old coins.
- **Filters / OP_RETURN**: the Core-versus-Knots argument over whether nodes should try to filter non-payment data by policy. A relay-policy fight, not a consensus change, but the loudest governance dispute since 2017.

## 12. Institutions

- **Spot Bitcoin ETFs** were approved in the US on 10 January 2024. BlackRock's IBIT became the largest; total US spot ETF holdings passed 1 million BTC during 2025 **(check current)**. In-kind creation/redemption was allowed from mid-2025. ETF holders own shares, not bitcoin; the coins sit mostly with Coinbase Custody.
- **Corporate treasuries**: Strategy (formerly MicroStrategy) holds over 600,000 BTC, financed by equity and convertible debt **(check)**. Dozens of copycat "treasury companies" formed in 2025; several traded below the value of their holdings by late 2025, which removes their ability to buy more.
- **Governments**: a US Strategic Bitcoin Reserve was created by executive order on 6 March 2025, to hold forfeited BTC without selling; no budgeted purchases as of mid-2026 to my knowledge **(check)**. El Salvador made BTC legal tender in 2021 and walked back the mandate in early 2025 under its IMF deal, while continuing to hold.
- **Accounting**: US GAAP (ASU 2023-08) lets companies carry crypto at fair value from fiscal years starting after 15 Dec 2024.

## 13. Privacy

Weak by default. Every transaction is public; heuristics (common-input ownership, change detection, address reuse) cluster addresses into wallets, and exchange KYC ties clusters to names. Tools: avoid address reuse (default in every HD wallet), coin control, CoinJoin (JoinMarket, Wasabi; Samourai's Whirlpool was shut by US prosecution in 2024), PayJoin, Lightning for small payments, silent payments (BIP-352: a reusable static address that produces unlinkable on-chain outputs). Legal status of privacy tools: see `regulation-us-eu.md`.

## 14. Running a node; reading the chain

- Bitcoin Core on any PC with ~1 TB disk verifies everything. A pruned node needs under 10 GB after sync. Node-in-a-box options: Umbrel, Start9, RaspiBlitz.
- Free read APIs, no key: `mempool.space/api` and `blockstream.info/api` (Esplora). Address balance, UTXOs, transactions, fee estimates, block data.
- Explorers: mempool.space, blockstream.info, blockchair.com. Ordinals: ordinals.com.
- A value "as of a date" for an address is computable from public data: UTXO set at the last block before midnight × a price source. This is the mechanic behind date-of-death and year-end wallet statements.
