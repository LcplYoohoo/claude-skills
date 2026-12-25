# The other chains, compared

Evidence grade: design facts are from each project's documentation as the author knew it to mid-2026. Validator counts, speeds, market position and "who is winning" move constantly: numbers here are orders of magnitude, and current rankings live in `current-state.md`. Marketing TPS figures are left out on purpose; they are lab numbers.

## Contents
1. One-screen comparison
2. Solana
3. BNB Chain and Tron
4. Move chains: Sui and Aptos
5. Cosmos and app-chains
6. Polkadot
7. Avalanche
8. Hyperliquid
9. New high-speed EVM chains: Monad, MegaETH, Sei, Sonic, Berachain
10. Stablecoin and corporate chains: Tempo, Arc, Plasma, Stable, Robinhood Chain, Base
11. Payments ledgers: XRP Ledger, Stellar, Hedera
12. Older designs still in use: Cardano, Litecoin, Dogecoin, Bitcoin Cash, Tezos, Algorand, NEAR, TON
13. Privacy chains: Monero, Zcash, Canton, Aztec
14. Special-purpose networks: Bittensor, Filecoin, Arweave, Chainlink, DePIN
15. Permissioned and bank ledgers
16. How to size up a chain you have not seen before

---

## 1. One-screen comparison

| Chain | Consensus | Contracts in | Address looks like | Finality (normal) | Validators | What it is used for |
|---|---|---|---|---|---|---|
| Bitcoin | PoW (SHA-256) | Script (limited) | `bc1q…`, `bc1p…`, `1…`, `3…` | Probabilistic; 6 blocks ≈ 1 h | Thousands of nodes; a few pools mine most blocks | Store of value, settlement |
| Ethereum | PoS (Gasper) | Solidity / EVM | `0x` + 40 hex | ≈ 13 min | Hundreds of thousands | Stablecoins, DeFi, rollup settlement |
| Solana | PoS (Alpenglow's Votor since Oct 2026; Rotor pending) | Rust / SVM | Base58, 32 to 44 chars | Sub-second to seconds | Around a thousand | Trading, memecoins, payments |
| BNB Chain | Proof of staked authority | Solidity / EVM | `0x…` | Seconds | Tens | Retail DeFi, Binance ecosystem |
| Tron | Delegated PoS | Solidity-like / TVM | Starts with `T` | About a minute | 27 block producers | USDT transfers |
| Sui | PoS BFT (Mysticeti) | Move | `0x` + 64 hex | Sub-second | About a hundred | Consumer apps, DeFi |
| Aptos | PoS BFT | Move | `0x` + 64 hex | Sub-second | About a hundred | Payments, DeFi |
| Cosmos chains | CometBFT | Go modules, CosmWasm | Bech32 with a chain prefix (`cosmos1…`, `osmo1…`) | Instant (one block) | 50 to 180 each | App-specific chains |
| Avalanche | Snow family PoS | Solidity / EVM (C-Chain) | `0x…` | 1 to 2 s | Around a thousand | DeFi, institution-run L1s |
| Hyperliquid | HyperBFT PoS | Native order book + EVM | `0x…` | Sub-second | About two dozen | Perpetual futures |
| XRP Ledger | Federated agreement (trusted validator lists) | Limited native features; hooks/EVM sidechain | Starts with `r` (+ destination tag) | 3 to 5 s | About 35 on the default list | Payments, RLUSD |
| Stellar | Federated Byzantine agreement | Rust / Soroban (WASM) | Starts with `G` (+ memo) | About 5 s | Tens | Remittance, tokenized funds |
| Cardano | PoS (Ouroboros) | Plutus / Aiken (eUTXO) | `addr1…` | Probabilistic, minutes | About 3,000 pools | Staking, slower-moving DeFi |
| TON | PoS BFT, sharded | Tact / FunC | `UQ…` / `EQ…` | About 5 s | Hundreds | Telegram apps |
| Monad | PoS BFT, parallel EVM | Solidity / EVM | `0x…` | About 1 s | About 150 to 200 | DeFi |

## 2. Solana

Launched March 2020 (Anatoly Yakovenko, Solana Labs; now Anza maintains the main client, Agave). Design goal: one very fast shared state on powerful hardware rather than many chains.

- **Accounts model**: programs (contracts) are stateless code; data lives in separate accounts the program owns. A transaction must list every account it will touch, which is what lets the runtime (Sealevel) run non-overlapping transactions in parallel.
- **Tokens**: SPL Token and Token-2022 (extensions: transfer fees, confidential transfers, transfer hooks, permanent delegate). Each wallet holds each token in a separate token account; the **associated token account** is the default address for it, but an owner can have other accounts for the same mint, so a balance check enumerates all of them under both token programs. A token's **mint authority** and **freeze authority** are the first two things to check on any Solana token: if they are not revoked, supply can be inflated or your balance frozen.
- **Fees**: 5,000 lamports (0.000005 SOL) per signature plus an optional priority fee priced per compute unit. Fee markets are local to the accounts being contended. **Rent**: accounts must hold a minimum SOL balance (about 0.002 SOL for a token account), refundable when closed.
- **Consensus**: historically Proof of History (a verifiable clock) plus Tower BFT, about 400 ms slots and about 12.8 s finality. **Alpenglow** has two parts that did not ship together: **Votor** (voting and finality) replaced Tower BFT in October 2026 per Solana's own developer guide (a second reviewer's read, 2026-12-24); **Rotor** (data propagation) is still planned, with Turbine still propagating blocks. The exact activation day is single-source; see `current-state.md`.
- **Clients**: Agave, Jito-Solana (Agave plus an MEV block engine; the majority of stake), and **Firedancer** (Jump Crypto, written from scratch in C). A second independent client is the main answer to the outage history.
- **Outages**: several multi-hour halts in 2021 to 2022, February 2023, and 6 February 2024 (about 5 hours). None since that the author knows of to mid-2026; a near miss in August 2026 is in `current-state.md`.
- **Economics**: inflation started at 8% falling 15% a year toward 1.5%; about two thirds of SOL is staked; delegation is native. Liquid staking: Jito (jitoSOL), Marinade, Sanctum. 50% of base fees are burned; priority fees go to the validator (since SIMD-96, 2025).
- **Ecosystem**: Jupiter (aggregator, perps), Raydium, Orca, Meteora (DEXs), Kamino (lending), Drift (perps), pump.fun (memecoin launchpad, bonding curves), Phantom and Solflare (wallets), Helius and Triton (RPC). Explorers: Solscan, Solana Explorer.
- **Developer stack**: Rust with the Anchor framework; TypeScript clients with `@solana/kit`. IDL files play the role of the EVM ABI.
- **Trade-offs**: validator hardware and bandwidth are expensive (data-centre class), the validator count fell from about 1,900 to under 1,000 after the foundation cut delegation subsidies in 2025, and most activity is speculative trading.

## 3. BNB Chain and Tron

**BNB Chain** (BSC): an Ethereum fork run by a small validator set closely tied to Binance. Cheap and fast (sub-second blocks after its 2025 upgrades). Home of PancakeSwap and a large retail user base. opBNB is its OP Stack L2. The honest description: a low-cost EVM with a corporate sponsor, not a neutral settlement layer.

**Tron**: delegated PoS with 27 elected "super representatives", founded by Justin Sun. Its real product is **USDT transfers**: about a third of all stablecoin supply sits on Tron (see `current-state.md`), heavily used for remittance and trade in emerging markets. Fees work through staked "energy" and "bandwidth" rather than a simple gas price; a USDT transfer without staked energy costs a few dollars' worth of TRX. Addresses start with `T`. It also carries a disproportionate share of illicit stablecoin flows in chain-analysis reports, and Tether freezes Tron addresses regularly.

## 4. Move chains: Sui and Aptos

Both grew out of Meta's cancelled Diem project and use **Move**, a language where assets are "resources" that cannot be copied or silently dropped, which removes whole classes of EVM bugs.

- **Sui** (Mysten Labs): state is made of **objects** with owners. Transactions touching only objects you own skip consensus ordering entirely; shared objects go through Mysticeti BFT. Features: zkLogin (sign in with a Google-style account, proven in zero knowledge), sponsored transactions, programmable transaction blocks, Walrus (storage network), DeepBook (native order book). In May 2025 the Cetus DEX lost about $223M and validators collectively **froze about $162M** of the stolen funds, later returned by a governance vote: effective, and proof that the validator set can intervene.
- **Aptos** (Aptos Labs): account-based Move, Block-STM optimistic parallel execution, AptosBFT. Positioning leans toward payments and tokenized funds.

## 5. Cosmos and app-chains

Not one chain but a toolkit: the **Cosmos SDK** (build a chain in Go), **CometBFT** (Tendermint consensus: instant finality, halts rather than forks if more than a third of stake is offline), and **IBC** (a light-client based messaging protocol, the most trust-minimised bridge design in production).

Chains built this way: Cosmos Hub (ATOM), Osmosis (DEX), Celestia (data availability), dYdX v4 (perps), Injective, Sei, Noble (native USDC issuance for the IBC world), Akash (compute), THORChain (native cross-chain swaps), Babylon (Bitcoin staking), and many corporate or app chains. Addresses are Bech32 with a per-chain prefix; the same key gives a different-looking address on each chain.

The recurring problem is value capture: each chain has its own token and security budget, and the Hub token never became necessary to the others.

## 6. Polkadot

A **relay chain** provides shared security and finality to many parallel chains (parachains, built with the Substrate framework, now "Polkadot SDK"). Nominated PoS; XCM for cross-chain messages; Kusama is the canary network. "Polkadot 2.0" replaced year-long parachain slot auctions with buying block space on demand ("agile coretime"). A capped DOT supply was voted in during 2025. JAM is the proposed successor architecture. Technically respected, low usage relative to its engineering.

## 7. Avalanche

Snow-family consensus (repeated random sampling of validators; fast probabilistic finality). Three built-in chains: C-Chain (EVM, where almost all activity is), P-Chain (staking and coordination), X-Chain (assets). Since the Avalanche9000 upgrade (December 2024) anyone can launch a sovereign "Avalanche L1" (formerly "subnet") cheaply with its own validator set; these are popular with institutions and games wanting their own rules.

## 8. Hyperliquid

A purpose-built L1 for a perpetual futures exchange. **HyperCore** is a fully on-chain central limit order book (every order, cancel and liquidation is a transaction); **HyperEVM** is an EVM that can read and write to it. HyperBFT consensus, a small validator set, sub-second finality, no gas for trading.

- No venture funding; a 31% airdrop of HYPE in November 2024; most trading fees buy back HYPE through an "assistance fund".
- HLP is the protocol's own market-making and liquidation vault, open to depositors.
- **HIP-3** lets anyone who stakes enough HYPE deploy their own perp markets (stocks, commodities, pre-IPO); these became a large share of volume in 2026 per `current-state.md`.
- USDH is its native stablecoin (issuer chosen by validator vote in September 2025).
- Centralisation shows in incidents: in March 2025 validators delisted a manipulated market (JELLY) and settled it at a price favourable to the protocol vault.
- Largest perp DEX by a wide margin; share figures in `current-state.md`. It does not serve US persons by its terms.

## 9. New high-speed EVM chains

All keep Solidity compatibility and attack execution speed.

- **Monad** (mainnet 24 November 2025): optimistic parallel execution, a custom state database, MonadBFT, about 0.4 to 0.5 s blocks.
- **MegaETH** (an Ethereum L2 with a single high-performance sequencer; mainnet reported February 2026): about 10 ms "mini-blocks", real-time feel, trust placed in the sequencer plus fraud proofs.
- **Sei**: parallel EVM on a Cosmos base, moving to EVM-only.
- **Sonic** (formerly Fantom): fast EVM with fee-sharing to developers.
- **Berachain**: "proof of liquidity", where validator rewards are steered to liquidity providers. TVL fell sharply after the launch incentives faded.

Pattern worth remembering: a new chain launches with incentives, TVL arrives, incentives end, TVL leaves. Look at fees paid by users, not TVL in the first six months.

## 10. Stablecoin and corporate chains

The 2025 to 2026 wave: companies with distribution launching their own chains so they keep the fees and control the rules.

| Chain | Sponsor | What it is |
|---|---|---|
| **Base** | Coinbase | Ethereum L2 (OP Stack, moving to its own stack in 2026). Largest rollup. No token so far; Coinbase keeps sequencer profit. |
| **Robinhood Chain** | Robinhood | Arbitrum-based L2 for tokenized stocks (mainnet July 2026, reported). |
| **Tempo** | Stripe and Paradigm | Payments L1: fees payable in stablecoins, payment-lane block space, EVM. Mainnet March 2026 (reported). |
| **Arc** | Circle | L1 with USDC as the gas token, built-in FX, optional privacy. Mainnet September 2026 (announced date). |
| **Plasma** | Tether-aligned (Bitfinex) | Bitcoin-anchored EVM chain with zero-fee USDT transfers. Mainnet September 2025. |
| **Stable** | Tether-aligned | USDT as the gas token. Mainnet December 2025. |
| **Unichain, Ink, World Chain, Soneium** | Uniswap, Kraken, World, Sony | OP Stack L2s. |

What this means: block space is becoming a commodity run by whoever owns the users. A chain "launching" is no longer news; who settles real payment volume on it is.

## 11. Payments ledgers

- **XRP Ledger** (2012): validators agree using overlapping trusted lists rather than stake or work; no mining, no block reward, 100 billion XRP created at genesis with a large share held and escrowed by Ripple. Built-in features instead of general contracts: a native order-book DEX, escrow, payment channels, trust lines for issued tokens, an AMM. **Destination tags** identify the customer at an exchange: omit one and the deposit is lost in the exchange's pooled wallet. The SEC case ended in 2025 with a $125M penalty and the 2023 ruling intact (exchange sales to the public were not securities sales; direct institutional sales were). Ripple's RLUSD stablecoin launched December 2024.
- **Stellar** (2014, a fork of the Ripple idea by Jed McCaleb): cheap payments, "anchors" that issue fiat tokens, Soroban smart contracts since 2024. Franklin Templeton's tokenized money fund started here. Uses a **memo** the same way XRP uses a tag.
- **Hedera**: hashgraph consensus run by a council of large companies; fees fixed in dollars; permissioned validator set.

## 12. Older designs still in use

- **Cardano**: extended UTXO model, research-first development, Haskell-family tooling (Plutus, Aiken), on-chain governance since the 2024 to 2025 Chang upgrades. Large staking community, small DeFi.
- **Litecoin** (Scrypt PoW, 2.5 min blocks, MWEB optional privacy), **Dogecoin** (merge-mined with Litecoin, no supply cap, 10,000 DOGE per block forever), **Bitcoin Cash** (the 2017 big-block fork).
- **Tezos**: pioneered self-amending on-chain governance and liquid PoS. **Algorand**: instant-finality pure PoS.
- **NEAR**: sharded, human-readable account names, now positioned around "chain abstraction" and intents (one account acting across many chains).
- **TON**: designed by Telegram, abandoned under SEC pressure in 2020, continued by the community, then re-adopted as Telegram's exclusive chain for mini apps in 2025. Asynchronous, sharded contracts make it unlike the EVM to program. USDT on TON is used inside Telegram wallets.

## 13. Privacy chains

- **Monero**: private by default. Ring signatures hide the sender among decoys, stealth addresses hide the receiver, RingCT hides amounts. Delisted from most regulated exchanges. Tracing is not impossible (timing and decoy analysis) but is far harder than on any transparent chain.
- **Zcash**: optional privacy using zk-SNARK shielded pools; transparent addresses behave like Bitcoin. Had a sharp revival in late 2025 as shielded usage grew.
- **Canton** (Digital Asset): a privacy-preserving network for regulated institutions, where each party sees only its own contracts; used in DTCC's tokenized-collateral work.
- **Aztec**: a privacy-first ZK rollup on Ethereum. Privacy on Ethereum itself: Railgun, Privacy Pools (deposits prove they are not from a flagged set).

## 14. Special-purpose networks

- **Bittensor (TAO)**: a network of "subnets", each a competition where miners produce some AI-related output and validators score it; TAO emissions flow to the subnets the market values. 21 million cap, first halving December 2025. Since February 2025 ("dynamic TAO") each subnet has its own token priced against TAO in a pool. Honest state: the incentive design is novel; evidence that subnets produce services people pay for outside the token economy is thin.
- **Filecoin** (pay-over-time storage deals with proofs), **Arweave** (pay once, store permanently), **IPFS** (content addressing with no built-in payment; files disappear unless someone pins them).
- **Chainlink**: not a chain. A network of oracle nodes delivering prices, proof of reserves and cross-chain messages (CCIP) to contracts on other chains. See `defi.md`.
- **DePIN** (decentralized physical infrastructure): Helium (wireless), Hivemapper (street imagery), Render and io.net (GPU), Grass (bandwidth). The test for each: is demand-side revenue from real customers larger than the token rewards paid to suppliers. Usually it is not.

## 15. Permissioned and bank ledgers

Hyperledger Fabric and Besu, R3 Corda, and bank platforms such as JPMorgan's Kinexys run among known parties with no public token. They solve shared record-keeping between institutions, not trust between strangers. The trend since 2024 is banks moving toward public chains with permissioned tokens (deposit tokens, tokenized funds with allow-lists) instead of private chains.

## 16. How to size up a chain you have not seen before

1. **Who can stop or reverse it?** Count the validators, then count how many entities control a third (halt) and two thirds (rewrite) of stake. Check whether a foundation or company holds an upgrade key.
2. **Has it ever halted, frozen funds or rolled back?** Search its incident history.
3. **What does it cost to run a node?** If nobody outside the company can, "decentralised" is a claim.
4. **Who pays fees, and how much?** Daily fees from users (DefiLlama) against daily token emissions. Emissions larger than fees means holders are subsidising usage.
5. **What is the activity?** Stablecoin payments, trading, airdrop farming and wash activity look identical in a transaction count.
6. **How do assets get there?** Native issuance (USDC minted on that chain) or a bridge. If a bridge, whose (see `scaling-interop.md`).
7. **Is there a second client?** One implementation means one bug halts everything.
8. **Who is selling it?** Team and investor allocations, unlock schedule, and whether the person describing the chain holds the token.
