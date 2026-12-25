# Wallets, keys and security

Evidence grade: key standards (BIP-32/39/44) and attack mechanics are stable. Incident figures are from public post-mortems and chain-analysis reports as the author knew them to mid-2026; 2026 incidents are in `current-state.md` and are single-source there.

Standing limits for an agent using this file: it never enters a password, seed phrase or verification code, never connects a wallet, never signs or sends. Everything here is knowledge for reading, teaching and evaluating.

## Contents
1. Keys, seed phrases, derivation
2. The custody spectrum
3. Wallet types and what each protects against
4. Backups and inheritance
5. What a signature can do
6. How people actually lose money (ranked)
7. Smart-contract bug classes
8. Landmark failures
9. Tracing, privacy and freezing
10. Checklists
11. After a compromise

---

## 1. Keys, seed phrases, derivation

- A **private key** is a 256-bit number. The **public key** is computed from it; the **address** from the public key. One way only.
- A **seed phrase** (BIP-39) encodes 128 to 256 bits of randomness as 12, 15, 18, 21 or 24 words (12 and 24 are the common ones) from a fixed 2,048-word list, with a checksum in the last word. From the phrase (plus an optional **passphrase**, the "25th word") a 512-bit seed is derived.
- **The words alone do not guarantee recovery.** Restoring also needs: the passphrase if one was set (a different passphrase gives a different, valid, empty-looking wallet, with no error); the derivation path and script type the wallet used; and, for multisig or a smart account, the other signers and the wallet's policy (the descriptor or account configuration). Record all of them with the backup. Nobody legitimate ever asks for recovery material, and this session never requests it.
- **HD wallets** (BIP-32) derive an unlimited tree of keys from that one seed. The **derivation path** says which branch: `m/44'/60'/0'/0/0` is the first Ethereum account, `m/84'/0'/0'/0/0` the first Bitcoin native-SegWit address, `m/44'/501'/0'/0'` Solana.
- So for a plain single-signer wallet with no passphrase: **one phrase restores every account on every chain** that wallet derives, and whoever sees the phrase owns all of it, forever, with no login, no alert and no reversal. With a passphrase set, the words alone restore a different, empty wallet (the line above); with multisig or a smart account, one phrase is one signer, not the funds. Treat an exposed phrase as compromised either way: a passphrase can be guessed offline.
- The same phrase in a different wallet app may show different addresses because the app uses a different path. Funds are not lost; the path is wrong.
- A passphrase creates a completely different wallet from the same words. Forgetting it is the same as losing the seed.
- **Randomness is the whole game.** A phrase is only secure if it was generated from real entropy on a trusted device. Weak generators have emptied wallets repeatedly (section 8).

## 2. The custody spectrum

| Arrangement | Who can move the coins | Main risk |
|---|---|---|
| Exchange / broker account | The exchange | Exchange failure, hack, freeze, account takeover |
| ETF share | The fund's custodian | You own a security, not the coins; market-hours liquidity |
| Hot wallet (phone or browser extension) | Whoever has the phrase (plus the passphrase, if one was set) or the unlocked device | Malware, phishing, signing something bad |
| Hardware wallet | Whoever has the device plus PIN, or the phrase (plus the passphrase, if one was set) | Phrase exposure, blind signing, supply chain |
| Multisig (m-of-n) | Any m of n key holders | Coordination; all signers tricked the same way |
| MPC / threshold wallet | Enough key-share holders acting together | Depends entirely on who holds the shares |
| Smart-contract account | Whatever its code says (passkey, guardians, limits) | Contract bug; malicious upgrade or delegation |
| Institutional custodian | The custodian under contract | Counterparty; legal segregation |

"Not your keys, not your coins" is true and incomplete: self-custody moves the risk from a company failing to you making one mistake. Most individual losses today come from self-custody errors and scams, not exchange collapses.

## 3. Wallet types and what each protects against

- **Browser and mobile wallets** (MetaMask, Rabby, Phantom, Coinbase Wallet, Trust): keys encrypted on a general-purpose device. Convenient; exposed to malware and to whatever you approve. Rabby and others simulate the transaction and show balance changes before you sign, which is the single most useful protective feature for ordinary use.
- **Hardware wallets** (Ledger, Trezor, Coldcard, BitBox, Keystone, Jade, Tangem): the key stays inside a dedicated device that signs after a physical confirmation. Defeats remote malware stealing the key. Does **not** defeat approving a malicious transaction, revealing the phrase, or a tampered device. Buy from the maker only; a pre-initialised device or a card with a "recovery phrase already filled in" is theft in progress.
- **Air-gapped signing**: the signer never touches a network; transactions cross by QR code or SD card (PSBT on Bitcoin).
- **Multisig**: Safe on EVM chains (the standard for treasuries); on Bitcoin, native script multisig with Sparrow, Nunchuk, or assisted services (Unchained, Casa). Removes single points of failure. Does not help if every signer is shown the same falsified screen (Bybit, section 8).
- **MPC / TSS**: the key is never assembled; parties jointly compute a signature. Used by institutions (Fireblocks, Coinbase Prime) and by consumer "seedless" wallets. Looks like a single signature on chain, so policy is enforced off chain by the provider.
- **Smart accounts and passkeys**: sign with a device passkey (the P-256 curve, verifiable on Ethereum since Fusaka), recover through guardians, set spending limits and session keys. Background in `ethereum-evm.md` section 9.
- **Embedded wallets** (Privy, Dynamic, Turnkey, Coinbase): an app creates a wallet behind an email login, with the key split or held in a secure enclave. The provider's design decides whether it is custodial in substance.

## 4. Backups and inheritance

- Write the phrase on paper or stamp it in steel. Never photograph it, type it, email it, store it in a cloud note or password manager synced to a phone, or say it aloud to "support".
- Test recovery once, on the device, before funding.
- Split schemes: **Shamir backup** (SLIP-39: any k of n shares rebuild the seed) or multisig with keys in different places. Cutting a 24-word phrase in half by hand is not safe splitting.
- **Inheritance** is the unsolved everyday problem: heirs need to know assets exist, where the keys are, and how to use them, without being able to take them early. Options are a sealed letter of instruction with an attorney, multisig with a family member and a service as key holders, or time-locked contracts. Estate valuation at date of death needs a price and balance snapshot. The legal and tax side belongs to an attorney and a tax professional.

## 5. What a signature can do

Wallets sign two different things, and confusing them is how most drains happen.

1. **A transaction**: costs gas, does something now.
2. **An off-chain message**: free, looks harmless, and can be a binding authorisation someone else submits later.

Dangerous authorisations:
- **`approve`** (ERC-20): lets a contract take your token up to an amount, often unlimited, until revoked. A later exploit of that contract, or a phishing contract, uses it.
- **`setApprovalForAll`** (NFTs): one signature, a whole collection.
- **`permit` / Permit2 signatures**: approval by off-chain signature. No transaction appears in your history until the thief uses it.
- **Marketplace orders** (Seaport and similar): a signed "sell for 0" listing.
- **EIP-7702 delegation**: makes your account run a contract's code. A malicious delegate has complete control. Wallets should only offer vetted delegates.
- **Solana**: a transaction that reassigns account ownership or sets a token delegate; a "simulation" that looks clean because the malicious contract behaves differently when simulated.
- **Blind signing**: the device shows only a hash because it cannot decode the call. You are trusting the computer screen completely.

Rule: if you cannot read what a signature authorises in plain terms, it is not safe to sign. A site asking for a signature to "verify", "claim", "sync" or "fix" a wallet is the standard opening of a drain.

Revoking: revoke.cash or the explorer's approval checker lists and cancels approvals (each revoke is a transaction). Revoking does not undo a theft; it closes the door.

Four separate things, cleared four separate ways. Treat them separately in any incident:
1. **Key exposure** (the phrase or private key leaked). Nothing on that address is fixable; revoking is pointless because the thief can sign anything. Move to a new key.
2. **On-chain allowance** (`approve`, `setApprovalForAll`). Cleared by a revoke transaction per token and spender, per chain.
3. **Signed but unused permission** (an ERC-2612 `permit`, a Permit2 signature, a signed marketplace order). It stays valid until its deadline passes or its nonce is used or invalidated; it does not show in an allowance list until used. Clearing means invalidating the nonce or cancelling the order with the protocol.
4. **EIP-7702 delegation** (the account runs a contract's code). Separate from all of the above; it persists until the account signs a new authorisation that replaces or clears it, it survives a reverted transaction (the delegation is set even if the call inside fails), and an authorisation signed with chain ID 0 is valid on every chain.

A failed or reverted transaction on the receipt does not show the account is clean.

## 6. How people actually lose money (ranked by frequency for individuals)

1. **Investment and romance scams ("pig butchering")**: a long-game contact, a fake trading platform showing fake profits, deposits that never come out. The largest category by dollars in FBI figures (billions a year). No technical flaw involved.
2. **Phishing and drainers**: fake airdrop or mint sites, sponsored search ads above the real site, compromised project social accounts, fake "revoke" or "migration" tools. Drainer kits are sold as a service and split proceeds with affiliates.
3. **Seed phrase exposure**: fake support agents, fake wallet apps and browser extensions, phrase typed into a website, phrase in cloud photos or notes, clipboard and info-stealer malware.
4. **Address poisoning**: the attacker sends a zero-value or dust transfer from a look-alike address (same first and last characters) so that you copy it from your history next time. Single losses in the tens of millions have happened this way. Verify the whole address, or use an address book.
5. **Impersonation and recovery scams**: fake exchange staff, fake law enforcement, and "fund recovery" firms that charge up front to recover losses from scam number 1. Recovery services found by search or that contact you are, as a rule, the second scam.
6. **Fake jobs and malicious repos**: a "recruiter" sends a coding test or a meeting link that installs malware. The main North Korean method against developers and crypto employees.
7. **SIM swaps and account takeover**: phone number ported, SMS codes intercepted, exchange account drained. Use app or hardware-key 2FA, never SMS.
8. **Exchange or platform failure**: see section 8.
9. **Physical coercion ("wrench attacks")**: kidnappings and home invasions of known holders rose sharply from 2024, helped by leaked customer databases (Ledger 2020, Coinbase 2025). Not talking about holdings is a security control.
10. **Self-inflicted**: wrong network, missing memo, lost phrase, forgotten passphrase.

For organisations the order differs: **private-key and signing-infrastructure compromise** is the largest category by dollars, mostly attributed to North Korea's Lazarus Group, then smart-contract exploits, then insider and front-end attacks.

## 7. Smart-contract bug classes

| Class | What happens | Example |
|---|---|---|
| Access control | A privileged function anyone can call, or an unprotected initializer | Parity multisig library (2017, about $150M frozen forever) |
| Reentrancy | External call before state update lets the callee re-enter | The DAO (2016); Curve pools via a Vyper compiler bug (July 2023, about $70M) |
| Oracle / price manipulation | Thin market price used as truth | Mango Markets (2022, about $117M) |
| Logic and accounting errors | Wrong maths in share or reward calculation | Euler (March 2023, $197M, returned) |
| Rounding / precision | Tiny rounding errors compounded in a loop | Balancer v2 (November 2025, over $100M) |
| Flash-loan-assisted | Not a bug class itself: unlimited capital that makes the others exploitable | Many |
| Signature issues | Replay across chains or contracts, missing nonce, malleability | Various bridges |
| Upgradeability | Uninitialised implementation; storage collision; malicious upgrade by a stolen admin key | Many; the admin-key variant is the most common "DeFi hack" |
| Cross-chain verification | Forged or unverified messages | Wormhole, Nomad, Ronin (table in `scaling-interop.md`) |
| Governance | Buy or borrow votes, pass a draining proposal | Beanstalk (2022, about $182M) |
| Front end / supply chain | The contracts are fine; the website or a JavaScript dependency is replaced | BadgerDAO (2021, $120M); Ledger Connect Kit (December 2023); npm package compromises (September 2025) |
| Denial of service / griefing | Funds stuck rather than stolen | Various |

Defence in depth for a protocol: audits by more than one firm, fuzzing and invariant tests, formal verification of core maths, a bug bounty sized to the value at risk (Immunefi), timelocks, caps and rate limits, monitoring with the ability to pause, and an incident plan (SEAL 911 is the volunteer emergency response group).

## 8. Landmark failures

| When | What | Size | Cause in one line |
|---|---|---|---|
| 2014 | Mt. Gox | 850,000 BTC | Years of hot-wallet theft and missing controls; creditors repaid from 2024 |
| 2016 | The DAO | 3.6M ETH | Reentrancy; led to the Ethereum / Ethereum Classic split |
| 2016 | Bitfinex | 120,000 BTC | Multisig set-up compromised; most recovered by the US in 2022 |
| 2018 | Coincheck | $530M | Hot wallet, single key |
| May 2022 | Terra / UST | about $40B | Algorithmic stablecoin death spiral |
| 2022 | Celsius, Voyager, Three Arrows, BlockFi | Tens of billions | Unsecured lending and leverage unwinding after Terra |
| Nov 2022 | FTX | about $8B customer shortfall | Fraud: customer deposits lent to the founder's trading firm; customers were eventually repaid in dollars at bankruptcy-date prices |
| 2022 | Ronin, Wormhole, Nomad, BNB Bridge | over $1.7B combined | Bridges |
| 2022 | Wintermute | $160M | Vanity-address tool (Profanity) generated weak keys |
| 2023 | Libbitcoin "Milk Sad"; Trust Wallet extension | Millions | Weak random number generation |
| 2024 | DMM Bitcoin; WazirX | $305M; $235M | Signing process compromised |
| Oct 2024 | Radiant | $50M | Developer devices compromised; signers shown false data |
| **Feb 2025** | **Bybit** | **about $1.46B** | A developer machine at Safe's front-end provider was compromised; the signing interface showed a routine transfer while signers approved a contract change. Largest theft on record at the time. Attributed to Lazarus. |
| May 2025 | Cetus (Sui) | $223M | Maths overflow in a shared library; most frozen by validators |
| May 2025 | Coinbase | Customer data of about 70,000 | Bribed overseas support contractors; used for social-engineering and physical targeting |
| Oct 2025 | 10 October liquidations | about $19B positions closed | Leverage, thin books, exchange pricing of collateral |
| Nov 2025 | Balancer; Stream Finance | over $100M; about $93M | Rounding exploit; opaque off-chain strategy losses |
| 2026 | Binance, Bitget, Liquid, KelpDAO, Drift, Coldcard, Ledger reseller | See `current-state.md` | Single-source rows; verify before quoting |

Yearly totals (Chainalysis, approximate): 2022 about $3.7B, 2023 about $1.7B, 2024 about $2.2B, 2025 about $3.4B as first reported (the December 2026 report restates it as $4.34B), 2026 over $10B.

Patterns across the table: the contract code is less and less often the weak point; the people and machines around the keys are. Multisig does not help when every signer trusts the same screen. Hardware and wallet software are themselves supply chains.

## 9. Tracing, privacy and freezing

- Public chains are permanent public records. Firms (Chainalysis, TRM Labs, Elliptic) and open tools (Arkham, Nansen, Breadcrumbs, the explorers) cluster addresses and attach names where an exchange or a public post links one.
- **Tracing is usually possible; recovery usually is not.** Recovery happens when funds reach a regulated exchange or a freezable stablecoin and law enforcement or the issuer acts quickly. Tether and Circle freeze addresses; some chains' validators have frozen or reversed (BNB, Sui, Cronos).
- **Mixers and privacy tools**: Tornado Cash (sanctioned August 2022; a US appeals court ruled in November 2024 that its immutable contracts were not sanctionable property, and the designation was lifted in March 2025), Railgun, Privacy Pools, CoinJoin on Bitcoin, Monero and Zcash. Developer prosecutions (Storm, Samourai) are in `current-state.md`.
- Laundering routes after large hacks: swap to ETH or BTC, cross-chain through non-KYC bridges and THORChain-style swaps, peel through thousands of addresses, cash out through OTC brokers.

## 10. Checklists

**Set-up**
- Hardware wallet from the maker; initialise it yourself; phrase on paper or steel only.
- Separate a savings wallet (never connects to anything) from a spending wallet (small balance, connects to sites).
- App-based or hardware-key 2FA on every exchange; withdrawal address allow-listing with a delay; unique email.

**Before signing**
- Did I come to this site from my own bookmark?
- Does the wallet's simulation show only the balance changes I expect?
- Is this an approval or a permit? For how much, to which contract?
- Does the hardware device show the same destination and amount as the screen?
- Urgency, a "claim", or a support agent are each enough reason to stop.

**Before sending**
- Whole address checked, not the ends. Right network. Memo or tag if the chain uses one.
- Test amount first when it matters.

**Hygiene**
- Review and revoke approvals now and then.
- Keep holdings private.
- Treat unexpected tokens and NFTs in a wallet as bait; do not interact.

## 11. After a compromise

1. Assume the key is burned. Move what is left to a new wallet generated on a clean device (attackers run sweeper bots that take incoming gas, so this can need care or a private-transaction rescue service such as Flashbots Protect; SEAL 911 handles protocol-level emergencies).
2. If the key itself may be exposed, revoking does not secure the address: move what can be moved and abandon it. If only a permission was given, clear each kind (section 5): on-chain allowances, unused signed permits and orders, and any EIP-7702 delegation, on every chain used.
3. Record every transaction hash, address, time and screenshot.
4. Report: FBI IC3 (ic3.gov), FTC, the exchange where funds landed if identifiable, local police for a report number; Chainabuse for public flagging.
5. Expect contact from "recovery" services. Do not pay them.
6. Losses may have tax consequences (theft and casualty rules changed in 2018 and are narrow): ask a tax professional.
