# Fundamentals: how a blockchain works

Stable material. Almost nothing here changes year to year. Evidence grade: textbook / protocol specification unless a line says otherwise.

## Contents
1. What a blockchain is, in one paragraph
2. The cryptography it stands on
3. Blocks, chains and state
4. Two bookkeeping models: UTXO and account
5. Transactions, the mempool and fees
6. Consensus: who gets to write the next block
7. Finality and reorgs
8. Forks
9. Nodes and clients
10. The trade-offs every design makes
11. What a blockchain cannot do
12. Common wrong beliefs

---

## 1. What a blockchain is

A blockchain is a shared ledger that many independent computers keep identical copies of, where new entries are added in batches (blocks), each batch is cryptographically tied to the one before it, and a rule set (consensus) decides which batch is next without anyone being in charge. The point of all the machinery is one property: **a stranger can verify the whole history without trusting whoever handed it to them.**

Everything else (tokens, smart contracts, DeFi, NFTs) is an application of that property.

Three things it gives you that a normal database does not:
- **No single operator** can rewrite history or block a valid transaction (censorship resistance), to the degree the validator set is really independent.
- **Anyone can verify** state by running a node; nobody has to be believed.
- **Digital scarcity**: a thing can be owned and transferred without a copy being left behind, with no registrar.

Three things it costs you:
- Slow and expensive compared with a database (every node redoes every computation).
- Everything is public by default.
- No undo. There is no support desk.

## 2. The cryptography it stands on

**Hash function.** Takes any input, returns a fixed-size fingerprint. One-way (cannot be reversed), collision-resistant (cannot find two inputs with the same output), and a one-bit change in the input changes the output completely. Bitcoin uses SHA-256 (twice); Ethereum uses Keccak-256; Solana uses SHA-256 for its clock and others elsewhere. Uses: block IDs, transaction IDs, addresses, proof of work, Merkle trees.

**Public-key signatures.** A private key (a secret number) produces a public key (shareable). Signing a message with the private key creates a signature anyone can check with the public key, without learning the private key. **Owning crypto means knowing a private key. Nothing else.**
- ECDSA over secp256k1: Bitcoin (legacy), Ethereum.
- Schnorr over secp256k1: Bitcoin Taproot (since Nov 2021). Signatures can be aggregated.
- Ed25519 (EdDSA): Solana, Cardano, Sui, Aptos, Stellar, TON, and Coinbase's own API auth.
- BLS12-381: Ethereum validators. Thousands of signatures aggregate into one.
- secp256r1 (P-256): what phone secure enclaves and passkeys use. Ethereum added a precompile for it in Fusaka (Dec 2025), which is what makes passkey wallets cheap.

**Address.** A short form derived from the public key. Bitcoin: hash of the key or script, encoded Base58 (`1…`, `3…`) or Bech32 (`bc1q…` SegWit, `bc1p…` Taproot). Ethereum: last 20 bytes of the Keccak hash of the public key, shown as `0x` + 40 hex. Solana: the 32-byte Ed25519 public key itself in Base58.

**Merkle tree.** Hash pairs of items, then pairs of hashes, up to one root. The root commits to every item; proving one item is in the set takes log2(n) hashes. This is how a light client checks a transaction without downloading the block, and how airdrops and proofs of reserve work. Ethereum uses a Merkle Patricia Trie for state (a move to Verkle or a binary hash tree has been on the roadmap for years; treat as planned, not shipped, until checked).

**Zero-knowledge proof.** A proof that a statement is true that reveals nothing else, and that is much cheaper to check than redoing the work. Two families: SNARKs (small proofs, some need a trusted setup; Groth16, PLONK) and STARKs (larger proofs, no trusted setup, hash-based so believed quantum-safe). Two uses that get confused: **privacy** (Zcash, Aztec, Tornado Cash) and **scaling** (ZK rollups prove a batch of transactions was executed correctly). Most "ZK" rollups use the proof for scaling only; their data is public.

**Quantum.** Shor's algorithm would break ECDSA, Schnorr, EdDSA and BLS on a large enough fault-tolerant quantum computer. Hashes are only weakened (Grover), not broken. Exposed first: addresses whose public key is already on chain (old Bitcoin pay-to-public-key outputs, any reused address, all Taproot outputs, every Ethereum account that has sent a transaction). No such computer exists as of this writing; migration plans are discussed on both Bitcoin and Ethereum. Check current status before stating a timeline: every timeline in circulation is a forecast.

## 3. Blocks, chains and state

A **block** has a header (parent block's hash, a timestamp, a commitment to the transactions, a commitment to the resulting state on account chains, plus consensus fields) and a body (the transactions). Because each header contains its parent's hash, changing an old block changes every block after it.

**State** is the current result of applying every transaction since block zero (genesis): who owns what, what every contract's storage holds. The chain is the log; the state is the balance sheet you get by replaying the log.

**Block time and size** set throughput. Bitcoin: ~10 minutes, ~4 million weight units (roughly 1.5 to 2 MB typical). Ethereum: 12-second slots, capacity set by a gas limit (60 million after Fusaka; check current). Solana: ~400 ms slots.

## 4. Two bookkeeping models

**UTXO (unspent transaction output)**: Bitcoin, Litecoin, Dogecoin, Cardano (extended), Zcash. There are no balances, only coins of specific sizes, each locked by a script. A transaction consumes whole coins and creates new ones (including change back to yourself). Your "balance" is the sum of coins you can unlock. Good: parallel validation, simple to verify, better privacy habits possible. Awkward: complex shared state.

**Account**: Ethereum and every EVM chain, Solana, most others. An address has a balance and a counter (nonce). Contracts are accounts with code and storage. Good: natural for programs. Awkward: transactions that touch the same state must be ordered, and the nonce means one stuck transaction blocks the ones behind it.

Sui uses an **object model** (every asset is an object with an owner; transactions on unrelated objects skip consensus ordering). Solana's accounts separate code from data, and each transaction declares up front which accounts it reads and writes, which is what lets it run transactions in parallel.

## 5. Transactions, the mempool and fees

Life of a transaction: wallet builds it → signs it with the private key → sends it to a node (via an RPC endpoint) → node gossips it to peers → it waits in the **mempool** (each node's pool of pending transactions; there is no single mempool) → a block producer includes it → more blocks build on top → it is final.

**Fees exist because block space is scarce.** They are an auction.
- Bitcoin: fee = inputs minus outputs; you bid in satoshis per virtual byte. Replace-by-fee (RBF) and child-pays-for-parent (CPFP) are how you unstick a low bid.
- Ethereum (EIP-1559, Aug 2021): fee = gas used × (base fee + priority tip). The base fee is set by the protocol, moves up to 12.5% per block toward a 50%-full target, and is **burned**. The tip goes to the validator. Gas is the unit of computation: a plain ETH transfer is 21,000 gas; a swap is 100k to 300k.
- Ethereum blobs (EIP-4844, Mar 2024): a second fee market for rollup data.
- Solana: a fixed 5,000 lamports per signature plus an optional priority fee per compute unit; fee markets are local to the accounts a transaction touches.

**Nonce**: the per-account counter on account chains that stops a signed transaction being replayed and forces ordering.

**MEV (maximal extractable value)**: profit a block producer (or someone paying them) can make by choosing the order of transactions: arbitrage, liquidations, and sandwiching (buying just before your swap and selling just after). It is why public-mempool swaps with loose slippage lose money, and why private order flow (Flashbots Protect, MEV-Blocker, Jito bundles on Solana) exists. On Ethereum, roughly 90% of blocks are built by specialised builders and sold to validators through relays (MEV-Boost); enshrining that in the protocol (ePBS, EIP-7732) is in the Glamsterdam fork, not yet on mainnet at the Dec 2026 snapshot. Detail: `ethereum-evm.md`.

## 6. Consensus: who writes the next block

The problem: computers that do not trust each other, some of which may be lying or offline, must agree on one history. Without a cost to participate, an attacker makes a million fake identities (a Sybil attack). Every consensus design is an answer to "what scarce thing do you have to commit?"

**Proof of work (PoW)**: Bitcoin, Litecoin, Dogecoin, Monero, Zcash, Kaspa. Miners spend electricity looking for a block hash below a target. The chain with the most accumulated work wins (Nakamoto consensus). Difficulty retargets (Bitcoin: every 2,016 blocks, about two weeks) so blocks stay ~10 minutes apart. Security = cost of out-hashing everyone else. A 51% attacker can reorder or censor recent transactions and double-spend their own coins; they cannot steal coins or mint beyond the rules, because every node checks signatures and rules independently.

**Proof of stake (PoS)**: Ethereum (since the Merge, 15 Sep 2022), Solana, Cardano, Cosmos chains, Avalanche, Sui, Aptos, BNB Chain, Tron (delegated). Validators lock coins; the protocol picks proposers in proportion to stake; others vote (attest). Provable misbehaviour (signing two conflicting blocks) burns stake (**slashing**). Security = cost of acquiring and losing stake. Energy use drops ~99.9% versus PoW.
- **Delegated PoS**: token holders vote for a small set of producers (Tron 27, BNB Chain ~45, EOS 21). Fast, more centralised.
- **Nominated / liquid staking**: holders delegate to validators and get a receipt token (Lido stETH, Jito jitoSOL). Detail in `defi.md`.

**BFT (Byzantine fault tolerant) protocols**: PBFT lineage: Tendermint/CometBFT (Cosmos), HotStuff variants (Aptos, Monad), Sui's Mysticeti, Avalanche's Snow family. A known validator set votes in rounds; a block with more than 2/3 of stake voting for it is final immediately. Votes are usually weighted by stake. Two different thresholds: more than 1/3 of voting power offline or hostile can **stall** finality; finalising two **conflicting** blocks needs at least 1/3 to double-vote. Halts rather than forks if too many are offline (chooses consistency over availability). Penalties differ by protocol; not every BFT chain slashes.

**Ethereum's hybrid**: a fork-choice rule (LMD-GHOST) for moment-to-moment block production plus a finality gadget (Casper FFG) that finalises checkpoints every epoch (32 slots = 6.4 minutes). Finality normally takes two epochs, ~12.8 minutes. Single-slot finality is on the roadmap, not shipped.

**Solana**: proof of history (a hash chain used as a clock so validators agree on time without talking) plus Tower BFT voting. Alpenglow (approved by validator vote in 2025, ~150 ms finality target) replaces it in two parts: Votor took over voting from Tower BFT in October 2026; Rotor, the data-propagation half, is still planned (`current-state.md` section 4).

**Proof of authority**: named, permissioned validators. Private/consortium chains, some testnets, early sidechains.

Others worth one line: proof of space/time (Chia, Filecoin storage proofs), DAG-based ledgers (Hedera hashgraph, Kaspa's GHOSTDAG, IOTA) which order transactions without a single linear chain of blocks.

## 7. Finality and reorgs

- **Probabilistic finality** (PoW): a block is never mathematically final; each block on top makes reversal exponentially more expensive. Convention: 6 confirmations (~1 hour) on Bitcoin for large amounts; exchanges set their own number per chain.
- **Economic / deterministic finality** (PoS/BFT): once finalised, reverting requires at least 1/3 of voting stake to sign conflicting votes. On Ethereum that stake is slashable, which is what puts a price on it; other chains attach different penalties, or none.
- **Reorg**: nodes switch to a different chain tip, dropping blocks they had accepted. One-block reorgs are normal on PoW chains. Deep reorgs are attacks or bugs. Small PoW chains have been 51%-attacked repeatedly (Ethereum Classic 2019 and 2020, Bitcoin Gold 2018 and 2020).
- **Rollup finality is layered**: "soft" confirmation from the sequencer in under a second, then data posted to L1, then L1 finality, then (for optimistic rollups) a 7-day challenge window before a withdrawal can be trusted natively. Detail: `scaling-interop.md`.

Practical rule: **when someone says a payment is "confirmed," ask which of those levels they mean.**

## 8. Forks

- **Soft fork**: rules get stricter; old nodes still accept new blocks. Bitcoin upgrades this way (SegWit 2017, Taproot 2021).
- **Hard fork**: rules change incompatibly; nodes that do not upgrade end up on a different chain. Ethereum upgrades are scheduled hard forks that everyone follows. A contested hard fork leaves two coins: Bitcoin / Bitcoin Cash (Aug 2017), Ethereum / Ethereum Classic (July 2016, after the DAO hack rollback).
- **Code fork**: copying a codebase to start a new chain or protocol (Litecoin from Bitcoin; SushiSwap from Uniswap; dozens of EVM chains from geth).

Who decides? Nobody formally. Developers write code, node operators choose what to run, miners/validators choose what to build on, and economic actors (exchanges, stablecoin issuers) choose which chain they call the real one. Since USDT and USDC only redeem on one fork, **stablecoin issuers now have a de facto veto on contested forks of smart-contract chains.** (Analysis, widely held.)

## 9. Nodes and clients

- **Full node**: downloads and verifies every block against the rules. Trusts no one. Bitcoin: ~700 GB+ and growing, runs on modest hardware. Ethereum: an execution client (Geth, Nethermind, Besu, Erigon, Reth) plus a consensus client (Prysm, Lighthouse, Teku, Nimbus, Lodestar); ~1 TB+ SSD. Solana: datacentre hardware (hundreds of GB of RAM), which is its main decentralisation criticism.
- **Archive node**: keeps every historical state, not just the current one. Terabytes. Needed for "what was this balance at block N" queries.
- **Light client**: verifies headers and Merkle proofs only.
- **Validator / miner**: a node that also proposes blocks.
- **RPC provider**: someone else's node you query over HTTP (Alchemy, Infura, QuickNode, Helius, public endpoints). **Most wallets and apps never touch a node of their own; they trust an RPC provider to tell the truth about chain state.** That is a real, usually unstated trust assumption.
- **Client diversity**: if one client has a bug and more than 2/3 of validators run it, the bug can finalise. Ethereum tracks this publicly; Solana ran on one client until Firedancer/Frankendancer.

## 10. The trade-offs

**The trilemma** (Vitalik Buterin's framing): decentralisation, security, scalability; a base layer gets to maximise two. Bitcoin and Ethereum L1 pick decentralisation and security and push scale to layers above. Solana picks security and scale on heavy hardware. Rollups try to inherit L1 security while scaling. It is a rule of thumb, not a theorem.

Useful questions for any chain:
1. **How many independent parties would have to collude to halt it? To censor? To steal?** (The Nakamoto coefficient is one crude measure.)
2. **What hardware does a verifying node need?** If nobody can afford to verify, the validators are trusted.
3. **Who can change the code, and how fast?** An upgrade key held by a 3-of-5 multisig is a 3-person trust assumption whatever the marketing says.
4. **Where does the data live?** If the transaction data is not published, nobody can reconstruct state or prove fraud.
5. **What happens when it fails?** Halt, fork, or silently wrong?

## 11. What a blockchain cannot do

- **Know anything about the outside world.** Prices, weather, deliveries, identities all come in through an oracle, and the system is then exactly as trustworthy as the oracle. ("Oracle problem.")
- **Keep a secret.** All data on a public chain is public forever. Encrypting it only delays the problem.
- **Make a physical or legal claim true.** A token that "represents" a house is a database row until a court and a registrar agree it means something. This is where most real-world-asset pitches are weakest.
- **Undo a mistake.** Wrong address, signed malicious approval, lost key: gone.
- **Be fast, cheap and decentralised at once** at the base layer.
- **Store big files.** On-chain storage is priced per byte, forever. Files go to IPFS/Arweave/a server and the chain holds a hash.

The honest test for any "put it on a blockchain" idea: **is there more than one party, who do not trust each other, who all need to write to the same record, and is there no acceptable middleman?** If any part is no, a database with signatures does the job. Most enterprise blockchain projects of 2016 to 2020 failed this test.

## 12. Common wrong beliefs

| Belief | What is true |
|---|---|
| "Crypto is anonymous." | Public chains are pseudonymous and permanently traceable. Chain-analysis firms cluster addresses; exchanges tie them to identities. Monero and shielded Zcash are the exceptions. |
| "My coins are in my wallet." | Coins are entries on the chain. The wallet holds keys. Lose the device and the wallet can be restored from the seed phrase, provided you also have any passphrase, know the derivation path and wallet type, and (for multisig) have the other signers. Detail: `wallets-keys-security.md` section 1. |
| "A 51% attacker can steal anyone's coins." | No. They can reorder and censor, and double-spend their own. Signatures still bind. |
| "Blockchains are unhackable." | The consensus layer of the big chains has held. Contracts, bridges, front-ends, keys and people get hacked constantly. See `wallets-keys-security.md`. |
| "Smart contracts are legal contracts." | They are programs. Whether one has legal effect is a separate legal question. |
| "It is decentralised." | Ask the five questions in section 10. Often the token is decentralised and the upgrade key is not. |
| "Transactions are instant." | Inclusion can be fast. Finality is a different, slower thing. |
| "Proof of stake means the rich get richer in a way PoW does not." | Both reward capital roughly in proportion. PoW adds economies of scale in hardware and power contracts. |
