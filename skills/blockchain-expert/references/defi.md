# DeFi: exchanges, lending, stablecoins, derivatives, yield, real-world assets

Evidence grade: mechanisms are from protocol documentation as the author knew it to mid-2026. Sizes and rankings are in `current-state.md`. Nothing here is a recommendation to use, buy or deposit into anything; trading methods are out of scope.

## Contents
1. What DeFi is, in one paragraph
2. Exchanges: AMMs, order books, aggregators, intents
3. Lending and borrowing
4. Stablecoins
5. Perpetuals and other derivatives
6. Staking, liquid staking, restaking
7. Yield: where it comes from
8. Tokenized real-world assets
9. Oracles
10. Prediction markets
11. Launchpads, memecoins, points
12. Risk map
13. Reading DeFi numbers without being fooled

---

## 1. What DeFi is

Financial functions (swap, lend, borrow, leverage, insure) implemented as smart contracts that hold the assets themselves. No account opening, no business hours, positions visible to everyone, and composable: one contract can call another in the same transaction. The same properties mean no customer service, no reversal, and a bug or a bad price feed liquidates you at machine speed.

## 2. Exchanges

### Automated market makers (AMMs)
A pool holds two tokens; a formula sets the price. Liquidity providers (LPs) deposit both and earn the trading fee.

- **Constant product** (Uniswap v2): `x × y = k`. Always has a price; large trades move it (price impact).
- **Concentrated liquidity** (Uniswap v3, 2021): LPs choose a price range. Far more capital-efficient; a position that goes out of range earns nothing and is held entirely in the falling asset. Positions are NFTs.
- **Uniswap v4** (2025): one singleton contract, and **hooks** (custom code run before or after swaps: dynamic fees, limit orders, anything). Hooks are also new attack surface.
- **Stable-swap** (Curve): a flatter curve for assets meant to trade near 1:1.
- **Weighted and custom pools** (Balancer; suffered a rounding-error exploit over $100M in November 2025 and voted to wind down in 2026 per one report).
- Solana equivalents: Raydium, Orca (Whirlpools), Meteora (dynamic liquidity bins).

**Impermanent loss** and **LVR** are two different measures. An LP position always ends up holding more of whichever asset fell. *Impermanent loss* compares the position with simply holding the starting tokens: it grows as price moves away and is zero again if price returns to the start. *Loss versus rebalancing (LVR)* compares it with a portfolio that rebalances at outside market prices: it is what arbitrageurs take on every move, it only accumulates, and a pool whose price round-trips has zero impermanent loss and positive LVR (Milionis et al., 2022). Fees must exceed LVR for passive LP to pay, and in volatile pairs they often do not. LP is a short-volatility position, not free yield.

### Order books
Fully on-chain limit order books need very cheap, fast block space: Hyperliquid, dYdX v4, Lighter, and Solana's Phoenix. They give professional market makers familiar tools and now dominate on-chain derivatives.

### Aggregators and intents
- **Aggregators** split an order across pools for the best price: 1inch, 0x/Matcha, Velora (formerly ParaSwap), KyberSwap, Jupiter on Solana.
- **Intent / auction systems**: you sign the outcome you want; solvers compete to fill it and absorb MEV risk. CoW Swap (batch auctions, uniform clearing price), UniswapX, 1inch Fusion.
- Practical consequence: for any meaningful size, routing through an aggregator or intent system usually beats swapping directly on one pool, and avoids most sandwich attacks.

### Vocabulary
**Slippage tolerance** (the worst price you accept; too loose invites sandwiches, too tight fails), **price impact**, **router** (the contract your wallet actually calls), **approval** (permission for the router to pull your token; see `wallets-keys-security.md`).

## 3. Lending and borrowing

Overcollateralized, pooled, variable-rate.

- Suppliers deposit an asset and receive a claim token (aUSDC, cUSDC). Borrowers post collateral worth more than the loan.
- **Loan-to-value (LTV)** caps the borrow; a **liquidation threshold** a bit higher triggers liquidation. **Health factor** below 1 means anyone may repay part of your debt and take your collateral at a discount (the liquidation bonus, typically 5% to 10%).
- **Interest** follows a utilisation curve: rates rise slowly until a "kink" (often 80% to 90% utilisation), then steeply, to make sure suppliers can withdraw.
- **No credit checks**, so no undercollateralized retail loans. Undercollateralized lending to institutions exists (Maple, Clearpool) and has had real defaults (2022).

Main designs:
- **Aave** (largest; v3 with efficiency modes and isolation; v4 "hub and spoke" rolling out), Compound, Spark (Sky's lending arm).
- **Morpho**: minimal isolated markets (one collateral, one loan asset, one oracle, immutable), with **vaults** on top where a "curator" allocates depositors' funds across markets. Pushes risk decisions from DAO governance to named curators. Grew to third-largest protocol.
- **Euler v2**, **Fluid**, **Kamino** and **Jupiter Lend** (Solana).
- **CDP stablecoins** are lending by another name: lock collateral, mint the stablecoin (Sky/Maker, Liquity).

**Flash loans**: borrow any amount with no collateral as long as it is repaid in the same transaction. Legitimate uses are arbitrage, refinancing and liquidations. They also give any attacker unlimited capital for one transaction, which is why price manipulation attacks work.

**Looping**: deposit, borrow, swap, redeposit, repeat, to leverage a yield spread (for example a staking token against ETH). Returns and liquidation risk both multiply; these positions unwind violently when the peg slips.

Curator risk became concrete in November 2025: Stream Finance's xUSD collapsed (about $93M loss disclosed), and vaults that had lent against it or against related synthetic dollars took bad debt.

## 4. Stablecoins

The product that found the widest real use: dollars that settle in seconds, 24/7, anywhere. Supply and shares are in `current-state.md`.

| Type | How the peg holds | Examples | How it fails |
|---|---|---|---|
| **Fiat-backed** | A company holds cash and Treasury bills; authorised partners mint and redeem at $1 | USDT (Tether), USDC (Circle), PYUSD (PayPal/Paxos), RLUSD (Ripple), USDG, FDUSD, USD1 (World Liberty) | Reserve loss or freeze (USDC fell to $0.87 for a weekend in March 2023 when $3.3B was stuck at Silicon Valley Bank); issuer can freeze any address. |
| **Crypto-collateralized (CDP)** | Overcollateralized on-chain loans; liquidations defend the peg | DAI / USDS (Sky), LUSD and BOLD (Liquity), GHO (Aave), crvUSD | Collateral crash faster than liquidations (DAI in March 2020); in practice Sky now also holds large off-chain and USDC backing. |
| **Synthetic dollar (delta-neutral)** | Hold crypto, short the same amount in perpetual futures; collect funding | USDe (Ethena) | Funding turns negative for long periods; exchange or custodian failure; venue-specific dislocation (USDe printed about $0.65 on Binance for minutes on 10 October 2025 while holding near $1 on-chain). |
| **Algorithmic (uncollateralized)** | A sister token absorbs volatility | TerraUSD (UST) | Death spiral. UST and LUNA erased about $40B in May 2022. Treat the category as failed. |
| **Yield-bearing / tokenized money funds** | A claim on T-bills that pays the interest through | sUSDS, sUSDe, USDY (Ondo), BUIDL (BlackRock), USYC, BENJI | Often restricted to non-US or accredited holders; securities-law status differs from payment stablecoins. |

Things to know:
- **Issuer economics**: holders get no interest; the issuer keeps the Treasury yield. Tether has been among the most profitable companies per employee in the world. Circle shares a large part of USDC reserve income with Coinbase. Under the US GENIUS Act issuers may not pay holders yield, which is why "rewards" are routed through exchanges and why yield-bearing wrappers exist.
- **Freezing**: USDT and USDC contracts can blacklist addresses and do so at law-enforcement request. A stablecoin is a bearer instrument only until the issuer decides otherwise.
- **Redemption depends on issuer, product and jurisdiction.** For the large US-dollar issuers, direct mint and redeem at $1 is in practice limited to onboarded customers (often institutions, with minimums and fees), so most holders sell on the market, which is why pegs wobble in stress. In the EU, MiCA Article 49 gives every holder of a covered e-money token a legal claim to redeem at par, at any time, without a fee. A legal right is still not the same as a quick procedure: check onboarding and timing.
- **Depeg checklist**: who can redeem, how fast, against what assets, held where; how deep is on-chain liquidity; is the price you are seeing one venue or everywhere.
- **Where they live**: mostly Ethereum and Tron, then BSC, Solana, Base. New chains built specifically for stablecoins are in `chains-compared.md`.
- **Law**: `current-state.md` section 10 for the GENIUS Act timetable and MiCA.

## 5. Perpetuals and other derivatives

A **perpetual future** ("perp") is a leveraged contract with no expiry. A **funding rate**, paid between longs and shorts every hour or eight hours, pulls the perp price toward spot: when perps trade above spot, longs pay shorts.

- **Margin**: cross (whole account backs every position) or isolated. **Mark price** (an index, not the last trade) decides liquidation. **Liquidation** closes the position when margin falls below maintenance; an **insurance fund** or protocol vault absorbs shortfalls; **auto-deleveraging (ADL)** forcibly closes profitable traders when the fund is exhausted.
- **10 October 2025**: the largest liquidation event on record, roughly $19B of positions closed in a day after a tariff headline, with ADL triggered on several venues and thin altcoin books going to near zero. The reference case for why leverage on illiquid markets fails.
- **Venues**: order-book perp DEXs (Hyperliquid, Lighter, Aster, edgeX, dYdX), pool-based (GMX, Jupiter Perps, where LPs are the counterparty), and centralised exchanges, which are still several times larger.
- **US status**: perps were offshore-only for Americans until 2025 to 2026; the CFTC approved the first US-listed perpetual in May 2026 (`current-state.md`). Coinbase's US "perpetual-style" futures are long-dated futures with funding. Most perp DEXs block US users in their terms.
- **Options**: almost all crypto options volume is on Deribit (bought by Coinbase in 2025) and CME; on-chain options (Derive and others) are small.
- **Basis trade**: buy spot, short the future, earn the difference. The engine behind Ethena and a large share of ETF-era institutional flow.

## 6. Staking, liquid staking, restaking

- **Staking** pays validators for securing a PoS chain; the yield is new issuance plus fees. In real terms it is partly dilution of non-stakers.
- **Liquid staking tokens (LSTs)**: deposit ETH, receive a token that accrues the rewards and can be used elsewhere (Lido stETH, Rocket Pool rETH, Coinbase cbETH; Jito and Marinade on Solana). Risks: the token can trade below its backing when exits are queued; smart-contract and operator risk; concentration of stake in one protocol.
- **Restaking**: pledge already-staked ETH (or LSTs) as security for additional services, called AVSs (data layers, oracles, bridges), accepting additional slashing conditions for additional rewards. EigenLayer (rebranded EigenCloud) created the category; slashing went live in April 2025; Symbiotic and Babylon (for Bitcoin) follow the same idea. **Liquid restaking tokens** (ether.fi eETH, Renzo ezETH, Kelp rsETH) wrap it again.
- Honest read: restaking TVL was driven largely by points and airdrops, AVS fee revenue has been small relative to the capital, and each wrapper layer adds a contract and a bridge that can fail (Kelp's 2026 bridge exploit is in `current-state.md`).

## 7. Yield: where it comes from

Every on-chain yield comes from one or more of six sources. Name the source before believing the number.

| Source | Example | What can go wrong |
|---|---|---|
| Borrowers paying interest | Supplying USDC on Aave | Bad debt if liquidations fail; rate falls when demand falls |
| Trading fees | LP in a pool | Impermanent loss larger than fees |
| Protocol issuance | Staking rewards, liquidity-mining tokens | Paid in a token that is being diluted; ends when emissions end |
| Leverage demand / funding | Basis trades, Ethena | Funding flips negative |
| Real-world interest | Tokenized T-bills | Issuer and custody risk; access restrictions |
| Risk premium | Restaking, insurance underwriting, junior tranches | You are being paid to take a tail risk that has not happened yet |

If none of the six explains it, the source is **unresolved**, not proven fraudulent: it may be a finite marketing budget, or it may be new deposits or a token whose price is the only asset. Treat it as unexplained until the cash flows and how long they can last are documented.

**Structured yield**: Pendle splits a yield-bearing token into a principal token (PT, redeemable at par at maturity, so it trades at a discount: a fixed rate) and a yield token (YT, a leveraged bet on the variable rate or on points). Yearn-style vaults automate strategy switching. Curve's vote-escrow model (lock the token to direct emissions; "bribes" to voters) shaped a whole design era.

## 8. Tokenized real-world assets (RWAs)

A token whose value comes from an off-chain asset held by a legal entity. Sizes in `current-state.md`.

- **Tokenized Treasuries and money-market funds**: BlackRock BUIDL (via Securitize), Franklin Templeton BENJI, Ondo OUSG and USDY, Circle USYC, Superstate, Spiko (EU). The fastest-growing category; used as collateral on exchanges and in DeFi.
- **Private credit**: Figure (home-equity loans on Provenance), Maple, Centrifuge, Apollo's tokenized fund. Much of the reported total is loans recorded on a ledger, not freely tradable tokens.
- **Tokenized stocks**: xStocks (Backed; on Solana and through Kraken since mid-2025), Robinhood's stock tokens for EU users, Ondo Global Markets, Dinari. Most are a claim on an issuer that holds the share, not the share itself; holders usually lack votes and, in some structures, direct rights against the company. The SEC's 2026 exemption order for tokenized-stock venues is in `current-state.md`.
- **Commodities**: tokenized gold (Tether XAUT, Paxos PAXG).
- **What the token is, legally**: always read whether it is a direct fund share, a note issued by a special-purpose vehicle, or a derivative. On-chain transfer does not change the fact that redemption depends on the issuer, a transfer agent and an allow-list.

## 9. Oracles

Contracts cannot see outside their chain; an **oracle** writes outside data on chain.

- **Chainlink**: node operators aggregate many sources and push updates on a deviation threshold or heartbeat. The default for lending markets. Also proof-of-reserves feeds and CCIP.
- **Pyth**: publishers (exchanges, trading firms) sign prices; users pull the latest signed price into their transaction. Dominant on Solana and for perps.
- **RedStone, Chronicle, API3**: alternatives; **TWAP oracles** read a time-weighted price from an on-chain pool (manipulable when liquidity is thin).
- **Optimistic oracles** (UMA): someone asserts an answer, anyone can dispute within a window; used to resolve Polymarket markets.

**Oracle manipulation** is one of the largest causes of DeFi losses: push a thinly traded token's price up, borrow against it, walk away (Mango Markets, October 2022, about $117M; Tectonic 2026 per `current-state.md`). A lending market is exactly as safe as its least liquid collateral and its oracle design.

## 10. Prediction markets

Contracts that pay $1 if an event happens. Price reads as a probability.

- **Polymarket**: conditional tokens on Polygon, USDC collateral, order book, UMA oracle resolution. Offshore-only for US users from its 2022 CFTC settlement until it bought a CFTC-licensed exchange in 2025 and reopened a US venue.
- **Kalshi**: a CFTC-regulated US exchange (not on chain at its core). Won the right to list election contracts in 2024, then expanded into sports, which is the bulk of volume and the subject of the state lawsuits.
- Volumes and the court split are in `current-state.md`.
- Known issues: resolution disputes, thin markets outside headline events, wash trading in volume figures, insider trading with no clear rule against it.

## 11. Launchpads, memecoins, points

- **Bonding-curve launchpads** (pump.fun and imitators): anyone creates a token for almost nothing; price follows a curve until enough is bought to seed a DEX pool. Millions of tokens launched; the overwhelming majority go to zero within days. Revenue goes to the platform and to bots.
- **Memecoins**: tokens with no claim on anything. Price is attention. The January 2025 TRUMP token and the February 2025 LIBRA collapse marked the peak and the hangover.
- **Points programs**: off-chain scores hinting at a future airdrop, used to rent TVL cheaply. Sybil farms dominate; the airdrop usually marks the top of activity.
- **Telegram / terminal trading bots** (Axiom, Photon, Trojan, BONKbot): take roughly 1% per trade and were among the highest-revenue products in crypto during memecoin seasons. They hold or control user keys.

## 12. Risk map

| Risk | What it looks like | Mitigation that actually exists |
|---|---|---|
| Smart-contract bug | Funds drained in one transaction | Audits, time in production, bug bounties, formal verification; none is a guarantee |
| Admin key / upgrade | Team or attacker with the key swaps the code | Timelocks, multisigs with outside signers, immutable contracts |
| Oracle | Bad price causes wrongful liquidations or lets an attacker borrow everything | Conservative collateral lists, caps, redundant feeds |
| Liquidity | Cannot exit at the quoted price | Check pool depth against position size |
| Depeg | A "dollar" or staked token trades below par | Know the redemption path |
| Composability | Protocol A fails because it held protocol B's token | Know what your deposit is lent against |
| Front end | Website or DNS hijacked to serve a draining transaction | Verify what you sign; hardware wallet with clear signing |
| Governance | Token holders or a whale pass a malicious proposal | Timelocks, quorum design |
| Custodial / legal | Issuer freezes, regulator blocks, protocol geoblocks | None on chain |
| Operational | Wrong chain, wrong address, lost key | Process (see `wallets-keys-security.md`) |

Insurance exists (Nexus Mutual and others) but capacity is small and exclusions are many.

## 13. Reading DeFi numbers without being fooled

- **TVL** is assets deposited, priced today. It falls when prices fall with no one leaving, double counts when one protocol's receipt token is deposited in another, and is cheaply inflated by incentives. It measures deposits, not usage or safety.
- **Fees** are what users paid; **revenue** is the part the protocol keeps; **earnings** subtract token incentives. A protocol can have large fees and negative earnings.
- **Volume** is easy to wash on venues with zero or rebated fees. Compare volume to open interest and to fees.
- **APY** quoted in a reward token is a price forecast. Separate base yield from incentives.
- **"Audited"** means someone reviewed a specific commit. Check the date, the scope, and whether the code changed since.
- **Active addresses** are not people.
- Sources: DefiLlama (TVL, fees, yields, hacks, stablecoins; free API), Token Terminal, Artemis, Dune dashboards, the protocol's own contracts. Details in `data-and-dev.md`.
