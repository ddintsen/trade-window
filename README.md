# Trade Window

**A trade room for two on Gno.land, for swapping things that have no order book (GNOT, GRC20 tokens, NFTs, whole bundles) with someone you do not have to trust.** A Gno realm holds both sides; you approve exactly what is on the table, and the second matching approval moves everything in one transaction. Change one item and every approval resets. It needs Gno because that promise is a few lines of readable code you can open on gno.land.

![Room 1 on Gno.land mainnet after the trade: the maker's 0.02 GNOT and the taker's 0.01 GNOT on the table between two gnomes, marked traded](docs/media/mainnet-room-1.jpg)

*[Room 1](https://tradewindow.xyz/trade/1/) on mainnet, settled on 17 December 2026. Both wallets are our own.*

| At a glance | |
| --- | --- |
| Live app | https://tradewindow.xyz ([how to check it](https://tradewindow.xyz/entry.html), [the same facts as plain text](https://tradewindow.xyz/llms.txt)), [practice with no wallet](https://tradewindow.xyz/practice) |
| Mainnet deployment link | https://gno.land/r/nym-tradewindow001/rooms |
| Mainnet realm paths | `gno.land/r/nym-tradewindow001/rooms` and `gno.land/r/nym-tradewindow001/board` |
| Testnet history (Onyx) | [`rooms`](https://onyx.testnets.gno.land/r/nym-tradewindow001/rooms) and [`board`](https://onyx.testnets.gno.land/r/nym-tradewindow001/board) |
| Demo | [76-second walkthrough](https://tradewindow.xyz/media/trade-window-walkthrough.mp4) of the site, recorded 10 December 2026 in practice rooms ([its words as text](https://tradewindow.xyz/media/trade-window-walkthrough.en.vtt)). Music: "Bossa Antigua" by Kevin MacLeod ([incompetech.com](https://incompetech.com)), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Realm tests | 53 pass (49 rooms, 10 of them attacks, and 4 board): `scripts/gno/test-contracts.sh` |
| On mainnet, 17 December 2026 | [Room 1](https://gno.land/r/nym-tradewindow001/rooms:room/1) opened and settled in 5 transactions, and the board's first [listing](https://gno.land/r/nym-tradewindow001/board:listing/1); all from two of our own wallets, no outside users yet |
| On Onyx, 8 December 2026 | 1 room opened and settled, 7 transactions from 2 test wallets |

[![Tests](https://github.com/ddintsen/trade-window/actions/workflows/tests.yml/badge.svg?branch=hackathon%2Fgnome-tavern-2026)](https://github.com/ddintsen/trade-window/actions/workflows/tests.yml)

[Practice without a wallet](https://tradewindow.xyz/practice) · [Room 1 on mainnet](https://gno.land/r/nym-tradewindow001/rooms:room/1) · [Settlement receipt](https://rpc.gno.land/tx?hash=0xe5982359366ab127d162fea549f471f0af8b93a273fb738ad2c9ce02d9736d3a) · [76-second walkthrough](https://tradewindow.xyz/media/trade-window-walkthrough.mp4) · [Gnome Tavern entry](https://dorahacks.io/build/52030)

## Verify it in one minute

With one command. It needs Node 18 or later, installs nothing and only reads:

```bash
git clone https://github.com/ddintsen/trade-window
cd trade-window
node scripts/check-mainnet.mjs
```

It compares both contracts on mainnet with this repository and follows the first mainnet trade from the two approvals to the payouts. From its output on 17 December 2026:

```text
Code of gno.land/r/nym-tradewindow001
  ok    rooms: 9 files, the same as gno/realms/tradewindow/rooms
  ok    board: 3 files, the same as gno/realms/tradewindow/board

Room 1, the first trade on mainnet, settled 2026-12-17 15:49 UTC
  ok    both sides approved version 3 of the offer, the last one
  ok    one transaction took the second approval and paid both sides:
          block 2350847, 0.0199 GNOT to g1kvef…zk4a
          and 0.00995 GNOT to g1hsxx…fcvy, after a 0.5% fee each

All rooms: 1 opened, 1 settled, 0 cancelled
  ok    no room is open and the contract holds nothing
```

The same by hand:

1. Open [Room 1 in Gnoweb](https://gno.land/r/nym-tradewindow001/rooms:room/1), on mainnet. The realm renders `settled, version 3`.
2. Open its [settlement receipt](https://rpc.gno.land/tx?hash=0xe5982359366ab127d162fea549f471f0af8b93a273fb738ad2c9ce02d9736d3a), block 2,350,847, 17 December 2026. It holds the maker's `Locked` on version 3 and `Settled` with `feeBps=50`. The maker had put in 0.02 GNOT and the taker 0.01 GNOT; after the 0.5% fee on each side the taker received 0.0199 GNOT and the maker 0.00995 GNOT. Both wallets are our own.
3. On the Onyx testnet, [Room 1](https://onyx.testnets.gno.land/r/nym-tradewindow001/rooms:room/1) renders `settled, version 4`. Its [settlement receipt](https://rpc.onyx.testnets.gno.land/tx?hash=0xC01FD8BA64FFB440632CF51D21736152540D5A52876BD58842765F73435A06B6), block 1,435,335, holds the maker's `Locked` on version 4, a WUGNOT transfer of 1.99 to the maker and 0.01 to the treasury, and `Settled` with `feeBps=50`. The [balance table](docs/ONYX-EVIDENCE.md) lists all seven receipts, both wallets before and after, gas, and the taker's 1.0945 GNOT. GNOT moves through the bank module, so it has no transfer event in either receipt.

Onyx room 1 shows why the version matters: the maker locked version 3, then added 0.1 GNOT. The room moved to version 4, the old lock stopped applying, and the swap only happened once both wallets locked version 4.

## The site in pictures

[![The walkthrough film on Trade Window's start page: the headline Both or nothing over the trade window between two gnomes, with the Hold to ready key](docs/media/walkthrough-poster.png)](https://tradewindow.xyz/media/trade-window-walkthrough.mp4)

| A practice room before the trade | The confirmation | The same room after it |
| --- | --- | --- |
| ![Room 1 in practice: you give 10 GNOT, you get 25 wrapped GNOT and Lanterns #7, with the keys Cancel trade and I am ready](docs/media/screen-room.jpg) | ![Complete the trade: you give 10 GNOT and they receive 9.95; you get 30 wrapped GNOT and receive 29.85, and Lanterns #7; the service keeps 0.5% of each coin and token](docs/media/trade-window-walkthrough.png) | ![Room 1 traded: you received 29.85 wrapped GNOT and Lanterns #7 and gave 10 GNOT, after the 0.5% fee](docs/media/screen-room-traded.jpg) |

| Start page | Contract reference | On a phone |
| --- | --- | --- |
| ![Start page: Both or nothing, the gnome across the bridge is ready, keys Hold to ready, Open a room and Practice first](docs/media/screen-home.jpg) | ![Contract reference: where the two realms live and what each call of the rooms realm does](docs/media/screen-contract.jpg) | <img src="docs/media/screen-phone-home.jpg" width="180" alt="Start page on a phone with the Hold to ready key and a tab bar: Play, Rooms, Board, How"> <img src="docs/media/screen-phone-room.jpg" width="180" alt="A practice room on a phone: the scene, You give with Add from your wallet, You get"> |

The screens are the site on 10 December 2026. The rooms shown are practice rooms: balances kept in the browser, nothing signed, nothing sent to a chain.

## How a trade works

1. The maker opens a room and invites one address, or leaves the seat open for whoever has the link. A room can settle for 10 minutes to 7 days.
2. Both sides deposit: GNOT sent with the call, any token from the gno.land GRC20 registry, or NFTs from GRC721 collections registered with the rooms realm, up to eight assets per side. The realm holds the deposits.
3. Every deposit, withdrawal or join raises the room's version by one. Getting ready (the realm's `Lock`) names a version, so a ready mark stops applying as soon as the room changes.
4. When the second side gets ready on the same version, the realm sends each side's deposits to the other in that transaction, less a 0.5% fee on coins and tokens.
5. Before that, either side can withdraw or cancel; after expiry anyone can cancel, and deposits only ever go back to their owners.

```mermaid
sequenceDiagram
    participant M as Maker
    participant R as Rooms realm
    participant T as Taker
    M->>R: Open(taker) — version 1
    M->>R: DepositCoins — version 2
    T->>R: DepositToken — version 3
    M->>R: Lock(3)
    M->>R: DepositCoins — version 4, the lock on 3 stops applying
    T->>R: Lock(4)
    M->>R: Lock(4) settles in this transaction
    R-->>T: maker's basket, less 0.5% on coins and tokens
    R-->>M: taker's basket, less 0.5% on coins and tokens
```

A maker can also name a price: `Offer` turns the room into a standing offer, and whoever sends exactly what it asks completes the trade with one `Fill` transaction. Ordinary rooms take only verified assets; open-market rooms take any registered asset and say so. The admin can pause new activity, set the fee for rooms opened later (at most 1%), move the treasury and verify assets (each counting a day later); it can never move a deposit.

Practice rooms run the same rules in the browser with play balances and a partner who answers, so the whole flow can be tried without a wallet.

## What the realm guarantees

| Guarantee | Where the chain enforces it |
| --- | --- |
| A lock applies only to the version its owner reviewed | [`Lock`](gno/realms/tradewindow/rooms/rooms.gno#L340) refuses any other version; [`bump`](gno/realms/tradewindow/rooms/rooms.gno#L533) raises it on every deposit, withdrawal and join |
| Both baskets move in one transaction | The second matching lock calls [`settle`](gno/realms/tradewindow/rooms/rooms.gno#L369); the room is marked settled before any asset leaves ([line 424](gno/realms/tradewindow/rooms/rooms.gno#L424)) |
| Coins are recorded only when they really arrive | [`DepositCoins`](gno/realms/tradewindow/rooms/rooms.gno#L225) accepts coins only from the signing account; [every other call refuses them](gno/realms/tradewindow/rooms/rooms.gno#L549) |
| Deposits only go back to their owners | [`Cancel`](gno/realms/tradewindow/rooms/rooms.gno#L397) returns each side to its owner; after expiry anyone can call it |
| The admin cannot touch deposits | The admin functions in [`admin.gno`](gno/realms/tradewindow/rooms/admin.gno), [`fee.gno`](gno/realms/tradewindow/rooms/fee.gno) and [`verified.gno`](gno/realms/tradewindow/rooms/verified.gno) pause, set fees for future rooms, move the treasury and verify assets; none of them moves a deposit |
| Settlement work is bounded | At most [eight assets per side](gno/realms/tradewindow/rooms/rooms.gno#L56) |

The threat model and the attacks the tests reproduce are in [docs/SECURITY-REVIEW.md](docs/SECURITY-REVIEW.md). Every exported function and its refusals: [docs/CONTRACT.md](docs/CONTRACT.md).

## Limits today

- On mainnet the deposits are real GNOT and tokens. One trade has settled there, on 17 December 2026, between two of our own wallets.
- Early: one settled trade on mainnet, one on Onyx between two test wallets, and one board listing, ours. No outside users yet (17 December 2026).
- NFT settlement is covered by realm tests and has no on-chain receipt yet.
- One counterparty per room, up to eight assets per side.
- No independent audit; the security review is our own.

## Deployed on mainnet

[Rooms](https://gno.land/r/nym-tradewindow001/rooms) and [board](https://gno.land/r/nym-tradewindow001/board) on chain `gnoland-1`, uploaded on 14 December 2026 in blocks 2,282,943 and 2,282,945: the same sources as the Onyx realms, byte for byte. The published site reads them. Room 1 settled there on 17 December 2026 between two of our own wallets ([receipt](https://rpc.gno.land/tx?hash=0xe5982359366ab127d162fea549f471f0af8b93a273fb738ad2c9ce02d9736d3a), block 2,350,847), and the board holds its first [listing](https://gno.land/r/nym-tradewindow001/board:listing/1), ours.

## Deployed on Onyx

| Realm | Package path | Holds assets |
| --- | --- | --- |
| [Rooms](https://onyx.testnets.gno.land/r/nym-tradewindow001/rooms) | `gno.land/r/nym-tradewindow001/rooms` | Yes: deposits until settlement or cancellation |
| [Board](https://onyx.testnets.gno.land/r/nym-tradewindow001/board) | `gno.land/r/nym-tradewindow001/board` | No: public listings only |

Chain `onyx-1`, RPC `https://rpc.onyx.testnets.gno.land:443`. Room 1 there proves GNOT and GRC20 settlement; NFT settlement is covered by realm tests and has no on-chain receipt yet.

## Repository

| Path | What |
| --- | --- |
| `gno/realms/tradewindow/rooms` | The rooms realm: custody, versions, locks, settlement, offers, fees, verified assets, JSON reads, gnoweb page |
| `gno/realms/tradewindow/board` | The board realm: public listings that hold no assets |
| `apps/web` | The site: Next.js 16, Adena wallet, practice rooms, three.js home and trade scenes |
| `scripts/gno` | Deploy, name registration, realm tests, local end-to-end run |
| `services/backend-go` | Go service that stores private deal requests |

## Run it

```bash
cd apps/web
npm ci
npm run dev
```

Without realm paths in the environment, `/trade` and `/board` say the realms are not live yet, and practice rooms work in full.

## Test it

```bash
scripts/gno/test-contracts.sh          # 49 rooms tests and 4 board tests (gno from the chain/mainnet branch)
scripts/gno/e2e-localnet.sh            # real transactions on a throwaway local chain

cd apps/web
npm run lint && npm run typecheck && npm test && npm run build
npx playwright test e2e/practice.spec.ts
```

`apps/web/e2e/README.md` describes the browser test of a full two-party trade on a local chain.

## Deploy the realms

The owner deploys with their own key; see `docs/deploy-onyx.md`.

```bash
scripts/gno/deploy.sh <your-gnokey-key> <your-g1-address-or-nym-name> onyx
```

The script prints the five `NEXT_PUBLIC_*` values to set for the site.

## Roadmap

2027: OTC classifieds for tokens, NFTs and bundles; an accepted listing that opens a private room with messaging; a pilot with an independent community; then one cross-chain route on testnets. Quarter by quarter, with the evidence each step must produce: [docs/ROADMAP.md](docs/ROADMAP.md).

## About this repository

Trade Window is its builder's own idea and own project from the first commit, in June 2026. This is the canonical repository and the source of the [Gnome Tavern release](https://github.com/ddintsen/trade-window/releases/tag/gnome-tavern-2026). The default branch, `hackathon/gnome-tavern-2026`, is the code submitted to the hackathon: [every commit since 26 November 2026](https://github.com/ddintsen/trade-window/compare/main...hackathon/gnome-tavern-2026). The repository was moved from the builder's own old GitHub account to the current one; nobody else's repository is upstream.

## License

Apache 2.0, see `LICENSE`.
