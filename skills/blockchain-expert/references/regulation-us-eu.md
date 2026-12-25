# Regulation: United States first, then EU, UK and others

**This is reference, not legal advice.** It exists so a question gets framed correctly and the right statute or agency gets looked up. Anything you would act on (a product, a filing, a tax position) goes to a licensed professional.

Evidence grade: the structure (who regulates what, the tests, the history to mid-2026) is from statutes, agency releases and court opinions as the author knew them. **Where things stood on 2026-12-24 is in `current-state.md` sections 10 to 12**, each row labelled by how it was checked. Law here moves monthly; check a primary source before quoting a status.

## Contents
1. Who regulates what in the US
2. Is a token a security: the Howey test and how it has been applied
3. Timeline 2013 to 2026
4. Stablecoins: the GENIUS Act
5. Market structure: what is and is not law
6. Money transmission and FinCEN
7. Sanctions (OFAC)
8. Developer and software liability
9. Tax (pointer)
10. States
11. European Union
12. United Kingdom and others
13. The lines that trigger licensing, for a one-person software seller
14. Where to read the primary sources

---

## 1. Who regulates what in the US

| Agency | Reach | Typical tools |
|---|---|---|
| **SEC** | Securities: offerings, exchanges, brokers, funds, public companies | Registration requirements, enforcement, exemptive orders, ETF approvals |
| **CFTC** | Commodities and derivatives: futures, swaps, perpetuals, event contracts; anti-fraud authority over spot commodity markets | Exchange and clearing registration, enforcement |
| **FinCEN** (Treasury) | Bank Secrecy Act: money services businesses, anti-money-laundering programs, suspicious activity reports | MSB registration, guidance, penalties |
| **OFAC** (Treasury) | Sanctions; strict liability for US persons | Designations (including wallet addresses), penalties |
| **IRS** | Tax: property treatment, broker reporting | Notices, revenue rulings, Form 1099-DA |
| **OCC, Federal Reserve, FDIC, NCUA** | Banks and credit unions; stablecoin issuers under the GENIUS Act; charters | Charters, supervision, rules |
| **DOJ** | Criminal law: fraud, money laundering, unlicensed money transmitting (18 USC 1960), sanctions evasion | Prosecution |
| **FTC, CFPB** | Consumer protection, unfair or deceptive practices | Enforcement |
| **States** | Money transmitter licences, securities ("blue sky") law, consumer law; New York BitLicense, California DFAL | Licensing, attorney-general actions |

There is no single crypto regulator. The same product can touch four of these.

## 2. Is a token a security

**Howey test** (SEC v. W.J. Howey Co., 1946): an investment contract exists when there is (1) an investment of money (2) in a common enterprise (3) with a reasonable expectation of profits (4) derived from the efforts of others. The test looks at the transaction and its economic reality, not the label or the technology.

How it has played out:
- **2017 DAO Report**: the SEC said tokens can be securities.
- **2018**: an SEC official's speech treated bitcoin and (then) ether as not securities because no central party's efforts drove them. A speech, not a rule.
- **2019 framework** and years of enforcement (Kik, Telegram, LBRY): token sales to fund development were generally found to be securities offerings.
- **SEC v. Ripple (July 2023)**: sales to institutions were investment contracts; blind sales on exchanges to the public were not; the token itself is not inherently a security. The case ended in 2025 with the ruling intact.
- **SEC v. Terraform (2023)** declined to follow Ripple's distinction. District courts split.
- **Coinbase, Binance, Kraken cases** (2023): dismissed or dropped in early 2025 after the change of administration. The SEC's Crypto Task Force then issued staff statements that memecoins, proof-of-work mining, certain stablecoins and protocol staking are generally outside securities law (staff views, not binding).
- **2026**: a joint SEC and CFTC interpretation sorting tokens into categories took effect in March 2026 and names specific assets as digital commodities; a formal exemption and safe-harbor rule is only proposed (`current-state.md`).

Practical reading: what is being sold, how it is marketed, and whether buyers rely on a team for profit still decide the question. Issuing a token is the single act most likely to create securities exposure.

## 3. Timeline 2013 to 2026

| Year | Event |
|---|---|
| 2013 | FinCEN guidance: exchangers and administrators of virtual currency are money transmitters; users are not. |
| 2014 | IRS Notice 2014-21: crypto is property for tax. Mt. Gox fails. |
| 2015 | New York BitLicense. CFTC calls bitcoin a commodity (Coinflip). |
| 2017 | SEC DAO Report; ICO boom; CME bitcoin futures. |
| 2019 | FinCEN's consolidated guidance (non-custodial wallet software and multisig providers who cannot act alone are generally not money transmitters). SEC framework for digital assets. |
| 2020 | OCC lets national banks custody crypto. SEC sues Ripple. |
| 2021 | Infrastructure Act adds crypto "broker" reporting. First US bitcoin futures ETF. China bans mining and trading. |
| 2022 | Terra, Celsius, FTX. Tornado Cash sanctioned (August). SEC accounting bulletin SAB 121 discourages bank custody. |
| 2023 | SEC sues Coinbase and Binance. Ripple ruling. Binance pleads guilty and pays $4.3B (November). Banking pressure on crypto firms ("Operation Choke Point 2.0" in industry terms). FASB fair-value accounting rule (ASU 2023-08). |
| 2024 | Spot bitcoin ETFs approved (January), spot ether ETFs (July). FIT21 passes the House only. Appeals court holds Tornado Cash's immutable contracts are not sanctionable property (Van Loon, November). IRS final broker rules. |
| 2025 | New administration: SAB 121 rescinded; SEC Crypto Task Force; major cases dropped; executive order creating a strategic bitcoin reserve from forfeited coins; DOJ disbands its crypto enforcement unit and says it will not regulate by prosecution; Congress repeals the IRS DeFi broker rule; **GENIUS Act signed 18 July 2025**; CLARITY Act passes the House; Tornado Cash delisted; Roman Storm convicted on one count; Samourai developers sentenced; generic ETF listing standards; SEC and CFTC begin joint work. |
| 2026 | Joint token interpretation effective; GENIUS implementing rules finalised agency by agency; CLARITY fails cloture in the Senate; first US-listed perpetual; California DFAL in force; EU MiCA transition ends. Details and labels: `current-state.md`. |

## 4. Stablecoins: the GENIUS Act

The first federal crypto statute (Pub. L. 119-27). Core terms as enacted:
- Only a **permitted payment stablecoin issuer** may issue a payment stablecoin to US persons: a bank subsidiary, a federally licensed non-bank (OCC), or a state-licensed issuer under a substantially similar state regime (state path up to $10B outstanding, above which the issuer moves to federal oversight unless it obtains a waiver). Two separate prohibitions: section 3(a) covers **issuing** in the US; section 3(b) covers service providers **offering or selling** a non-permitted stablecoin, on its own three-year clock with exceptions (a second reviewer's read of the source, 2026-12-24; not re-opened by the author).
- **Reserves 1:1** in cash, insured deposits, short Treasuries, Treasury-backed repos and similar; monthly public reserve reports with executive certification; no rehypothecation, apart from narrow statutory exceptions.
- **No interest or yield paid by the issuer to holders.** (Rewards paid by exchanges and affiliates are the contested edge.)
- Issuers are financial institutions under the Bank Secrecy Act and must be able to **freeze and seize** on lawful order.
- A payment stablecoin from a permitted issuer is **not a security or a commodity**.
- Holders have priority in the issuer's insolvency.
- Foreign issuers need a comparable home regime and US registration to be offered here.
- Effective the earlier of 18 months after enactment (18 Jan 2027, the backstop in section 20) or 120 days after the regulators' final rules; status in `current-state.md`.

What it does not cover: yield-bearing tokens, tokenized deposits, algorithmic designs (a study was ordered), and DeFi.

## 5. Market structure: what is and is not law

There is still **no enacted federal statute** dividing SEC and CFTC authority over non-stablecoin tokens or defining when a token stops being a security. FIT21 (2024) and the CLARITY Act (2025) passed the House only. The contested points have been: the test for a "mature" or decentralised network, CFTC authority over spot markets, DeFi and developer carve-outs, stablecoin yield through affiliates, and conflict-of-interest provisions. Until a bill is signed, the operating reality is agency interpretation, exemptive orders and no-action positions, which a later administration can reverse.

## 6. Money transmission and FinCEN

The line that matters most for anyone building a product.

- A **money transmitter** accepts currency or value that substitutes for currency from one person and transmits it to another person or location. That triggers federal MSB registration (anti-money-laundering program, reporting, recordkeeping) and **state licences**, state by state, with bonding and net-worth requirements. Operating without them is a federal crime (18 USC 1960).
- **2019 FinCEN guidance** (FIN-2019-G001), still posted: what matters is what the business does, not what it calls itself.
  - Hosted (custodial) wallet providers: money transmitters.
  - Unhosted wallet **software** providers: not money transmitters, because the user controls the value.
  - Multisig providers whose role is limited to validating with one key and who cannot move funds alone: generally not. The same provider combined with other services that accept and transmit value can be (section 4.2 of the guidance).
  - These are review triggers, not outcomes. The answer turns on actual control, the path the funds take, what else the business does, and exemptions; and federal guidance does not settle any state's licence requirement.
  - DApp operators and kiosks that accept and transmit value: money transmitters.
  - Anonymising *services* that accept and retransmit: money transmitters; anonymising *software* suppliers: not.
  - Miners, node operators and developers who only supply code: not.
- This is guidance, not statute, and prosecutors have argued for a broader reading of 18 USC 1960 (section 8).
- **Travel Rule**: transmitters must pass originator and beneficiary information for transfers of $3,000 or more.
- Payment-processor and agent exemptions exist and are narrow.

## 7. Sanctions (OFAC)

- Applies to every US person and anyone causing a US person to violate. **Strict liability**: intent is not required for civil penalties.
- OFAC lists wallet addresses; dealing with a listed address or a comprehensively sanctioned country (Iran, North Korea, Cuba, Syria, Crimea and other regions) is prohibited.
- Software companies have been penalised without touching funds: a non-custodial wallet maker is reported to have paid a seven-figure settlement over support to users in a sanctioned country (second-hand; not re-opened by the author).
- Tornado Cash: designated August 2022; the Fifth Circuit held in November 2024 that immutable smart contracts are not "property" that can be blocked; delisted March 2025.
- Practical consequence for any product with users: geo and sanctions screening is part of the cost of business even for read-only tools that are sold.

## 8. Developer and software liability

No statute protects publishing non-custodial code. Where the cases stood to mid-2026:
- **Tornado Cash (Roman Storm)**: convicted August 2025 of conspiracy to operate an unlicensed money transmitting business; the jury did not reach a verdict on money laundering and acquitted or hung on sanctions. Later steps in `current-state.md`.
- **Samourai Wallet**: developers of a non-custodial mixing wallet pleaded guilty to the same charge; multi-year sentences (November 2025).
- **DOJ policy statements (2025)**: a memo ending "regulation by prosecution" and a speech saying new 1960 charges would not be brought against truly decentralised, non-custodial software absent criminal intent. Policy, revocable, and not binding on states or private plaintiffs.
- **CFTC v. Ooki DAO**, **Samuels v. Lido DAO**: token-holder liability as members of an unincorporated association or partnership (`tokens-nfts-daos.md`).
- **Uniswap class action**: dismissed; the court declined to hold the developer liable for scam tokens traded by third parties on the protocol (affirmed in part 2025).
- **Keep Your Coins / Blockchain Regulatory Certainty Act** style protections have been proposed repeatedly and not enacted.

The pattern in who got charged: operating a service with knowledge that criminal proceeds were flowing through it, taking fees from it, and marketing toward anonymity. Read-only tools that never route value sit far from those facts, but "far from" is an attorney's call, not this file's.

## 9. Tax (pointer)

A tax professional answers these for your facts. Anchors only:
- Crypto is **property** (Notice 2014-21): every sale, swap or spend is a taxable disposition; income when received for work, mining or staking (Rev. Rul. 2023-14: when the taxpayer gains dominion and control).
- **Form 1099-DA** broker reporting phases in from 2025 transactions; custodial brokers only after Congress repealed the DeFi broker rule.
- Wallet-by-wallet basis tracking since 2025 (Rev. Proc. 2024-28).
- **The wash-sale rule (26 USC 1091) is not applied to ordinary crypto held as property**; bills to extend it are pending (`current-state.md`). It **does** apply to tokenized securities: a tokenized stock is still a security, and Form 1099-DA has a box for the disallowed loss. Classify the asset first.
- Regulated futures on CFTC exchanges fall under section 1256 (60/40, mark to market).
- Airdrops and hard forks: income at receipt when the taxpayer has control (Rev. Rul. 2019-24).
- NFTs may be collectibles (Notice 2023-27).

## 10. States

- **Money transmitter licences**: 49 states plus territories, each separate; the Money Transmission Modernization Act model law is being adopted unevenly.
- **New York**: BitLicense (2015) and limited-purpose trust charters; the strictest gate.
- **California**: Digital Financial Assets Law, licensing in force 2026.
- **Wyoming**: special-purpose depository institutions, DAO LLC and DUNA statutes, a state stable token.
- **Texas, New Hampshire, Arizona**: state bitcoin reserve laws (2025).
- State securities regulators and attorneys general bring their own cases; several states restrict or ban crypto kiosks.

## 11. European Union

- **MiCA** (Markets in Crypto-Assets Regulation): one licence passported across the EU. Stablecoin rules (asset-referenced tokens and e-money tokens) applied from 30 June 2024; rules for **crypto-asset service providers (CASPs)** from 30 December 2024, with national transition periods that have now ended (`current-state.md`). Besides a CASP authorisation (Article 59), eligible financial institutions such as banks and investment firms can provide the services by notification (Article 60).
  - Issuers of other tokens publish a **white paper** in a set format and are liable for it.
  - E-money tokens need an e-money or bank licence, full reserves, redemption at par, **no interest**. Non-compliant stablecoins (notably USDT) were delisted for EU users by major exchanges.
  - Fully decentralised services with no intermediary and unique NFTs are outside scope in the text; where the edge lies is unsettled.
- **Transfer of Funds Regulation** (EU 2023/1113): originator and beneficiary information travels with every crypto transfer that involves a crypto-asset service provider, with no minimum. Transfers between two people with no provider involved are outside it. Separately, a provider dealing with a self-hosted address above EUR 1,000 must take extra steps to check its customer controls that address (a second reviewer's read of the source, 2026-12-24; not re-opened by the author).
- **DAC8**: tax reporting by crypto providers to EU tax authorities (aligned with the OECD's CARF).
- **AMLR** (from 2027): bans anonymous accounts and privacy-coin handling by providers.
- **DORA**: operational-resilience rules for financial entities including CASPs.
- **GDPR** applies to personal data, and immutable ledgers sit awkwardly with erasure rights.

## 12. United Kingdom and others

- **UK**: crypto firms register with the FCA for anti-money-laundering; financial promotions rules since October 2023 (risk warnings, cooling-off); a full authorisation regime legislated with a start date in `current-state.md`; retail access to crypto exchange-traded notes reopened in 2025.
- **Switzerland**: FINMA token categories, DLT Act; Zug and Lugano as hubs.
- **Singapore**: Payment Services Act licences; tightened in 2025 against firms serving only overseas clients.
- **Hong Kong**: exchange licensing and a stablecoin ordinance (2025).
- **UAE**: Dubai's VARA and Abu Dhabi's ADGM regimes.
- **Japan**: early, strict exchange regulation; stablecoins through banks and trust companies.
- **South Korea**: user-protection act (2024), stablecoin legislation under debate.
- **China**: trading and mining banned (2021); the state's digital yuan continues.
- **El Salvador**: bitcoin legal tender 2021, rolled back to voluntary in January 2025 under an IMF programme.
- **Global standards**: FATF's Recommendation 15 and travel rule; the OECD's Crypto-Asset Reporting Framework (exchanges of tax data beginning 2027 in many countries); Basel bank capital rules for crypto exposures.

## 13. The lines that trigger licensing, for a one-person software seller

A pattern to check an idea against, not a ruling. Each "yes" below is a **review trigger**: the right-hand column names the body of law an attorney would look at, not a conclusion that a licence is required. Exemptions, the actual flow of funds and each state's own rules decide that.

| Question | If yes |
|---|---|
| Does it ever **hold** customer crypto or keys, even briefly? | Custody: money transmission, state licences, possibly trust or broker rules. |
| Does it **receive value from one person and pass it to another**? | Money transmission. |
| Does it **exchange** one asset for another for customers, or route their orders for a fee? | Money transmission and possibly broker or exchange registration. |
| Does it **issue** a token, points convertible to value, or a stablecoin? | Securities law, GENIUS Act, state law. |
| Does it tell people **what to buy, sell or hold**, or manage money? | Investment adviser or commodity trading adviser rules. |
| Does it promise a **valuation, appraisal, tax result or admissibility**? | Professional-practice and penalty rules. |
| Does it **prepare tax figures** for a fee? | Preparer rules and data-use restrictions. |
| Does it take **paid entries for a prize**? | Gambling and sweepstakes law. |
| Does it **trace stolen property** for victims? | State private-investigator laws (they vary by state; check your own). |
| Does it have **users abroad or in sanctioned places**? | OFAC screening; EU and UK consumer and data rules. |
| Does it handle **personal data**? | Privacy law; any change to what data is collected should trigger a privacy check. |

A product with every answer "no" is: read-only on public data, paid in dollars through an ordinary processor, gives no advice, makes no valuation claim, and holds nothing. Have an attorney review the terms before anything sells.

## 14. Where to read the primary sources

- Statutes and public laws: govinfo.gov (congress.gov and federalregister.gov have blocked automated reads; leave a block alone).
- SEC: sec.gov (releases, staff statements, Crypto Task Force page, EDGAR). CFTC: cftc.gov.
- FinCEN: fincen.gov (FIN-2013-G001, FIN-2019-G001). OFAC: ofac.treasury.gov, including the sanctions search and FAQ.
- IRS: irs.gov/filing/digital-assets.
- OCC, Fed, FDIC rule pages for GENIUS implementation.
- Court opinions: courtlistener.com.
- EU: eur-lex.europa.eu (Regulation 2023/1114 is MiCA), esma.europa.eu, eba.europa.eu. UK: fca.org.uk.
- Trackers worth reading as secondary: law-firm client alerts, the Blockchain Association and Coin Center (advocacy; read as such), DeFi Education Fund.
