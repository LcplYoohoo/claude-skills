# Ethereum and the EVM

Evidence grade: protocol facts from ethereum.org, the EIPs and client documentation unless marked. Lines marked **(check)** are time-sensitive: confirm in `current-state.md` or live.

## Contents
1. What it is
2. Accounts, transactions, gas
3. The EVM and smart contracts
4. Proof of stake: validators, slots, finality
5. Staking in practice
6. MEV and how blocks are really built
7. Upgrade history and roadmap
8. Token and contract standards (the ERCs worth knowing)
9. Account abstraction: 4337 and 7702
10. ETH the asset: issuance, burn, ETFs
11. Reading contracts and chain data
12. Developer stack
13. The other EVM chains

---

## 1. What it is

Launched 30 July 2015 (Vitalik Buterin's 2013 white paper; Gavin Wood's Yellow Paper specified the EVM). A general-purpose programmable chain: accounts hold ETH and code; transactions call code; every node executes the same code and reaches the same state. It is the settlement layer for most stablecoins, DeFi, tokenized assets and rollups. Since 2020 its strategy is "rollup-centric": keep L1 decentralised and expensive-ish, scale through layer 2s that post their data to it.

Units: 1 ETH = 10^9 gwei = 10^18 wei. Gas prices are quoted in gwei.

## 2. Accounts, transactions, gas

- **EOA (externally owned account)**: controlled by a private key. Has a balance and nonce.
- **Contract account**: has code and storage, no key. Runs only when called.
- A transaction: `from` (recovered from the signature), `to`, `value`, `data` (the function call), `nonce`, gas limit, max fee, max priority fee, chain ID.
- **Gas**: every EVM operation has a price in gas. You set a gas limit (max units) and a max fee per unit. Out of gas = the transaction reverts and you still pay for what ran.
- **EIP-1559**: base fee (burned, protocol-set) + priority tip (to the proposer).
- **Blobs (EIP-4844)**: ~128 KB data packets that rollups attach to blocks, priced in their own fee market, deleted by nodes after ~18 days. Target/max per block was 3/6 at launch, 6/9 after Pectra, then 10/15 and 14/21 through two "blob-parameter-only" forks after Fusaka (14/21 at the Dec 2026 snapshot; `current-state.md`).
- **Chain ID**: prevents a transaction signed for one EVM chain being replayed on another. Ethereum mainnet = 1, Base = 8453, Arbitrum One = 42161, OP Mainnet = 10, Polygon PoS = 137, BNB Chain = 56.
- **Call vs transaction**: reading (`eth_call`) is free and changes nothing; writing costs gas.
- **Events/logs**: cheap append-only records contracts emit. Not readable by other contracts; they are how off-chain software (explorers, indexers) follows what happened. Every ERC-20 transfer is a `Transfer` log.

## 3. The EVM and smart contracts

The **EVM** is a 256-bit stack machine. Contracts are written mostly in **Solidity** (also Vyper), compiled to bytecode, deployed by a transaction, and live at an address forever (the `SELFDESTRUCT` opcode was neutered in Dencun).

Things that surprise newcomers:
- **Code is immutable; "upgradeable" contracts are a proxy pattern.** A proxy holds the state and `delegatecall`s to a logic contract whose address an admin can change. So "audited" means nothing if the admin key can swap the code tomorrow. Always ask: is there a proxy, who holds the admin, is there a timelock.
- **Function selector**: the first 4 bytes of the call data = first 4 bytes of the Keccak hash of the function signature. `0xa9059cbb` = `transfer(address,uint256)`; `0x095ea7b3` = `approve(address,uint256)`.
- **ABI**: the JSON description of a contract's functions that lets software encode calls. Without a verified source/ABI on an explorer you are looking at raw bytecode.
- **Approvals**: an ERC-20 holder authorises a contract to move their tokens (`approve`). Unlimited approvals to a contract that is later exploited, or to a phishing contract, are the single most common way users lose tokens. `Permit` (EIP-2612) and `Permit2` do the same by off-chain signature, which is why "just sign this message" can drain a wallet.
- **Reentrancy**: a contract calls out to another before updating its own state, and the callee calls back in. The 2016 DAO hack. Still happens.
- **`tx.origin`, integer rounding, unchecked external calls, oracle manipulation, access-control mistakes**: the rest of the classic bug list. Full list in `wallets-keys-security.md`.
- **Precompiles**: built-in contracts at fixed addresses for expensive crypto (ecrecover, SHA-256, BN254 and BLS12-381 pairings, the KZG point evaluation used by blobs, and P-256 since Fusaka).
- **CREATE2**: deploy to an address computable in advance. Enables counterfactual wallets (an address you can receive at before the contract exists) and the same address across chains.

## 4. Proof of stake

Since the Merge (15 September 2022). Two layers of software: the **execution layer** (transactions, EVM) and the **consensus layer** (the Beacon Chain; validators, attestations, finality).

- **Validator**: 32 ETH minimum. The cap depends on the validator's withdrawal-credential type: type 1 (`0x01`) validators stay capped at 32 ETH effective balance and anything above is swept out; type 2 (`0x02`, compounding, since Pectra's EIP-7251) can go up to 2,048 ETH, so big operators consolidate.
- **Slot** = 12 s; **epoch** = 32 slots = 6.4 min. One proposer per slot, chosen pseudo-randomly (RANDAO) by stake; committees of validators attest.
- **Finality**: Casper FFG finalises an epoch when 2/3 of stake attests to it across two consecutive epochs, about 12.8 minutes in normal operation.
- **Rewards**: attestation and proposal rewards on the consensus layer, plus priority tips and MEV on the execution layer. Total yield has run around 3% a year, falling as more ETH stakes **(check)**.
- **Penalties**: being offline costs roughly what you would have earned. **Slashing** (double proposal, contradictory attestations) starts small for a lone mistake and scales toward the whole stake if many validators are slashed in the same window (correlation penalty). The **inactivity leak** drains offline validators if the chain cannot finalise, until the online ones are 2/3 again.
- **Queues**: entering and exiting are rate-limited (churn limit), so waits can run from minutes to weeks. Pectra moved deposit processing on chain (EIP-6110) and let the withdrawal address trigger an exit (EIP-7002).
- About 36% of ETH supply was staked at the Dec 2026 snapshot, across roughly 600k to 680k validators (the count fell from about a million as EIP-7251 let operators consolidate). Figures: `current-state.md`.

## 5. Staking in practice

| Route | Keys held by | Minimum | Notes |
|---|---|---|---|
| Solo (home) validator | You | 32 ETH | Full control and full yield; needs uptime. |
| Staking-as-a-service | You hold withdrawal key; operator runs validator | 32 ETH | Fee to operator. |
| Liquid staking token | Protocol | Any | Lido stETH/wstETH (largest, about a quarter of staked ETH and falling **(check)**), Rocket Pool rETH, Coinbase cbETH. The token trades and is used as DeFi collateral; it can depeg in stress (stETH traded ~6% under in June 2022). |
| Exchange staking | Exchange | Any | Custodial. |
| Restaking | EigenLayer (now EigenCloud) and liquid restaking tokens (ether.fi eETH, Renzo, Kelp) | Any | Re-pledges staked ETH to secure other services for extra yield and extra slashing risk. See `defi.md`. |

**Distributed validator technology (DVT)**: Obol, SSV: one validator key split across several machines so no single one can sign or fail alone.

Tax treatment of staking rewards (income when received, per IRS Rev. Rul. 2023-14) is a question for a tax professional.

## 6. MEV and how blocks are really built

Most validators do not build their own blocks. They run **MEV-Boost**, which asks **relays** for the highest-paying block from specialised **builders**; **searchers** send builders bundles (arbitrage, liquidations, sandwiches). This is "proposer-builder separation" done out of protocol.

- Two or three builders make the large majority of blocks **(check)**. That concentration is the main censorship worry: after the 2022 Tornado Cash sanctions, a majority of relayed blocks excluded sanctioned addresses for a period.
- **Countermeasures**: inclusion lists (FOCIL, EIP-7805; proposed, and declined for the Hegotá fork in Dec 2026), enshrined PBS (EIP-7732; in Glamsterdam, on testnets at the Dec 2026 snapshot), encrypted mempools (research), order-flow auctions that pay users back (MEV-Share, MEV-Blocker, CoW Swap's batch auctions, UniswapX).
- **For a user**: send swaps through a private RPC or an intent-based aggregator, set tight slippage, and you avoid most sandwiches.
- On Solana the equivalent is Jito (bundles and a tip market); on rollups a single sequencer orders transactions, so MEV is whatever the sequencer's policy allows.

## 7. Upgrade history and roadmap

| Date | Name | What changed |
|---|---|---|
| Jul 2015 | Frontier | Launch. |
| Jul 2016 | DAO fork | State rewritten to return ~3.6M ETH; Ethereum Classic keeps the old chain. |
| Aug 2021 | London | EIP-1559 fee burn. |
| Sep 2022 | The Merge (Paris) | PoW → PoS. Issuance fell ~90%. |
| Apr 2023 | Shanghai/Capella | Staking withdrawals enabled. |
| Mar 2024 | Dencun | EIP-4844 blobs: rollup fees fell 10x to 100x. |
| 7 May 2025 | Pectra | EIP-7702 (EOAs can run contract code), EIP-7251 (2,048 ETH validators), EIP-7691 (blob target 6 / max 9), EIP-6110, EIP-7002, BLS precompiles. |
| 3 Dec 2025 | Fusaka | PeerDAS (EIP-7594: nodes sample blob data instead of downloading all of it, the step that lets blob capacity keep rising), default gas limit raised to 60M, P-256 precompile (EIP-7951), blob-parameter-only fork mechanism, per-transaction gas cap. |
| Dec 2025, Jan 2026 | BPO1, BPO2 | Blob-parameter-only forks: blob target/max raised to 10/15, then 14/21. |
| tentative 26 Jan 2027 | Glamsterdam | Not on mainnet at the Dec 2026 snapshot (live on Sepolia and Hoodi). Headliners: enshrined PBS (EIP-7732) and block-level access lists (EIP-7928, enables parallel execution). |
| 2027, unconfirmed | Hegotá | Headliner EIP-8141 (frame transactions, the next account-abstraction step) plus post-quantum key registration. FOCIL was declined for this fork. |
| later | Izar and beyond | Post-quantum signatures, state expiry/statelessness, faster slots, single-slot finality. Planned, not scheduled. Status of all three rows: `current-state.md` section 1. |

Roadmap vocabulary (Vitalik's names): the Merge (PoS, finality), the Surge (rollup scaling, data availability), the Scourge (MEV and staking centralisation), the Verge (cheap verification: stateless clients, ZK-proving the L1), the Purge (history and state expiry), the Splurge (everything else, including account abstraction). In 2025 the Ethereum Foundation reorganised around three priorities: scale L1, scale blobs, improve UX/interop, and set out a "lean Ethereum" direction (ZK-proved execution, post-quantum signatures). Treat anything beyond the next named fork as intent.

## 8. Standards worth knowing

| Standard | What it is |
|---|---|
| **ERC-20** | Fungible token: `balanceOf`, `transfer`, `approve`, `transferFrom`, `Transfer`/`Approval` events. Watch `decimals` (USDC and USDT have 6, most others 18; WBTC 8). USDT on Ethereum does not return a boolean, which breaks naive code. |
| **ERC-721** | Non-fungible token: each `tokenId` unique, `tokenURI` points to metadata. |
| **ERC-1155** | Many token types (fungible and not) in one contract; batch transfers. |
| **ERC-4626** | Standard vault: deposit an asset, get shares. Almost every yield product now uses it. |
| **EIP-2612 / Permit2** | Approve by signature instead of a transaction. |
| **EIP-712** | Human-readable typed data signing. If a wallet shows a blob of hex instead, the dapp is not using it or is hiding something. |
| **EIP-191 / ERC-1271** | Personal-message signing; and how a smart-contract wallet "signs" (the contract answers whether a signature is valid). |
| **ERC-4337** | Account abstraction without a protocol change (see next section). |
| **EIP-7702** | Lets an EOA delegate to contract code (see next section). |
| **ERC-6551** | Token-bound accounts: an NFT that owns a wallet. |
| **ERC-3643 / ERC-1400** | Permissioned (KYC-gated) security tokens. |
| **ERC-7683** | Cross-chain intents format. |
| **ERC-8004** | Agent identity/reputation registries ("trustless agents"); newer **(check adoption)**. |
| **ENS** | `.eth` names mapping to addresses and records. |
| **EIP-55** | Mixed-case checksum in addresses. |
| **Sign-In with Ethereum (EIP-4361)** | Log in to a website by signing a message. |

## 9. Account abstraction

Problem: an EOA is one key, no recovery, must hold ETH for gas, one action per transaction.

- **ERC-4337 (live since March 2023)**: a smart-contract wallet signs a `UserOperation`; **bundlers** package them; a singleton **EntryPoint** contract executes; a **paymaster** can pay the gas (sponsored transactions, or gas paid in USDC). Enables passkey login, social recovery, spending limits, session keys, batched actions. Used heavily on Base and other L2s (Coinbase Smart Wallet, Safe, Biconomy, ZeroDev, Pimlico, Alchemy).
- **EIP-7702 (Pectra, May 2025)**: an ordinary EOA signs an authorisation that makes its address behave as a chosen contract, keeping the same address. Brought batching and sponsorship to existing wallets (MetaMask, and others). **New phishing surface**: a malicious delegation gives a contract full control of the account; drainers adopted it within weeks. A wallet should only ever delegate to a small allow-list of audited implementations. The delegation persists until the account signs a replacement or a clearing authorisation, is set even when the transaction's call reverts, and with chain ID 0 applies on every chain; revoking token approvals does not touch it (`wallets-keys-security.md` section 5).
- **Smart accounts in practice**: Safe (multisig, the standard for treasuries and DAOs, tens of billions secured), passkey wallets, embedded wallets (Privy, bought by Stripe in 2025; Dynamic; Turnkey; Coinbase's embedded wallets) that hide keys behind an email login using MPC or secure enclaves.

## 10. ETH the asset

- No fixed cap. Issuance to validators minus base-fee burn. Net supply was slightly deflationary from the Merge to early 2024; since Dencun moved activity to cheap blobs the burn fell and supply has been growing slowly, around 120 to 121 million ETH **(check)**.
- **Spot ETH ETFs** began trading in the US on 23 July 2024. Staking inside ETFs was cleared during 2025 **(check which funds stake)**.
- ETH treasury companies appeared in 2025 (BitMine Immersion and SharpLink the largest) **(check holdings)**.
- The standing criticism: rollups pay L1 very little since blobs, so "value accrual" to ETH is debated. Both the bull case (settlement asset and collateral for the largest on-chain economy) and the bear case (L2s keep the fees) are opinions.

## 11. Reading contracts and chain data

- **Etherscan** (and Basescan, Arbiscan, etc., now unified under Etherscan's v2 multichain API; one key, a chain ID parameter): verified source, Read/Write Contract tabs, token holders, internal transactions, event logs. Blockscout is the open-source equivalent.
- **Transaction anatomy on an explorer**: status, block, from/to, value, the decoded input (which function, which arguments), logs (what actually happened: transfers, swaps), gas used and price. **Read the logs, not the headline:** a transaction "to" a router tells you nothing; the Transfer events tell you who got what.
- **Simulation**: Tenderly, or the wallet's own preview, runs a transaction against current state and shows balance changes before you sign.
- **Decompilers and selector databases** (4byte.directory, openchain.xyz, Dedaub, Heimdall) for unverified contracts. The `reverse-engineer` skill in this repo ships `re-evm.js`, which extracts selectors and metadata from bytecode.
- **Revoking approvals**: revoke.cash, Etherscan's token-approval checker.
- More sources and free API tiers: `data-and-dev.md`.

## 12. Developer stack

- **Foundry** (forge, cast, anvil; Rust-based, tests written in Solidity) is the default in 2025/26; **Hardhat** (JavaScript) remains common. Remix for the browser.
- Libraries: **viem** and **ethers.js** (JavaScript/TypeScript), **wagmi** (React hooks), **web3.py**, **alloy** (Rust). **OpenZeppelin Contracts** for audited ERC implementations and access control; **Solady** for gas-optimised ones.
- Local chain: `anvil`, which can fork mainnet state at a block for realistic testing.
- Testnets: **Sepolia** (apps) and **Hoodi** (validators/infrastructure; replaced Holesky in 2025). Test ETH from faucets.
- Security tooling: Slither (static analysis), Echidna/Medusa and Foundry invariant tests (fuzzing), formal tools (Certora, Halmos). Audit firms and contests: OpenZeppelin, Trail of Bits, Spearbit/Cantina, Code4rena, Sherlock.
- Deploy cost: a simple token on an L2 is cents; on L1 it is tens of dollars and up depending on gas.

## 13. The other EVM chains

Same VM, same tools, same address format; different security and operators. Do not assume Ethereum's guarantees carry over.

- **Rollups on Ethereum** (Base, Arbitrum, OP Mainnet, zkSync, Linea, Scroll, Starknet (not EVM; Cairo), Unichain, Ink, World Chain, MegaETH…): `scaling-interop.md`.
- **EVM L1s**: BNB Chain, Avalanche C-Chain, Polygon PoS (a sidechain, with its own validators), Tron (EVM-like TVM), Sonic (ex-Fantom), Berachain, Monad (parallel EVM, mainnet Nov 2025), HyperEVM (Hyperliquid), Sei, Kaia, Cronos, Gnosis, and stablecoin-focused chains (Plasma, Stable, Tempo, Arc). Detail in `chains-compared.md`.
- The same address works on all of them because the key is the same. **Funds sent to the right address on the wrong chain are usually recoverable by the key holder; funds sent to a contract address or an exchange deposit address on the wrong chain often are not.**
