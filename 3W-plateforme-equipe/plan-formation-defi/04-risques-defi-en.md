# Decentralized finance risks

This platform lesson shows how a loan on a decentralized application can close automatically. It is not an invitation to lend or borrow.

The book already introduces DeFi’s core ideas, yield, and often-overlooked risks. Here we focus on one mechanism with fictional figures so you can understand what may be behind the word “yield.”

## A loan without a bank clerk

At a bank, you submit documents, the bank lends, and a committee reviews the application. On a decentralized finance application, software acts as the intermediary. You deposit an asset as collateral. Someone else borrows. The rate changes with supply and demand. The contract is a program. It enforces its rules on Sundays too, whether or not you read the message.

No one calls you before closing your position. Remember that.

## A worked example

Awa deposits collateral worth $1,000. The protocol allows her to borrow up to $600 in stablecoins. She borrows $500, leaving a margin. She plans to use the $500 for a short-term need and then repay it.

The value of her collateral falls by 40%, leaving it worth $600. The protocol says the position is too risky below a certain threshold. The program sells her collateral to repay the loan. That is liquidation. Awa does not simply receive “a little less”; she receives what remains after the sale, fees, and sometimes a penalty. She did not sign a new agreement that day. She had already authorized the program to do this.

If she had borrowed $200 instead of $500, the same drop would not have triggered a sale. The risk was not “DeFi” in general; it was a margin that was too small.

## Four ways to lose money, even when price is not the only culprit

**Price.** The collateral falls in value, or the borrowed stablecoin loses its peg. Both affect the margin.

**The contract.** The program may contain a vulnerability. Someone exploits it and deposits are lost. A polished website does not prove the code was reviewed. An audit, when available, is a report from a particular date—not insurance.

**Information.** The protocol uses a price from somewhere else, often called an oracle. If that price is wrong, even for a minute, liquidations may happen at the wrong value. Or no one may be liquidated when they should be, leaving lenders with a shortfall.

**Administrative keys.** Many “decentralized” applications still have a team that can change rules, freeze a market, or update the contract. That is not always bad: a vulnerability may need to be stopped. But it is power. Find out who holds it and whether changes have a delay.

The advertised yield pays for these risks. A rate far above what a real business can earn, with no explanation of where the money comes from, is funded by new entrants or newly issued tokens. The tokenomics lesson described that queue.

## What to do before approving anything

The book distinguishes “connect a wallet,” “approve a spend,” and “sign a transfer.” Here that difference matters. An approval gives a program permission to take tokens up to a limit, sometimes an unlimited one. You may think you only “looked at” an app. You actually gave it permission.

Before approving, ask: which program, what limit, and can you revoke the permission afterward? If the page rushes you, close it. A legitimate app will still be there in an hour.

Do not use rent money to try something out. The book says this about investing; the same rule applies to collateral that can be liquidated.

## What you should be able to do after this lesson

You can explain Awa’s example: $1,000 in collateral, $500 borrowed, a price drop, and an automatic sale. You can name four risks: price, contract, oracle, and administrative keys. You know that “approve” is not the same as “view.” Do not promise anyone a yield. If you help a business, start with payment and proof, not yield.

## Go further

- **Decentralized Finance (DeFi) Essentials & Foundations** (Coursera): mechanisms on a test network. https://www.coursera.org/learn/decentralized-finance-defi-essentials-foundations
- **Certified Digital Assets Professional** (IDFE): assess protocol risk. https://idfe.global/en/learn/da
- **Smart Contract Security** (Cyfrin Updraft), free, for people who already code: review contracts and look for vulnerabilities. https://updraft.cyfrin.io/courses/security
