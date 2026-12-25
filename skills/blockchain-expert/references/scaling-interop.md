# Scaling and interoperability: rollups, data availability, bridges

Evidence grade: mechanisms are from the protocols' documentation and L2BEAT's framework, as the author knew them to mid-2026. Rankings, stages and which rollups still exist are in `current-state.md`.

## Contents
1. Why layers exist
2. The family tree
3. How a rollup works
4. Optimistic versus ZK
5. What you are trusting: stages and the exit question
6. Rollup stacks and who uses them
7. Data availability
8. Rollup economics, and rollups that close
9. Bridges: the four trust models
10. Messaging protocols and token standards
11. Intents and "chain abstraction"
12. Bridge failures and what each one taught
13. Checklist before moving value across chains

---

## 1. Why layers exist

A chain where every node re-executes every transaction can only go as fast as the weakest node you still want to count. Raising the hardware bar (Solana's choice) buys speed at the cost of who can verify. Layering (Ethereum's choice) keeps the base layer cheap to verify and moves execution somewhere else that proves or posts its work back.

## 2. The family tree

| Design | Where execution happens | Where the data lives | What secures your funds |
|---|---|---|---|
| **Payment / state channel** (Lightning) | Between two parties, off chain | With the parties | The base chain, if you stay online to dispute |
| **Sidechain** (Polygon PoS, Gnosis, Liquid, Ronin) | Separate chain | On the sidechain | The sidechain's own validators and its bridge |
| **Plasma** (historical) | Separate chain | With the operator | Exit games on L1; data-withholding made it impractical |
| **Optimistic rollup** | L2 sequencer | Posted to L1 | L1, provided one honest party is able and allowed to submit a fraud proof. Before Stage 2 the challengers can be an approved set, so check who may submit one (stages, below) |
| **ZK (validity) rollup** | L2 sequencer | Posted to L1 | L1 verifies a validity proof for every batch |
| **Validium / optimium** | L2 sequencer | Off chain (a committee or another network) | Proof system plus whoever holds the data |
| **App-chain / sovereign L1** | Its own chain | Its own chain or a data layer | Its own validators |

The word "L2" is used for all of these in marketing. The useful question is the last column.

## 3. How a rollup works

1. Users send transactions to a **sequencer** (today almost always one server run by the rollup's company). It orders them and returns a fast "soft" confirmation.
2. The sequencer batches the transactions, compresses them, and posts the data to Ethereum, today almost always as **blobs** (EIP-4844); ordinary transaction calldata also counts as publishing on L1 and was the only way before March 2024. Nodes must keep a blob for about 18 days, long enough to challenge or rebuild; that is a minimum, and archives may hold it longer.
3. A **state root** (commitment to the resulting balances) is posted to an L1 contract.
4. A **proof system** lets L1 reject a wrong state root: either a challenge game (optimistic) or a validity proof (ZK).
5. The **canonical bridge** contract on L1 holds the deposited assets and releases withdrawals against proven state roots.

Because the data is on L1, anyone can rebuild the rollup's state and, in a mature rollup, force a withdrawal even if the sequencer disappears or censors them (**forced inclusion** / an **escape hatch**).

Three confirmation levels on a rollup: soft (sequencer said so, sub-second to seconds), data posted to L1 (minutes), finalised on L1 and proven (about 15 minutes for data finality; 7 days for an optimistic withdrawal, minutes to hours for ZK).

## 4. Optimistic versus ZK

| | Optimistic | ZK (validity) |
|---|---|---|
| Assumption | State roots are right unless challenged | Nothing is accepted without a proof |
| Withdrawal to L1 | About 7 days through the canonical bridge (third-party bridges front the money for a fee) | Minutes to hours |
| Cost centre | Posting data | Generating proofs (falling fast) |
| EVM compatibility | Near-identical (same bytecode) | Ranges from identical (Scroll, Linea, zkVM-based) to a different VM (Starknet's Cairo, zkSync's earlier custom VM) |
| Examples | Base, Arbitrum One, OP Mainnet, Unichain, Ink | zkSync Era, Starknet, Linea, Scroll, Mantle (since 2026), Lighter |

The line is blurring. General-purpose **zkVMs** (Succinct's SP1, RISC Zero) can prove ordinary compiled code, so optimistic stacks can add validity proofs (OP Succinct, Kailua) and shorten withdrawals. In 2025 several teams proved full Ethereum blocks in under the 12-second slot time on GPU clusters ("real-time proving"), which is the technical basis for the plan to ZK-prove Ethereum L1 itself.

## 5. What you are trusting: stages and the exit question

L2BEAT (renamed ETHBEAT in late 2026, per `current-state.md`) grades rollups by how much the operator must be trusted:

- **Stage 0**: "training wheels". A proof system may exist, but the operator or a multisig can override it or upgrade the contracts instantly. Your funds depend on that group.
- **Stage 1**: a working proof system, which may still be limited to an approved set of challengers, and a security council that can override it only with a supermajority that includes outside members. The test is whether compromise of the council minority or the operator can take funds, and whether users get an exit window before unwanted upgrades. **Permissionless proving is a Stage 2 requirement, not Stage 1.**
- **Stage 2**: the code is in charge. Upgrades need a long delay (30 days or more) so users can leave first; the council can act only on provable bugs.

A stage is a summary, not a safety verdict. For any rollup, write down who can actually propose state, challenge it, upgrade the contracts and pause the bridge, and how long users have to exit. As of the December 2026 snapshot no top-six rollup is Stage 2. So for almost every L2 the practical statement is: **secured by Ethereum against outsiders, and by a named council against insiders.**

Questions that cut through any L2 pitch:
1. Who can upgrade the bridge contract, and how fast?
2. Is the proof system live and permissionless (Arbitrum's BoLD and OP Stack fault proofs are; many are not)?
3. Can I force a transaction through L1 if the sequencer ignores me?
4. Where is the data? If not on Ethereum, it is a validium and the data committee can freeze everyone.
5. What happens if the company shuts down (see section 8)?

## 6. Rollup stacks and who uses them

| Stack | Maker | Notable chains | Notes |
|---|---|---|---|
| **OP Stack** | OP Labs / Optimism | OP Mainnet, Base (leaving the software in 2026), Unichain, Ink, World Chain, Soneium, Zora | "Superchain": shared standards, revenue share to Optimism. |
| **Arbitrum Nitro / Orbit** | Offchain Labs | Arbitrum One, Arbitrum Nova, Robinhood Chain, many app chains | BoLD permissionless validation (2025); Stylus runs Rust/C++ contracts beside the EVM. |
| **ZK Stack** | Matter Labs | zkSync Era, Abstract, Sophon, Lens | "Elastic Network" of chains sharing a bridge. |
| **Polygon CDK / Agglayer** | Polygon Labs | Katana, X Layer, various | Polygon's own zkEVM closed in 2026; Agglayer is its cross-chain settlement layer. Polygon PoS itself is a sidechain. |
| **Starknet** | StarkWare | Starknet, app chains | Cairo VM, STARK proofs (no trusted setup, quantum-resistant hashes). |
| Rollup-as-a-service | Conduit, Caldera, Gelato, AltLayer | Hundreds of small chains | Launching a rollup is a config form and a monthly bill. |

Other designs: **based rollups** (Taiko) let Ethereum's own proposers sequence, giving up sequencer revenue for neutrality; **L3s** are rollups that settle to an L2; **native rollups** are a proposal for Ethereum to verify EVM rollups with a built-in precompile.

Non-Ethereum scaling uses the same ideas: Bitcoin "rollups" using BitVM (see `bitcoin.md`), Solana's "network extensions", Cosmos app-chains with Celestia for data.

## 7. Data availability

A proof says the new state is valid. **Data availability (DA)** is the separate guarantee that the transaction data was published, so anyone can reconstruct balances and exit. Withhold the data and funds are frozen even though nothing invalid happened.

| DA layer | How | Trust |
|---|---|---|
| **Ethereum blobs** | EIP-4844; since Fusaka nodes sample rather than download everything (PeerDAS) | Ethereum's validators. Publishing to Ethereum itself (blobs, or calldata) is what makes a chain a "rollup" in the strict sense. |
| **Celestia** | A chain that only orders and publishes data; light nodes verify by random sampling | Celestia's validators and sampling assumptions. Much cheaper per byte. |
| **EigenDA** | Operators restaked through EigenLayer attest to holding the data | A restaked operator quorum. |
| **Avail, NEAR DA** | Similar dedicated networks | Their own validator sets. |
| **Data availability committee (DAC)** | A handful of named parties sign that they have the data | That committee. |

**Data availability sampling**: data is erasure-coded so that any half of the pieces can rebuild the whole; a light client randomly checks a few pieces and becomes statistically sure the whole block is available without downloading it.

## 8. Rollup economics, and rollups that close

A rollup's profit is roughly: fees collected from users, minus what it pays Ethereum for blob space and proof verification. After blobs made data nearly free, the margin went almost entirely to the sequencer operator. Base has been the most profitable by a wide margin. This is the root of the "do L2s pay Ethereum enough" argument.

It also means a rollup with few users is a cost centre. In 2026 a string of them shut down (Polygon zkEVM, Blast, Eclipse scheduled, several smaller ones; list in `current-state.md`). What a shutdown looks like in practice: an announcement, a withdrawal window through the normal bridge, then only the raw L1 contracts. Lessons:

- Funds on a well-built rollup are recoverable after closure because the bridge is an L1 contract. Tokens native to that rollup (its own DeFi tokens, NFTs) usually become worthless.
- Anything you leave on a small chain is a bet on that company's runway.
- Stage 0 rollups with instant upgrade keys offer no guarantee the exit path stays open.

## 9. Bridges: the four trust models

A bridge cannot move a coin. It locks or burns it on one chain and mints or releases a claim on another. Whoever verifies "the lock happened" holds the keys to everything locked.

| Model | Who verifies the source chain | Examples | Failure mode |
|---|---|---|---|
| **Trusted signers (multisig, MPC, validator set)** | A fixed group signs off | Most early bridges; Wormhole's 19 guardians; Ronin; wrapped BTC custodians | Steal or collude enough keys and take everything. The biggest losses in crypto history. |
| **Optimistic** | Anyone can post a claim; watchers have a window to dispute | Across (via UMA), early Nomad | A bug in verification, or nobody watching. |
| **Light client** | The destination chain runs a light client of the source and checks its consensus proofs | IBC (Cosmos); rollup canonical bridges are a stronger cousin | Only as weak as the source chain's own consensus. Expensive on chains not built for it. |
| **ZK light client** | A succinct proof that the source chain's consensus signed a block | Succinct, Polymer, zkBridge-style systems | Proof-system bugs; newer. |

Asset types this produces:
- **Canonical / native**: the issuer mints directly on each chain (USDC via Circle's CCTP: burn on chain A, Circle attests, mint on chain B; no wrapped token, trust in Circle only, which you already had).
- **Wrapped**: a claim on locked collateral (WBTC, bridged USDC.e, Wormhole-wrapped assets). Worth exactly as much as the bridge is solvent.
- **Liquidity-network transfers**: nobody mints anything; a market maker pays you on the destination and is reimbursed later (see section 11).

## 10. Messaging protocols and token standards

General message-passing lets contracts on different chains call each other; token bridging is one use.

- **LayerZero**: each application chooses its own set of verifier networks (DVNs). Flexible, and the security is whatever the app configured: a 1-of-1 verifier is a single point of failure. OFT is its multi-chain token standard. Largest by value secured in the December 2026 snapshot.
- **Wormhole**: 19 guardians (13 must sign). NTT is its native-token-transfer framework. Hacked for $325M in February 2022 (signature-verification bug on Solana), made whole by its backer.
- **Chainlink CCIP**: oracle networks plus a separate risk-management network; CCT token standard. Favoured by banks and tokenized-fund issuers.
- **Axelar** (its own PoS chain as the hub), **Hyperlane** (permissionless deployment, app-chosen security modules), **IBC** (light clients, Cosmos and increasingly beyond).
- **Circle CCTP**: USDC only; V2 added fast transfers and hooks.

## 11. Intents and "chain abstraction"

The user signs what they want ("I give 1,000 USDC on Base, I want at least 999 USDC on Arbitrum within a minute"), and competing **solvers** (also called relayers or fillers) pay it out from their own inventory on the destination, then collect reimbursement through a slower, safer settlement path. The user takes no bridge-duration risk and gets seconds-fast transfers; the solver prices the risk.

Examples: Across, Relay, deBridge, UniswapX, CoW Swap, NEAR Intents. ERC-7683 is the shared format. Aggregators (LI.FI/Jumper, Bungee) route across many bridges and DEXs.

"Chain abstraction" is the product goal built on this: one balance, any chain, the wallet hides the routing. It works well for common assets on major chains. Underneath, the trust questions from section 9 still apply to the settlement layer.

## 12. Bridge failures and what each one taught

| Date | Bridge | Loss | Cause | Lesson |
|---|---|---|---|---|
| Aug 2021 | Poly Network | $611M (returned) | Contract let an attacker replace the keeper key | Privileged functions reachable by cross-chain messages. |
| Feb 2022 | Wormhole | $325M | Signature verification bypass on Solana | One missing check in the verifier. |
| Mar 2022 | Ronin (Axie) | $625M | 5 of 9 validator keys taken by spear-phishing (Lazarus) | Small multisigs held by one organisation are one target. |
| Jun 2022 | Harmony Horizon | $100M | 2-of-5 multisig compromised | Same. |
| Aug 2022 | Nomad | $190M | An upgrade made every message valid; hundreds of copy-paste looters | Upgrades need the same audit as launches. |
| Oct 2022 | BNB Bridge | $570M minted, about $100M escaped | Proof-verification bug; validators halted the chain | A chain that can halt can limit damage, and that is a centralisation fact. |
| Jul 2023 | Multichain | $126M+ | The CEO held all MPC keys and was detained | "MPC" says nothing about who holds the shares. |
| Apr 2026 | KelpDAO rsETH | about $292M (reported) | Poisoned RPC nodes fed a 1-of-1 verifier | Configurable security gets configured down. |

Bridges and cross-chain infrastructure are consistently the largest single category of protocol losses.

## 13. Checklist before moving value across chains

1. Prefer the issuer's own route (CCTP for USDC, an exchange withdrawal directly to the target chain) over a third-party wrapped asset.
2. For a rollup, the canonical bridge is the safest and slowest; an intents bridge is fast and exposes you only for seconds.
3. Check which token you will receive. "USDC" and "USDC.e" are different assets with different backing.
4. Confirm the destination address type exists on the target chain and that you control it there (a smart-contract wallet address may not exist on another chain).
5. Exchange deposits: match the network exactly and include the memo or tag when the chain uses one.
6. Send a small test first when the amount matters. Fees on L2s make this nearly free.
7. Do not leave idle balances in wrapped form on small chains.

This is operating knowledge, not a recommendation to move anything. An agent using this file never connects a wallet, signs or sends.
