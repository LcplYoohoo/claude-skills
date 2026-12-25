# Tokens, NFTs, DAOs and on-chain identity

Evidence grade: mechanics and standards are stable. Legal lines (which tokens are securities, DAO liability) are summaries of public rulings to mid-2026 plus the December 2026 snapshot in `current-state.md`; they are reference, not legal advice, and anything you would act on goes to a licensed professional.

## Contents
1. Coin versus token
2. What a token can represent
3. Supply, float and the numbers people misread
4. How tokens get distributed
5. Checking a token before believing anything about it
6. NFTs
7. DAOs
8. Identity, names and attestations

---

## 1. Coin versus token

A **coin** is the native asset of a chain and pays its fees (BTC, ETH, SOL). A **token** is a balance sheet kept by a smart contract on someone else's chain (USDC, UNI, any memecoin). Creating a token takes minutes and a few dollars; that a token exists says nothing about its worth.

Consequences:
- A token inherits the chain's security but adds its own contract risk: the contract may let an owner mint, pause, blacklist or upgrade.
- The "same" token on two chains is two contracts connected by a bridge or by the issuer (see `scaling-interop.md`).
- A token's address is its identity. Names and tickers are free text and are copied by scammers constantly.

## 2. What a token can represent

| Kind | What the holder has | Examples |
|---|---|---|
| Payment / stablecoin | A claim (direct or indirect) on dollars | USDC, USDT |
| Gas / native | The right to buy block space | ETH, SOL |
| Governance | Votes over a protocol's parameters and treasury | UNI, AAVE, ARB |
| Fee-sharing / buyback | A share of protocol revenue, paid by distribution or buyback | HYPE, staked AAVE; UNI after its 2025 fee-switch vote |
| Staking / security | Bonded to secure a network, slashable | ETH, SOL, restaked assets |
| Receipt / wrapper | A claim on a deposit elsewhere | aUSDC, stETH, WBTC, LP tokens |
| Asset-backed | A claim on an off-chain asset through an issuer | BUIDL, PAXG, tokenized stocks |
| Memecoin | Nothing | DOGE, PEPE, most launchpad tokens |
| Points (off-chain) | A hope of a future airdrop | Most pre-token protocols |

Whether a token is a security in the US turns on how it was sold and what buyers were led to expect (the Howey test), not on the technology. The SEC's 2026 interpretation sorting tokens into five groups is in `current-state.md` section 10.

## 3. Supply, float and the numbers people misread

- **Circulating supply**: tokens that can trade now. **Total supply**: minted so far. **Max supply**: the cap, if any.
- **Market cap** = price × circulating. **Fully diluted valuation (FDV)** = price × max supply. A token with 10% circulating and a large FDV has nine times its float still to arrive.
- **Vesting and unlocks**: team and investor allocations typically have a one-year cliff, then release monthly over two to four years. Unlock calendars are public (Tokenomist, DefiLlama unlocks). Large unlocks into thin demand are the most predictable sell pressure in the market.
- **Emissions**: new tokens paid to stakers, LPs or miners. Compare emissions to protocol revenue.
- **Burns and buybacks** are different. A burn reduces total supply when it happens. A buyback only moves tokens to whoever bought them; if they sit in a treasury, total supply is unchanged and they can come back out. Report four numbers separately: gross burned, newly issued, net supply change, and float.
- **Low float, high FDV** launches (the 2023 to 2024 pattern) left public buyers holding while insiders unlocked; it is the main reason most venture-backed tokens of that era trade far below launch.
- **Price in a thin pool is not a price.** A market cap computed from a pool with $20,000 of liquidity is a number nobody can sell into.

## 4. How tokens get distributed

| Method | Era | Notes |
|---|---|---|
| Mining / fair launch | Bitcoin onward | No pre-sale. Rare now. |
| ICO | 2017 to 2018 | Direct public sales; most failed; the SEC treated many as unregistered securities offerings. |
| Exchange offerings (IEO), launchpads | 2019 onward | The exchange curates and sells. |
| Liquidity mining | 2020 ("DeFi summer") | Tokens paid to users of the protocol. |
| **Airdrops** | 2020 onward | Free tokens to past users (Uniswap's 400 UNI in September 2020 set the template). Now gated by points, with heavy filtering of farm accounts ("sybils"). Taxed as income at receipt in the US per IRS guidance. |
| Bonding-curve launchpads | 2024 onward | pump.fun model. |
| Public sales returning | 2025 onward | Regulated or semi-regulated sale platforms (Echo/Sonar, bought by Coinbase; CoinList; Legion; Kraken Launch). |
| ETFs and treasury companies | 2024 onward | Not distribution of new tokens, but the main new source of demand for the largest assets. |

## 5. Checking a token before believing anything about it

Read-only checks, no wallet connection required.

**On any chain**
1. Get the contract address from the project's own site or a major listing, never from a search result or a message.
2. Holder concentration: what share do the top ten non-exchange, non-contract holders have. Bubblemaps shows clusters of linked wallets.
3. Liquidity: how much is in the main pool, and are the LP tokens burned or locked (and until when).
4. Age, and who deployed it. A deployer wallet funded from a mixer or with a history of dead tokens answers the question.
5. Can you actually sell: simulate a sell or look for recent sells from ordinary wallets.

**EVM specifics**
- Is the source verified on the explorer. Unverified is a stop.
- Is it a proxy. Who is the admin; is there a timelock.
- Owner powers: `mint`, `pause`, `blacklist`, adjustable transfer tax, the ability to exclude addresses from selling (a **honeypot**).
- Has ownership been renounced, and does that matter for this contract.

**Solana specifics**
- **Mint authority** revoked (otherwise supply can be inflated at will).
- **Freeze authority** revoked (otherwise your balance can be frozen).
- Token-2022 extensions in use: transfer fee, permanent delegate (can move anyone's tokens), transfer hook.
- Metadata mutable or not.

**Tools**: the chain explorer first; then DEX Screener / GeckoTerminal / Birdeye (pools and liquidity), RugCheck (Solana), GoPlus and Token Sniffer (automated EVM checks), De.Fi scanner, Bubblemaps, Arkham and Nansen for wallet labels. Automated scanners catch the lazy scams and miss the careful ones; a clean scan is not a clean bill.

**Rug-pull patterns**: remove liquidity; mint and dump; honeypot (buy works, sell reverts); hidden tax raised to 99%; "soft rug" where insiders sell a large pre-allocated supply through many wallets; bundled launches where the deployer buys most of the supply in the first block through dozens of wallets.

## 6. NFTs

A **non-fungible token** is a unique token ID in a contract (ERC-721, or ERC-1155 for mixed and semi-fungible sets). The chain records who owns ID 1234. What ID 1234 *is* comes from metadata the token points to.

- **Where the content lives** decides how permanent it is: fully on chain (a few art projects, Bitcoin inscriptions), Arweave (paid once, intended permanent), IPFS (permanent only while someone pins it), or an ordinary web server the creator can change or switch off.
- **What you own**: the token. Not the copyright, unless a licence says so (Bored Apes granted commercial rights; CryptoPunks were later given similar terms; most collections grant little). A US court has also confirmed that trademark law applies to NFTs (Hermès v. Rothschild, 2023).
- **Royalties** are a marketplace convention, not something the token standard enforces. The 2022 to 2023 fee war (Blur against OpenSea) made them effectively optional, collapsing creator income.
- **Market history**: a speculative peak in 2021 to early 2022; volumes then fell by more than 90% and most collections lost nearly all value. What remains active: a handful of blue-chip collections, Bitcoin ordinals in bursts, gaming items, and utilitarian uses.
- **Uses that work without speculation**: event tickets and proof of attendance (POAP), memberships and gated access, domain names (ENS), in-game items, on-chain credentials, receipts for positions (a Uniswap v3 LP position is an NFT), certificates.
- **Compressed NFTs** (Solana): millions minted for a few dollars by storing only a Merkle root on chain.
- **Soulbound tokens**: non-transferable NFTs used as credentials.
- **Scams**: fake mint sites, airdropped NFTs whose "claim" site drains the wallet, `setApprovalForAll` phishing (one signature hands over a whole collection), wash trading to fake a floor price.
- **US tax**: an IRS notice (2023-27) signalled some NFTs may be taxed as collectibles at up to 28%. Detail and current treatment: a tax professional.

Marketplaces: OpenSea, Blur, Magic Eden (multi-chain, ordinals), Tensor (Solana).

## 7. DAOs

A **decentralized autonomous organization** is a treasury and a set of contracts controlled by token-holder votes. In practice: a multisig or governor contract, a forum, a voting tool, and a foundation or company doing the work.

**Machinery**
- **Off-chain voting**: Snapshot (free, signed messages), executed by a multisig or by an optimistic module.
- **On-chain voting**: Governor contracts (Compound Governor Bravo lineage, OpenZeppelin Governor; front ends Tally and Agora). A passed proposal queues in a **timelock** (typically two to seven days) before it executes, giving users time to leave.
- **A vote is not a payment.** A forum poll or a passed Snapshot vote shows intent only. Money moved only if there is an executed on-chain transaction from the treasury (the Safe or the timelock): find that transaction before saying a DAO funded, bought or paid for anything. The same rule holds for product research: votes and interest are not spending.
- **Delegation**: holders assign votes to delegates; a few dozen delegates decide most outcomes.
- **Security councils**: small elected multisigs with emergency powers, standard on rollups.
- **Treasury**: usually held in a Safe multisig. Safe is the standard for anything holding shared funds.

**Variations**: Optimism's two houses (token holders and one-person-one-vote "citizens") and retroactive public-goods funding; vote-escrow models (lock tokens for voting power); "futarchy" (decisions by prediction market, used by MetaDAO on Solana); Nouns (one NFT auctioned per day, one vote each).

**What goes wrong**
- **Low turnout** and whale control; governance is often a formality around a core team.
- **Governance attacks**: Beanstalk (April 2022) lost about $182M when an attacker flash-borrowed enough tokens to pass and execute a proposal in one transaction; Compound (2024) had a whale group pass a proposal directing treasury tokens to a vault they controlled, later negotiated away.
- **Treasury mismanagement** and spending with no accountability.

**Legal status**
- With no legal wrapper, a DAO risks being treated as a **general partnership or unincorporated association**, making participants personally liable. The CFTC obtained a default judgment against Ooki DAO on that theory (2023), and a California federal court allowed partnership claims against Lido DAO's large institutional holders to proceed (Samuels v. Lido DAO, November 2024).
- **Wrappers**: Wyoming DAO LLC (2021) and Wyoming's **DUNA** (decentralized unincorporated nonprofit association, 2024; Uniswap governance adopted one in 2025), Marshall Islands DAO LLC, Cayman foundation companies, Swiss associations. Most serious protocols pair a foundation with a development company.
- This is a live, unsettled area. Forming or joining one is an attorney question.

**Reading a DAO**: who can actually move the treasury (read the Safe's signers and threshold), what the timelock delay is, how many addresses it takes to reach quorum, and whether the team's tokens alone can pass a vote.

## 8. Identity, names and attestations

- **ENS** (`name.eth`): human-readable names mapped to addresses and records; the name is an NFT with yearly rent. Basenames and other L2 subnames use the same system. Solana has SNS (`.sol`).
- **Sign-In with Ethereum** (EIP-4361): log in to a site by signing a message; no password, the site learns your address.
- **Attestations**: signed statements about an address (Ethereum Attestation Service, Verax, Sign Protocol). The building block for on-chain credentials and reputation.
- **Proof of personhood**: World ID (iris-scan-based, privacy-preserving proofs, controversial and restricted in several countries), Human Passport (formerly Gitcoin Passport, a score from many signals), BrightID.
- **ZK identity**: prove a fact from a government document (over 18, not on a sanctions list, citizen of a country) without revealing the document: zkPassport, Self, Anon Aadhaar. zkTLS (Reclaim, TLSNotary) proves what a website showed you.
- **Decentralized identifiers and verifiable credentials** (W3C DID / VC): the standards governments and enterprises are adopting; the EU's digital identity wallet is the largest deployment under way.
- **Agent identity**: ERC-8004 proposes registries for AI agents' identity and reputation; early.
- **Decentralized social**: Farcaster (accounts on chain, data on hubs; "mini apps" inside casts), Lens. Small but technically influential.
