# Reading chain data and building: sources, APIs, tools

Evidence grade: endpoint names and tool names are as the author knew them to mid-2026. **Free-tier limits and pricing change often and are not verified here**: open the provider's pricing page before designing around a limit. Endpoints marked *(used 2026-12-24)* returned data to the research lanes that day.

Rules that apply to any work in this area: read-only by default; a new API key is stored the way you store any secret and is never printed or pasted into a chat; a third-party package, SDK, MCP server or skill is audited before it is installed (the `skill-security-audit` skill in this repo); nothing here signs, sends or connects a wallet.

## Contents
1. Check what you already have
2. Explorers
3. Free and cheap data APIs
4. Raw node access (RPC)
5. Recipes for common questions
6. Indexing and analytics
7. Developer stacks by chain
8. Wallet connection and signing in apps
9. Payments plumbing
10. Storage
11. Testing and security tooling
12. Pitfalls

---

## 1. Check what you already have

Before adding a provider or a package, list what is already set up: API keys you hold (a price API, a Solana data API, a macro data source), connectors already attached to the agent, and plain HTTP (`fetch` in Node, `urllib` in Python) against the keyless public endpoints in sections 2 to 4. Most read-only questions need nothing new. For EVM bytecode, the `reverse-engineer` skill in this repo ships `re-evm.js` (selectors, metadata).

## 2. Explorers

| Chain | Explorer | Notes |
|---|---|---|
| Bitcoin | mempool.space, blockstream.info, blockchair.com | mempool.space also shows fee market and Lightning |
| Ethereum and most EVM chains | etherscan.io and its family (basescan.org, arbiscan.io, …); blockscout.com (open source) | Verified source, read/write contract tabs, logs, token holders, approvals |
| Solana | solscan.io, explorer.solana.com, solana.fm | Token authorities, account ownership |
| Tron | tronscan.org | |
| Cosmos chains | mintscan.io | |
| Sui / Aptos | suiscan.xyz, suivision.xyz / aptoscan.com, explorer.aptoslabs.com | |
| XRP Ledger | xrpscan.com, livenet.xrpl.org | |
| Hyperliquid | app.hyperliquid.xyz/explorer, hypurrscan.io | |
| Multi-chain views | debank.com, zerion.io (portfolio by address); arkhamintel.com (entity labels) | Read-only by pasting an address; no wallet connection needed |
| Rollup risk | ethbeat.org (formerly l2beat.com) | |
| Transactions decoded | tenderly.co, phalcon.blocksec.com, openchain.xyz | Step-through traces of what a transaction did |

## 3. Free and cheap data APIs

| Source | What | Access |
|---|---|---|
| **DefiLlama** | TVL by protocol and chain, stablecoin supply, yields, fees, DEX volume, hacks, token unlocks, historical token prices | Free, no key: `api.llama.fi`, `stablecoins.llama.fi`, `yields.llama.fi`, `coins.llama.fi` *(used 2026-12-24)*. Some datasets (derivatives volume) moved behind a paid key. |
| **mempool.space** | Bitcoin blocks, transactions, address UTXOs, fee estimates, hashrate, Lightning stats | Free, no key: `mempool.space/api/…` *(used 2026-12-24)* |
| **Blockstream Esplora** | Same shape for Bitcoin and Liquid | Free, no key: `blockstream.info/api/…` |
| **Etherscan API v2** | Balances, transactions, token transfers, logs, contract ABI and source, gas oracle, across many EVM chains with one key and a `chainid` parameter | Free key with rate and chain limits; check which chains the free tier still covers |
| **Blockscout** | Similar REST and JSON-RPC per instance | Free, often no key |
| **CoinGecko** | Prices, market caps, history, categories; on-chain DEX data via GeckoTerminal | Demo key (have one); monthly call cap |
| **GeckoTerminal / DEX Screener** | Pools, liquidity, new pairs | Free public endpoints, rate-limited |
| **Helius** (Solana) | Enhanced transactions, token and NFT APIs, webhooks | Free tier (have a key) |
| **The Graph** | GraphQL over indexed contract events (subgraphs) | Free query allowance on the network, then pay per query |
| **Dune** | SQL over decoded chain data; public dashboards; API to pull query results | Free tier with credits |
| **rwa.xyz** | Tokenized asset totals | Web app; API is paid |
| **Token unlocks** | Tokenomist; DefiLlama unlocks | Web; partial free API |
| **Glassnode, CryptoQuant, Nansen, Arkham, Kaiko, Coin Metrics, Allium, Artemis, Token Terminal** | On-chain metrics, labels, institutional data | Mostly paid; limited free dashboards |
| **Chain-specific public APIs** | XRPL (`s1.ripple.com` JSON-RPC), Hyperliquid (`api.hyperliquid.xyz/info`), Cosmos LCD endpoints, Tron (`api.trongrid.io`) | Free with limits |
| **Government and filings** | govinfo.gov, sec.gov EDGAR full-text search, cftc.gov, irs.gov | Free; some sites block automated reads, do not work around a block |

## 4. Raw node access (RPC)

Every chain exposes a JSON-RPC (or similar) interface. You either run a node or use a provider.

- **Providers with free tiers**: Alchemy, Infura, QuickNode, Ankr, dRPC, Chainstack, PublicNode, LlamaNodes; Helius and Triton for Solana. Public endpoints per chain are listed at chainlist.org. A provider sees your IP and every address you query; a provider can also lie or lag, which matters when a decision depends on one answer (the KelpDAO 2026 exploit began with poisoned RPC nodes).
- **Node types**: a *full* node holds current state; an *archive* node holds every historical state and is needed for "balance at block N" by direct query; a *light* client verifies headers only.

Core EVM methods:

| Method | Returns |
|---|---|
| `eth_blockNumber`, `eth_getBlockByNumber` | Chain head; a block. Tags: `latest`, `safe`, `finalized` |
| `eth_getBalance(address, block)` | Native balance |
| `eth_call({to, data}, block)` | Result of a read-only contract call (for example `balanceOf`) |
| `eth_getLogs({address, topics, fromBlock, toBlock})` | Events. Providers cap the block range; page through it |
| `eth_getTransactionByHash`, `eth_getTransactionReceipt` | The transaction; its status, gas used and logs |
| `eth_getCode`, `eth_getStorageAt` | Contract bytecode; a raw storage slot (how to read a proxy's implementation address) |
| `eth_feeHistory`, `eth_gasPrice`, `eth_blobBaseFee` | Fee data |
| `debug_traceTransaction`, `trace_*` | Internal calls; needs a tracing-enabled provider |

Solana: `getBalance`, `getAccountInfo`, `getTokenAccountsByOwner`, `getSignaturesForAddress`, `getTransaction`, `getProgramAccounts` (heavy; often restricted). Commitment levels: `processed`, `confirmed`, `finalized`.

Bitcoin (Esplora style): `/address/{addr}`, `/address/{addr}/utxo`, `/address/{addr}/txs`, `/tx/{txid}`, `/block-height/{n}`, `/fee-estimates`.

## 5. Recipes for common questions

**"What did this address hold on a given date?"**
1. Find the last block at or before the timestamp (Etherscan `block/getblocknobytime`; DefiLlama `coins.llama.fi/block/{chain}/{timestamp}`; binary search on block timestamps; Bitcoin: block height by time from an explorer).
2. EVM native balance: `eth_getBalance` at that block (archive access). Tokens: `eth_call` of `balanceOf` at that block, for each token the address ever received (find them from `Transfer` logs with the address as recipient).
   Historical state at the block is the answer; pin the read to the block hash (EIP-1898) and record chain, block number, block hash and the UTC cutoff used. ERC-1155 balances are per token ID (`balanceOf(address,id)`), and discovering them means reading both `TransferSingle` and `TransferBatch` events.
3. Without archive access: replaying transfers in and out and summing is a fallback that is **wrong for some tokens**: rebasing tokens (stETH, aTokens) change balance with no transfer to the holder, and fee-on-transfer tokens deliver less than the logged amount. If state at the block cannot be read, say the figure is a transfer-sum estimate and list which tokens it cannot be trusted for. For Bitcoin, sum outputs received minus outputs spent up to that height (exact, because UTXOs do not rebase).
   **Solana**: an owner can hold the same mint in more than one token account; the associated token account is only the default. Enumerate with `getTokenAccountsByOwner` under **both** the SPL Token and Token-2022 programs and group by mint. That call returns current balances only; a past-date balance needs an indexer or a transaction replay, and complete past-date Solana token balances are the hard part.
   If asset discovery or state is incomplete on any chain, the report says "not covered" for it rather than showing a total.
4. Price at that time: DefiLlama `coins.llama.fi/prices/historical/{timestamp}/{chain}:{token}` or CoinGecko `/coins/{id}/history`. State the source and the time used; daily-close conventions differ (UTC midnight versus local).
5. Watch for rebasing tokens (balance changes with no transfer), staked and LP positions (the address holds a receipt, the value is elsewhere), and assets on other chains.

**"What happened in this transaction?"** Open the receipt and read the logs in order: each `Transfer` shows token, from, to, amount. Internal native-ETH movements need a trace. A decoded view (Tenderly, Phalcon) is fastest.

**"Is this contract what it says it is?"** Verified source on the explorer; proxy or not (EIP-1967 implementation slot `0x3608…2bbc`); admin and owner addresses and whether they are a multisig with a timelock; deployment date; deployer history. For unverified bytecode: selectors with `re-evm.js`, then 4byte lookups (which are inferences).

**"Who holds this token?"** Explorer holders tab; exclude exchange, bridge, burn and contract addresses before judging concentration; Bubblemaps for linked clusters.

**"How much does it cost right now?"** Ethereum: `eth_feeHistory` or the Etherscan gas oracle; blobs: `eth_blobBaseFee`. Bitcoin: mempool.space `/api/v1/fees/recommended`. Solana: recent prioritisation fees.

**"Has this payment settled?"** Wait for the chain's finality rule, not first inclusion: Bitcoin a number of confirmations suited to the amount; Ethereum the `finalized` tag; rollups according to how much sequencer trust is acceptable (`scaling-interop.md` section 3).

**"All activity for an address, for records"**: Etherscan `txlist`, `tokentx`, `tokennfttx`, `txlistinternal` per chain; Helius enhanced transactions on Solana; Esplora address transactions on Bitcoin; exchange CSV exports for anything custodial. This is the raw input every crypto tax tool starts from.

## 6. Indexing and analytics

Chains are optimised for writing, not querying. Anything beyond single lookups needs an index.

- **Hosted SQL**: Dune, Allium, Flipside, Google BigQuery public crypto datasets (Bitcoin, Ethereum and others; BigQuery's free monthly quota applies).
- **Subgraphs**: The Graph (write a mapping from events to entities, query with GraphQL), Goldsky, Alchemy Subgraphs.
- **Self-hosted indexers**: Ponder and Envio (TypeScript), Subsquid, rindexer; `cryo` and `ethereum-etl` for bulk extraction to Parquet or CSV. For a small tool, a script that pages `eth_getLogs` into SQLite is often enough.
- **Webhooks and streams**: Alchemy and QuickNode webhooks, Helius webhooks, websockets (`eth_subscribe`), for "tell me when this address moves".
- The simplest watcher is a local script on a schedule that emails you when its condition is met.

## 7. Developer stacks by chain

| Chain family | Contract language | Framework | Client library | Local chain / test net |
|---|---|---|---|---|
| EVM | Solidity, Vyper | Foundry (default), Hardhat | viem, ethers.js, web3.py, alloy (Rust) | `anvil` (can fork mainnet); Sepolia, Hoodi |
| Solana | Rust | Anchor; Pinocchio for low-level | `@solana/kit`, solana-py | `solana-test-validator`; devnet |
| Sui / Aptos | Move | Sui CLI / Aptos CLI | TypeScript SDKs | localnet; testnet |
| Bitcoin | Script, Miniscript | Bitcoin Core regtest; BDK | bitcoinjs-lib, rust-bitcoin, python-bitcoinlib | regtest, signet, testnet4 |
| Lightning | n/a | LND, Core Lightning, LDK | LNbits, lightning-js clients | regtest; Polar for local networks |
| Cosmos | Go (SDK modules), Rust (CosmWasm) | Ignite | CosmJS | local single-node chain |
| Starknet | Cairo | Scarb, Starknet Foundry | starknet.js | devnet |
| TON | Tact, FunC | Blueprint | ton-core | sandbox |

Shared building blocks: OpenZeppelin Contracts (audited standard implementations), Solady (gas-optimised), Safe contracts and SDK (multisig), Chainlink and Pyth feeds, Uniswap and 0x APIs for quotes and routing.

AI-assisted contract work: models write plausible Solidity that compiles and is wrong in ways only an exploit reveals. Treat generated contract code as unreviewed, and anything that would hold value as needing a professional audit. The `vibe-coding` skill's evidence ledger applies.

## 8. Wallet connection and signing in apps

- **EVM**: the browser wallet injects a provider (EIP-1193; EIP-6963 lets several wallets coexist). Libraries: wagmi and viem, with connection kits (RainbowKit, ConnectKit, Reown AppKit, formerly WalletConnect).
- **Solana**: the Wallet Standard and wallet-adapter libraries.
- **Sign-in**: Sign-In with Ethereum (EIP-4361) or Sign-In with Solana gives a login without passwords.
- **Embedded wallets**: Privy, Dynamic, Turnkey, Coinbase Developer Platform create wallets behind email or passkey login.
- **Read-only apps need none of this.** Any tool that only displays public data takes a pasted address. That is also the design with the smallest security and regulatory surface.

## 9. Payments plumbing

- **Direct**: show an address or a payment URI (BIP-21 for Bitcoin, EIP-681 for Ethereum, Solana Pay), then watch the chain for the transfer. The merchant holds its own keys.
- **Processors**: Coinbase Business / Commerce, BitPay, BTCPay Server (self-hosted, open source, Bitcoin and Lightning), Stripe (stablecoin acceptance and payouts through Bridge, which it bought in 2025), PayPal (PYUSD), Shopify's USDC checkout on Base.
- **Stablecoin infrastructure for businesses**: Bridge, Circle (Mint, CCTP, Payments Network), Zero Hash, BVNK, Fireblocks.
- **Machine payments**: **x402** revives the HTTP 402 status code: a server answers "payment required" with terms, the client pays in USDC and retries, a facilitator settles. Backed by Coinbase with Cloudflare, Stripe and others as members. Real filtered volume is small (`current-state.md` section 9). Competing or adjacent: Stripe and Tempo's Machine Payments Protocol, Google's AP2, card networks' agent-token schemes.
- **Licensing warning**: taking custody of customer funds, or receiving money from one person to pay another, is the pattern that triggers a money-transmission review under FinCEN rules and state law. A tool that only generates payment requests or reads the chain is a different animal. Whether a licence is actually required turns on who controls the funds, the path they take, exemptions and the state; that is an attorney question (`regulation-us-eu.md`), not something this file decides.

## 10. Storage

- **On chain**: tens of dollars per kilobyte on Ethereum L1; cents on L2s; data in Ethereum blobs must be kept by nodes for about 18 days only; after that nodes may drop it, though archives and third parties can keep copies, so treat a blob as neither permanent nor reliably erased.
- **IPFS**: content-addressed (the address is the hash of the content). Nothing is stored unless someone pins it (Pinata, web3.storage, your own node).
- **Arweave**: pay once for permanent storage. **Filecoin**: storage deals with proofs. **Walrus** (Sui) and **Celestia** (data availability, not long-term storage).
- For proof that a document existed at a time, a hash in any transaction suffices (OpenTimestamps does this free on Bitcoin).

## 11. Testing and security tooling

- Unit, fuzz and invariant tests in Foundry; fork tests against real mainnet state.
- Static analysis: Slither, Aderyn; symbolic and formal: Halmos, Certora, Kontrol; fuzzers: Echidna, Medusa.
- Simulation before sending: Tenderly, `cast call` / `cast run`, wallet previews.
- Audits and contests: OpenZeppelin, Trail of Bits, Spearbit / Cantina, Zellic, Code4rena, Sherlock; bounties on Immunefi.
- Monitoring: Forta, Hypernative, OpenZeppelin Monitor.
- Supply chain: pin dependency versions; the September 2025 npm compromises targeted wallet-adjacent packages specifically.

## 12. Pitfalls

- **Decimals**: USDC and USDT use 6, most ERC-20s 18, WBTC 8. A raw balance is an integer; divide by `10^decimals`.
- **Non-standard tokens**: USDT on Ethereum returns no boolean; fee-on-transfer and rebasing tokens break naive accounting.
- **Reorgs**: data at `latest` can change. Index at `finalized`, or handle rollbacks.
- **Log range limits**: providers cap `eth_getLogs`; page by block range and retry smaller on errors.
- **Internal transfers** of native ETH do not emit logs; you need traces.
- **Addresses**: EVM addresses are case-insensitive with an optional checksum; Solana and Bitcoin base58 addresses are case-sensitive; the same EVM address on another chain may be controlled by someone else if it is a contract.
- **Timestamps** are set by block producers within loose bounds; do not treat them as exact to the second.
- **Rate limits and silent truncation**: an API that returns "the first 10,000 rows" without an error is the classic way to produce a wrong total. Assert counts.
- **A price is a venue's price.** Say which.
