import { PillarData } from '../types';

export const PILLARS_MASTERCLASS_DATA: PillarData[] = [
  // ==========================================
  // PILLAR 1: /fx-academy — FX Academy Masterclass
  // ==========================================
  {
    id: '/fx-academy',
    route: '/fx-academy',
    number: '01',
    title: 'FX Academy Masterclass',
    subtitle: 'Zero to Pro Fundamental & Structural Blueprint',
    oneLineHook: 'Master market structure, participants, brokers, and institutional mechanics from absolute zero.',
    badge: 'Core Academy',
    category: 'Foundation',
    overview: 'The complete foundational academy designed to take a complete beginner to institutional competency. Covers global forex mechanics, currency pair pricing, market participants, order routing, broker architecture, and analytical frameworks.',
    learningOutcomes: [
      'Understand how the $7.5 Trillion/day foreign exchange market operates',
      'Distinguish between A-Book STP/ECN routing and B-Book market makers',
      'Master pip values, standard/mini/micro lots, leverage, and margin',
      'Identify London and New York session liquidity windows in East Africa Time',
      'Establish a professional TradingView and MT4/MT5 workspace'
    ],
    lessons: [
      {
        id: 'fx-01',
        number: '01',
        title: 'What is Forex & The Global FX Market',
        levelTag: 'Beginner',
        duration: '14 mins',
        summary: 'Deconstruct the world’s largest financial market where currencies are traded in simultaneous buy/sell pairs 24 hours a day.',
        concept: 'The Foreign Exchange (Forex or FX) market is a decentralized, over-the-counter (OTC) global marketplace for trading national currencies against one another. With daily turnover exceeding $7.5 Trillion, it dwarfs all equity markets combined. Currencies always trade in pairs (e.g. EUR/USD), where the first currency is the Base and the second is the Quote. Buying EUR/USD means you are buying Euros while simultaneously selling US Dollars.',
        bulletPoints: [
          'Over-the-counter (OTC): No centralized physical exchange like NYSE; trades happen across a global interbank network.',
          'Base vs Quote: Base is the fixed unit (1 EUR), Quote is how much of the second currency is needed to buy 1 Base unit.',
          '24/5 Availability: Operates continuously from Sunday 5:00 PM EST (Sydney open) to Friday 5:00 PM EST (New York close).',
          'Bid / Ask Spread: Bid is the price the broker buys from you; Ask is the price the broker sells to you. The gap is the spread.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Currency Pair Structure & Interbank Quote',
          caption: 'Anatomy of EUR/USD Bid vs Ask Spread',
          content: `   [ EUR ]  /  [ USD ]
    Base         Quote
   Currency     Currency
  
   EUR/USD = 1.12670 (Bid) / 1.12682 (Ask)
   └── Spread = 1.12682 - 1.12670 = 0.00012 = 1.2 Pips
   
   If you BUY:  Order executes at ASK (1.12682)
   If you SELL: Order executes at BID (1.12670)`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'European Central Bank signals hawkish interest rates while the US Federal Reserve hints at pausing rate hikes.',
          setup: 'Trader enters Long 0.01 Micro Lot at 1.12670 ($2.00 max risk) expecting Euro strength against the USD.',
          outcome: 'Price climbs to 1.13370 over the next 48 hours (+70 pips = +$7.00 on 0.01 micro lot).',
          keyTakeaway: 'Currency value is always relative. A rising EUR/USD can mean Euro strength, US Dollar weakness, or both.'
        },
        actionableChecklist: [
          'Verify your trading platform quotes 5 decimal digits (fractional pips / pipettes).',
          'Check the spread on EUR/USD before entering; during London open it should be under 1.5 pips.',
          'Always identify whether you are entering at the Bid (Sell) or Ask (Buy).'
        ]
      },
      {
        id: 'fx-02',
        number: '02',
        title: 'Market Participants & The Interbank Hierarchy',
        levelTag: 'Beginner',
        duration: '18 mins',
        summary: 'Understand who moves the markets: Tier-1 central banks, commercial liquidity providers, hedge funds, and retail traders.',
        concept: 'Retail traders make up less than 6% of daily forex volume. The market is primarily moved by Tier-1 Investment Banks (JPMorgan, Deutsche Bank, Citibank, UBS) and Central Banks (Federal Reserve, ECB, Bank of England). These institutions transact for sovereign reserves, commercial international trade, and interbank algorithmic speculation.',
        bulletPoints: [
          'Central Banks: Control interest rates, money supply, and currency intervention (e.g. Bank of Japan yen interventions).',
          'Tier-1 Banks: Provide primary liquidity to the market via Electronic Broking Services (EBS) and Reuters matching systems.',
          'Hedge Funds & Institutional Asset Managers: Move billion-dollar order blocks based on macro yield spreads and quantitative models.',
          'Retail Brokers & Retail Traders: Retail traders trade against broker liquidity pools or B-book clearing desks.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The Forex Liquidity Pyramid',
          caption: 'How Orders Flow Down to Retail Accounts',
          content: `[ Tier 1: Central Banks & Sovereign Wealth Funds ]
       │  (Federal Reserve, ECB, BOJ, SNB)
       ▼
[ Tier 2: Mega Liquidity Banks (JPMorgan, Citi, UBS) ]
       │  (Interbank EBS / Reuters Dealing 3000)
       ▼
[ Tier 3: Non-Bank Liquidity Providers (XTX, Citadel) ]
       │  (Aggregated STP / ECN Feeds)
       ▼
[ Tier 4: Retail Forex Brokers (FXPesa, HFM, FBS) ]
       │  (MetaTrader 4 / MetaTrader 5 Bridge)
       ▼
[ Tier 5: Retail Speculators / Individual Traders ]`
        },
        realWorldExample: {
          pair: 'USD/JPY',
          context: 'Bank of Japan (BOJ) stepped in at 160.00 level conducting unannounced yen purchases.',
          setup: 'Retail traders were buying aggressively into parabolic momentum ignoring central bank warnings.',
          outcome: 'USD/JPY dropped 550 pips in under 3 hours, wiping out over-leveraged retail buyers.',
          keyTakeaway: 'Never trade directly against an active central bank intervention. Respect institutional liquidity.'
        },
        actionableChecklist: [
          'Know the central bank interest rates for the currencies you actively trade.',
          'Avoid trading 15 minutes before and after Central Bank Rate decisions (FOMC, ECB Press Conferences).',
          'Treat retail sentiment indicators as contrarian signals when sentiment reaches >85% extreme.'
        ]
      },
      {
        id: 'fx-03',
        number: '03',
        title: 'Market Structure: Trends, Ranges & Breakouts',
        levelTag: 'Intermediate',
        duration: '22 mins',
        summary: 'Read raw price action without indicators by mapping Higher Highs, Higher Lows, Lower Highs, and Lower Lows.',
        concept: 'Market structure is the visual record of auction theory. In an uptrend, demand exceeds supply, producing Higher Highs (HH) and Higher Lows (HL). In a downtrend, supply exceeds demand, producing Lower Highs (LH) and Lower Lows (LL). When supply and demand are in equilibrium, the market consolidates into a range between Support and Resistance.',
        bulletPoints: [
          'Uptrend Sequence: Price pushes to a Higher High (HH), retraces to form a Higher Low (HL) that respects previous swing points.',
          'Downtrend Sequence: Price drops to a Lower Low (LL), rallies into a Lower High (LH) that fails to surpass the previous high.',
          'Break of Structure (BOS): When price closes beyond the most recent swing high/low in the direction of the dominant trend.',
          'Change of Character (CHOCH): The first sign of a potential reversal when an uptrend violates its previous Higher Low.'
        ],
        illustration: {
          type: 'chart',
          title: 'Structural Trend & CHOCH Reversal Anatomy',
          caption: 'Visualizing BOS vs CHOCH in Price Action',
          content: `       (HH)                 (HH)
        /\                   /\
       /  \                 /  \         (LH)
      /    \       (HL)    /    \        /\
     /      \       /\    /      \      /  \
    /        \     /  \  /        \    /    \
   /          \   /    \/          \  /      \
  /            \_/                  \/        \
(Start)        (HL)                (HL)        \
                                     │          \
                   Break of Structure ──┘          ▼ (LL)
                   Failure & CHOCH = Trend Shift to Bearish!`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'GBP/USD rallied from 1.2600 to 1.2850 on the H4 timeframe making clear HHs and HLs.',
          setup: 'At 1.2850, price printed a double top and closed below the last H4 Higher Low at 1.2780 (CHOCH).',
          outcome: 'The trend reversed, plummeting 180 pips into 1.2600 liquidity pools.',
          keyTakeaway: 'Always align lower timeframe entries (M15/M5) with the dominant Higher Timeframe (H4/Daily) market structure.'
        },
        actionableChecklist: [
          'Mark your swing highs and swing lows on the H4 chart every Monday morning.',
          'Label each swing point as HH, HL, LH, or LL.',
          'Never enter a counter-trend trade unless a clear H1 CHOCH candle close has occurred.'
        ]
      },
      {
        id: 'fx-04',
        number: '04',
        title: 'Forex Broker Architecture: CMA Kenya vs Offshore',
        levelTag: 'Intermediate',
        duration: '20 mins',
        summary: 'Deconstruct A-Book STP/ECN vs B-Book Dealing Desks, CMA regulatory licenses in Kenya, and offshore high leverage.',
        concept: 'Brokers fall into two primary operational models: A-Book (Straight Through Processing / Electronic Communication Network) where the broker passes client trades directly to liquidity providers and profits solely on commissions/spread markup; and B-Book (Market Maker / Dealing Desk) where the broker takes the opposite side of client trades. In Kenya, brokers licensed by the Capital Markets Authority (CMA), like FXPesa (EGM Securities), require segregated domestic bank accounts and 1:400 max leverage caps.',
        bulletPoints: [
          'A-Book Execution: Direct liquidity routing, no conflict of interest between broker and trader; profits from trading volume.',
          'B-Book Execution: Broker internalizes orders; when the client loses, the broker profits. Often uses spread widening during news.',
          'CMA Kenya Regulation: Regulated by Capital Markets Authority under the Capital Markets Act; funds held in segregated commercial bank accounts.',
          'Offshore Brokers (HFM, FBS): Regulated in Seychelles, Belize, or Cyprus; offers up to 1:1000+ leverage but carries higher counterparty risk.'
        ],
        illustration: {
          type: 'table',
          title: 'Broker Model Comparison Matrix',
          caption: 'CMA Regulated vs Offshore Comparison',
          content: `Metric          │ FXPesa (CMA Licensed)     │ HFM / FBS (Offshore)
────────────────┼───────────────────────────┼─────────────────────────
Regulation      │ CMA Kenya (EGM Securities)│ CySEC, FSC, Seychelles
Client Funds    │ Segregated Kenyan Banks   │ Offshore Pooled Accounts
Lipa Na M-Pesa  │ Direct Paybill 832900     │ 3rd Party Payment Gateways
Max Leverage    │ 1:400                     │ 1:1000 - 1:3000
Spreads EUR/USD │ 1.2 Pips Raw/Std          │ 1.1 - 1.4 Pips
Dispute Recourse│ Kenyan Judicial System    │ Offshore Ombudsmen`
        },
        realWorldExample: {
          pair: 'USD/KES & EUR/USD',
          context: 'Trader deposits 15,000 KES via Safaricom M-Pesa into FXPesa vs an unregulated offshore Telegram broker.',
          setup: 'Both generate 20% profit. Trader requests a withdrawal on a Friday afternoon.',
          outcome: 'FXPesa funds hit M-Pesa within 12 minutes. The unregulated broker locked account requesting "tax fee".',
          keyTakeaway: 'Regulation protects your principal capital. Never risk funds with brokers lacking legitimate regulatory oversight.'
        },
        actionableChecklist: [
          'Check the broker’s regulatory registration number on the CMA Kenya official portal (cma.or.ke).',
          'Confirm your broker provides negative balance protection so you never owe money past zero.',
          'Test a small deposit and withdrawal via M-Pesa before committing significant capital.'
        ]
      },
      {
        id: 'fx-05',
        number: '05',
        title: 'TradingView Account Setup & Professional Workspace',
        levelTag: 'Beginner',
        duration: '16 mins',
        summary: 'Configure a clean, institutional charting workspace in TradingView with zero visual noise and customized layout templates.',
        concept: 'TradingView is the global benchmark for technical charting. Professional traders do not clutter their workspace with 10 rainbow indicators. An institutional workspace uses dark mode, custom muted candlestick colors (e.g. emerald green and slate grey or muted gold), key session breaks, and shortcuts for rapid tool selection.',
        bulletPoints: [
          'Dark Theme Architecture: Reduces eye strain during multi-hour London and New York session monitoring.',
          'Candlestick Customization: Remove bright neon colors; use solid, clear borders and thin wicks.',
          'Drawing Favorites Bar: Star key tools (Trendline, Horizontal Ray, Rectangle, Fibonacci, Long/Short Position).',
          'Session Breaks (Alt + S): Automatically marks the start of each new trading day for session-range analysis.'
        ],
        illustration: {
          type: 'steplist',
          title: 'TradingView Institutional Setup Steps',
          caption: 'Fast-Track Configuration Guide',
          content: `Step 1: Open TradingView.com -> Create Free or Pro Account
Step 2: Right-click Chart -> Settings -> Appearance -> Background: Solid Dark (#0F172A)
Step 3: Symbol Settings: Bullish Body (#00C261 or #D4AF37), Bearish Body (#EF4444 or #475569)
Step 4: Enable 'Session Breaks' (Settings -> Events -> Session Breaks)
Step 5: Add Indicators: EMA 20 (Length 20, Cyan/Gold), EMA 50 (Length 50, Orange/White), RSI 14
Step 6: Save Layout as 'PivotFx Master Template'`
        },
        realWorldExample: {
          pair: 'EUR/USD M15',
          context: 'Trader with 8 overlapping indicators missed a clean support-and-resistance bounce due to indicator lag.',
          setup: 'Cleaned chart down to price action, 20 EMA, and session breaks.',
          outcome: 'Spotted a clean pinbar rejection at previous day’s high with zero visual confusion.',
          keyTakeaway: 'Simplicity produces execution speed. The clearer the chart, the faster and more decisive your analysis.'
        },
        actionableChecklist: [
          'Save your TradingView favorites toolbar with only 5 essential drawing tools.',
          'Set your chart time zone to UTC+3 (Africa/Nairobi) to synchronize with East Africa Time.',
          'Create a dedicated Watchlist containing EUR/USD, GBP/USD, USD/JPY, and XAU/USD.'
        ]
      },
      {
        id: 'fx-06',
        number: '06',
        title: 'MT4 & MT5 Terminal Installation & Order Mechanics',
        levelTag: 'Beginner',
        duration: '18 mins',
        summary: 'Master the execution terminals used by institutional prop firms: order types, lot entry, trailing stops, and VPS setup.',
        concept: 'While TradingView is optimal for charting, MetaTrader 4 (MT4) and MetaTrader 5 (MT5) remain the global standard for direct market execution, automated Expert Advisors (EAs), and prop firm evaluations. Understanding the difference between Market Execution and Pending Orders (Buy Limit, Sell Limit, Buy Stop, Sell Stop) is essential for precision risk control.',
        bulletPoints: [
          'Market Execution: Enters immediately at the best available current market price (Ask for buy, Bid for sell).',
          'Limit Orders (Buy/Sell Limit): Expects price to retrace to a specific favorable price, bounce, and continue.',
          'Stop Orders (Buy/Sell Stop): Expects price to break out through a specific price level with momentum.',
          'Terminal Navigation: Ctrl + M opens Market Watch, Ctrl + T opens Terminal/Trade tab, F9 opens Order Window.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The 4 Pending Order Types Visualized',
          caption: 'How Limit vs Stop Orders Execute',
          content: `   BUY LIMIT (Below Price)        SELL LIMIT (Above Price)
        Price: 1.1267                   Pending Sell: 1.1317
          │  (Drops down)                  ▲  (Rallies up)
          ▼                                │
   Pending Buy: 1.1237 ──► Bounces UP    Price: 1.1267 ──► Drops DOWN
   ────────────────────────────────────────────────────────────────
   BUY STOP (Above Price)         SELL STOP (Below Price)
   Pending Buy: 1.1317                    Price: 1.1267
          ▲  (Breaks up)                   │  (Breaks down)
          │                                ▼
        Price: 1.1267                  Pending Sell: 1.1217`
        },
        realWorldExample: {
          pair: 'XAU/USD (Gold)',
          context: 'Trader wanted to buy Gold at $3,950.00 Spot support while away at work at the desk.',
          setup: 'Placed a Buy Limit order at $3,950.50 with a Stop Loss at $3,944.00 and Take Profit at $3,968.00.',
          outcome: 'During the London open wick, price dipped to $3,950.20, triggered the Buy Limit, and rallied $18/oz.',
          keyTakeaway: 'Limit orders eliminate emotional market chasing and ensure you enter only at planned discount levels.'
        },
        actionableChecklist: [
          'Download MT4/MT5 directly from your verified broker client portal.',
          'Memorize the shortcut F9 to open the instant execution window.',
          'Always input your Stop Loss in the F9 window BEFORE clicking Buy or Sell.'
        ]
      },
      {
        id: 'fx-07',
        number: '07',
        title: 'Currency Pairs Explained: Majors, Minors & Exotics',
        levelTag: 'Beginner',
        duration: '15 mins',
        summary: 'Categorize the forex spectrum: tight-spread Majors, volatile Minors, and high-spread Exotics like USD/KES.',
        concept: 'Currency pairs are categorized into three distinct tiers based on liquidity, market volume, and typical spread. Major pairs always include the US Dollar paired with another top-tier economy (EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, USD/CAD, NZD/USD). Minor pairs (Crosses) pair major economies without the USD (EUR/GBP, GBP/JPY). Exotic pairs pair a major currency with an emerging economy (USD/KES, USD/ZAR) and carry wider spreads and lower liquidity.',
        bulletPoints: [
          'Major Pairs: 75% of global volume; tightest spreads (0.0 to 1.5 pips), highest liquidity, lowest slippage risk.',
          'Cross Pairs: Good for trending moves (especially JPY crosses like GBP/JPY), but spreads are slightly wider (1.5 to 3.5 pips).',
          'Exotic Pairs: High spread cost (often 20 to 100+ pips); sensitive to political events and local central bank currency controls.',
          'Prop Firm Rule: 95% of funded prop firm challenges are passed exclusively on Majors and Gold (XAU/USD).'
        ],
        illustration: {
          type: 'table',
          title: 'Pair Categorization & Spread Profile',
          caption: 'Forex Pair Liquidity Spectrum',
          content: `Category   │ Examples                 │ Typical Spread │ Best Trading Strategy
───────────┼──────────────────────────┼────────────────┼───────────────────────
Majors     │ EUR/USD, GBP/USD, USD/JPY│ 0.6 - 1.4 Pips │ Scalping, Day Trading
Crosses    │ GBP/JPY, EUR/JPY, EUR/GBP│ 1.5 - 3.2 Pips │ Session Breakouts, Swing
Exotics    │ USD/KES, USD/ZAR, USD/TRY│ 25 - 150+ Pips │ Macro Trend (Not Scalping)
Metals     │ XAU/USD (Gold)           │ 1.5 - 3.5 Pips │ High Volatility Scalp`
        },
        realWorldExample: {
          pair: 'EUR/USD vs USD/KES',
          context: 'Newbie trader tries to scalp USD/KES on a 1-minute chart with a 50 KES spread.',
          setup: 'Entered trade; account was immediately -$25.00 purely due to spread cost.',
          outcome: 'Trade closed at a loss before price even moved.',
          keyTakeaway: 'Never scalp exotic pairs. Stick to EUR/USD, GBP/USD, or USD/JPY where spreads are negligible.'
        },
        actionableChecklist: [
          'Remove all exotic pairs from your active day trading watchlist.',
          'Focus 80% of your initial 90-day learning on EUR/USD and GBP/USD.',
          'Check the spread column in MT4 Market Watch before taking any trade.'
        ]
      },
      {
        id: 'fx-08',
        number: '08',
        title: 'Pips, Point Values, Lot Sizing & Leverage Math',
        levelTag: 'Intermediate',
        duration: '24 mins',
        summary: 'Master the core mathematics of forex: calculating pip values, Standard vs Mini vs Micro lots, and purchasing power.',
        concept: 'A "Pip" (Percentage in Point) is the standard unit of measurement for price changes in forex, representing 1/100th of 1% (0.0001) for most pairs (or 0.01 for JPY pairs). A Standard Lot is 100,000 units of base currency ($10/pip on EUR/USD), a Mini Lot is 10,000 units ($1/pip), and a Micro Lot is 1,000 units ($0.10/pip). Leverage multiplies your purchasing power by allowing you to control large contract sizes with minimal collateral deposit.',
        bulletPoints: [
          'Pip Calculation (4/5-digit pairs): 1.12670 to 1.12770 is a 10 pip movement.',
          'JPY Pairs (2/3-digit pairs): 158.250 to 158.350 is a 10 pip movement.',
          'Standard Lot (1.00): 100,000 units -> ~$10.00 per pip on EUR/USD.',
          'Mini Lot (0.10): 10,000 units -> ~$1.00 per pip on EUR/USD.',
          'Micro Lot (0.01): 1,000 units -> ~$0.10 per pip on EUR/USD.',
          'Leverage Double-Edge: 1:100 leverage requires $1,126.70 margin for a 1.00 lot instead of $112,670.'
        ],
        illustration: {
          type: 'formula',
          title: 'Lot Sizing & Pip Value Formulas',
          caption: 'The Fundamental Mathematics of Trading',
          content: `1. Pip Value Formula:
   Pip Value = (1 Pip / Exchange Rate) * Lot Size Units
   *For EUR/USD: 1 Standard Lot (1.00) = Exactly $10.00 USD / Pip

2. Required Margin Formula:
   Required Margin = (Units * Current Price) / Leverage Ratio
   Example: 1 Standard Lot EUR/USD at 1.12670 with 1:100 Leverage
   Required Margin = (100,000 * 1.12670) / 100 = $1,126.70 USD

3. Risk-Based Lot Size Formula:
   Lot Size = Amount to Risk ($) / (Stop Loss in Pips * Pip Value per Standard Lot)`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Trader with a $200 account risks $2.00 (the $2 risk rule) with a 20-pip stop loss.',
          setup: 'Calculate lot size: $2.00 / (20 pips * $10/pip) = 0.01 Micro Lot.',
          outcome: 'Price hit stop loss. Trader lost exactly $2.00 (1% of account). Account was 100% safe.',
          keyTakeaway: 'Always calculate lot size based on fixed dollar risk and stop loss distance, NEVER by guessing.'
        },
        actionableChecklist: [
          'Commit the lot sizes to memory: 1.00 = $10/pip, 0.10 = $1/pip, 0.01 = $0.10/pip.',
          'Never place a trade without calculating the exact dollar risk beforehand.',
          'Use 0.01 micro lots whenever testing a new strategy on live capital.'
        ]
      },
      {
        id: 'fx-09',
        number: '09',
        title: 'Margin Requirements, Free Margin & The Stop-Out',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'Demystify Balance vs Equity, Margin Level Percentage, Margin Calls, and how brokers liquidate over-leveraged accounts.',
        concept: 'Many beginners confuse Account Balance with Equity. Balance is your closed trade cash. Equity is Balance plus/minus floating profits or losses. Used Margin is the capital locked by your broker as collateral to maintain open positions. Free Margin is Equity minus Used Margin. When Margin Level (Equity / Used Margin * 100) drops below broker thresholds (typically 50% or 30%), the broker automatically triggers a Stop-Out, liquidating your trades at the worst possible market price.',
        bulletPoints: [
          'Balance: Cash in your account excluding open floating positions.',
          'Equity: Real-time value of your account (Balance + Floating PnL).',
          'Free Margin: Capital available to open new trades or absorb drawdowns.',
          'Margin Level %: (Equity / Used Margin) * 100. Over 500% is safe; under 100% is dangerous; 30-50% triggers Stop-Out.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Account Liquidation Sequence (The Blowout Flow)',
          caption: 'How Over-leveraging Triggers Broker Stop-Out',
          content: `Account Equity Starts at $1,000
    │
    ▼ Trader opens 2.00 Standard Lots (Requires $900 Margin at 1:200 leverage)
Used Margin: $900  │  Free Margin: $100  │  Margin Level: 111% (DANGER ZONE!)
    │
    ▼ Market moves -10 pips against position (-$200 floating loss)
Equity drops to $800  │  Used Margin: $900  │  Margin Level drops to 88%
    │
    ▼ Margin Call Warning: Broker alerts trader to deposit funds
    │
    ▼ Market moves another -15 pips (-$300 additional loss)
Equity drops to $300  │  Margin Level drops to 33% (Stop-Out Threshold!)
    │
    └──► BROKER SYSTEM AUTOMATICALLY CLOSES TRADES (ACCOUNT BLOWN)`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader with $500 balance opened 0.50 lot during high-impact US CPI news.',
          setup: 'Market spiked 35 pips against them in 4 seconds (-$175 loss).',
          outcome: 'Margin level plummeted to 42%, triggering an automated broker stop-out liquidation.',
          keyTakeaway: 'Maintain a minimum Margin Level of 1,000% at all times by never over-leveraging.'
        },
        actionableChecklist: [
          'Keep your Margin Level above 1,000% on every open position.',
          'Never use more than 10% of your account balance as Used Margin simultaneously.',
          'Understand that Stop-Out is an automated broker algorithm, not a personal conspiracy.'
        ]
      },
      {
        id: 'fx-10',
        number: '10',
        title: 'Global Trading Sessions & Nairobi EAT Confluence',
        levelTag: 'Advanced',
        duration: '20 mins',
        summary: 'Synchronize your clock with the 4 global market sessions: Sydney, Tokyo Asian Range, London Open, and New York Overlap in EAT.',
        concept: 'The forex market is not uniformly volatile throughout the day. Volume follows institutional banking hours. In East Africa Time (EAT / UTC+3), the Asian Session (Tokyo) runs from 3:00 AM to 10:00 AM EAT, typically setting the daily accumulation range. The London Session opens at 11:00 AM EAT, triggering explosive liquidity breakouts. The London / New York Overlap from 3:30 PM to 7:30 PM EAT represents peak daily volume, moving over 60% of all daily pips.',
        bulletPoints: [
          'Asian Session (3:00 AM - 10:00 AM EAT): Tight consolidation; ideal for setting support and resistance boundaries.',
          'London Session Open (11:00 AM EAT): Institutional manipulation sweeps Asian highs/lows before genuine trend expansion.',
          'London / New York Overlap (3:30 PM - 7:30 PM EAT): Peak volume and momentum; optimal for prop firm challenge execution.',
          'Asian Session Rollover (11:00 PM - 1:00 AM EAT): Wide spreads, low liquidity; do NOT enter new trades.'
        ],
        illustration: {
          type: 'table',
          title: 'Global Sessions Timetable in East Africa Time (EAT)',
          caption: 'Nairobi Trading Hours Blueprint',
          content: `Session           │ Nairobi Time (EAT) │ Key Characteristic
──────────────────┼────────────────────┼─────────────────────────────────────
Tokyo (Asian)     │ 03:00 - 10:00 EAT  │ Range-bound, liquidity accumulation
Pre-London        │ 10:00 - 11:00 EAT  │ Fakeouts and spread widening
London Open       │ 11:00 - 14:00 EAT  │ Volatile expansion, Judastwig sweeps
London/NY Overlap │ 15:30 - 19:30 EAT  │ PEAK VOLUME (60%+ of daily moves)
NY Afternoon      │ 20:00 - 23:00 EAT  │ Profit taking, momentum exhaustion
Rollover / Dead   │ 23:00 - 01:00 EAT  │ Wide spreads! AVOID TRADING!`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Asian session range formed between 1.2720 and 1.2750 from 4:00 AM to 10:30 AM EAT.',
          setup: 'At 11:15 AM EAT (London Open), price spiked to 1.2758 to sweep Asian high liquidity, then reversed sharply.',
          outcome: 'Discipline traders sold the fakeout at 1.2750, catching an 80-pip slide into the New York session.',
          keyTakeaway: 'Trade during the London and New York sessions. Do not waste energy monitoring quiet midnight markets.'
        },
        actionableChecklist: [
          'Set an alarm for 10:45 AM EAT to prepare your charts for the 11:00 AM London Open.',
          'Mark the Asian High and Asian Low before 10:30 AM EAT every day.',
          'Close all day trading positions before 10:30 PM EAT to avoid overnight rollover swap fees and spread widening.'
        ]
      },
      {
        id: 'fx-11',
        number: '11',
        title: 'ICT Masterclass: Liquidity Pools, BSL & SSL Sweeps',
        levelTag: 'Advanced ICT',
        duration: '25 mins',
        summary: 'Deconstruct smart money liquidity mechanics: Buy-Side Liquidity (BSL) and Sell-Side Liquidity (SSL) above equal highs and below equal lows.',
        concept: 'Institutional smart money cannot buy or sell without counterpart retail orders. When retail traders place short positions, their Stop Loss is a Buy Stop. The cluster of Buy Stops resting above obvious swing highs, equal highs (EQH), and double tops is called Buy-Side Liquidity (BSL). When retail traders buy, their Stop Loss is a Sell Stop resting below swing lows and equal lows (EQL), known as Sell-Side Liquidity (SSL). Banks engineer fake breakouts into these pools to trigger retail stop losses, providing the massive volume required for smart money to enter their actual intended direction.',
        bulletPoints: [
          'Buy-Side Liquidity (BSL): Resting buy stop orders above old swing highs, session highs, and weekly highs.',
          'Sell-Side Liquidity (SSL): Resting sell stop orders below old swing lows, session lows, and Asian range lows.',
          'Liquidity Run / Sweep (Turtle Soup): Price pierces a key high or low with a fast wick, absorbs liquidity, and violently closes back inside the range.',
          'The Rule of Equals: Equal Highs (EQH) or Equal Lows (EQL) are guaranteed retail stop magnets that institutions will sweep before reversing.'
        ],
        illustration: {
          type: 'chart',
          title: 'Buy-Side Liquidity (BSL) Sweep & Reverse Anatomy',
          caption: 'How smart money engineers false breakouts into retail stop orders',
          content: `       [ BUY-SIDE LIQUIDITY POOL (BSL) ]
       ───────────────────────────────── (Equal Highs / Stop Losses)
                      ▲ (Wick Sweep / Judas Run)
                     / \\
             (High) /   \\  Institutional Displacement
              /\\   /     ▼ (Market Structure Shift)
             /  \\ /
            /    ▼
       (Consolidation)`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Asian session formed obvious Equal Highs at 1.12920.',
          setup: 'At 11:15 AM EAT (London Open), smart money spiked price to 1.13000 (+8 pips) sweeping BSL, then formed a 5-minute bearish displacement candle closing at 1.12770.',
          outcome: 'Retail breakout buyers were trapped; price plunged 70 pips to 1.12070.',
          keyTakeaway: 'Never buy breakouts of equal highs. Wait for the wick sweep and enter the reversal when market structure shifts.'
        },
        actionableChecklist: [
          'Scan the 15-minute chart each morning and mark Equal Highs with a red horizontal ray labeled "BSL".',
          'Mark Equal Lows with a green horizontal ray labeled "SSL".',
          'Wait for price to breach the pool and watch for an immediate rejection candle closing back inside the range.'
        ]
      },
      {
        id: 'fx-12',
        number: '12',
        title: 'ICT Masterclass: Fair Value Gaps (FVG) & Consequent Encroachment',
        levelTag: 'Advanced ICT',
        duration: '24 mins',
        summary: 'Identify institutional price imbalances across 3-candle formations and execute sniper entries at the 50% Consequent Encroachment (C.E.).',
        concept: 'A Fair Value Gap (FVG) or Inefficient Price Action occurs when institutional algorithms deliver aggressive one-sided orders, leaving a price void across a 3-candlestick sequence. In a bullish FVG, Candle 1 high and Candle 3 low do not overlap, leaving Candle 2 body completely uncontested by sellers. Because the interbank price delivery algorithm (IPDA) seeks continuous equilibrium, price will gravitate back into this imbalance to rebalance liquidity before continuing its dominant trend.',
        bulletPoints: [
          '3-Candlestick Rule: Candle 1 is the preparation, Candle 2 is the large expansion body, Candle 3 is the confirmation.',
          'Consequent Encroachment (C.E.): The exact 50% midpoint of the FVG box. Institutional algorithms frequently reverse at the C.E.',
          'BISI vs SIBI: BISI (Buyside Imbalance Sellside Inefficiency) is a bullish gap; SIBI (Sellside Imbalance Buyside Inefficiency) is a bearish gap.',
          'Validation Rule: An FVG is only high probability when it is created alongside a clean Market Structure Shift (MSS).'
        ],
        illustration: {
          type: 'chart',
          title: '3-Candle Fair Value Gap (FVG) Anatomy',
          caption: 'Visualizing Candle 1 Wick, Candle 2 Expansion, and Candle 3 Wick Gap',
          content: `  Candle 1        Candle 2 (Displacement)     Candle 3
    ┌─┐                     ┌─┐                 ┌─┐
    │ │ (Wick High)         │ │                 │ │
    └┬┘                     │ │                 └┬┘ (Wick Low)
     │                      │ │                  │
     ▼ ───────────┐         │ │                  │
      Fair Value  │         │ │ ◄── 50% C.E. ─── ┼ ── Sniper Entry Point
      Gap (FVG)   │         │ │                  │
     ▲ ───────────┘         │ │                  │
     │                      └┬┘                  │
    ┌┴┐                      │                  ┌┴┐
    │ │                      ▼                  │ │`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'At 15:30 EAT (New York Open), high-impact US news pushed GBP/USD upward with a 35-pip M15 green candle.',
          setup: 'Candle 1 closed at 1.2820, Candle 3 opened at 1.2845, leaving a 25-pip FVG between 1.2820 and 1.2845. The 50% C.E. sat at 1.28325.',
          outcome: 'Price retraced directly to 1.28325, wicked precisely, and exploded 80 pips up to 1.2915.',
          keyTakeaway: 'Do not chase green momentum candles. Draw the FVG box and place a limit order at the 50% Consequent Encroachment.'
        },
        actionableChecklist: [
          'Locate any candle whose body is at least 3x the average ATR.',
          'Draw a rectangle from the high wick of Candle 1 to the low wick of Candle 3.',
          'Divide the rectangle in half to mark the 50% Consequent Encroachment (C.E.).'
        ]
      },
      {
        id: 'fx-13',
        number: '13',
        title: 'ICT Masterclass: Institutional Order Blocks (OB) & Mean Threshold',
        levelTag: 'Advanced ICT',
        duration: '26 mins',
        summary: 'Detect bank footprint candles: the last opposing candle prior to aggressive displacement, and defend the 50% Mean Threshold.',
        concept: 'An Order Block (OB) is not a simple retail support/resistance zone. A Bullish Order Block is the lowest down-close (bearish) candle that precedes a decisive upward displacement that breaks previous market structure. A Bearish Order Block is the highest up-close (bullish) candle that precedes a violent downward displacement. The 50% level of the Order Block body is known as the Mean Threshold (MT). If price closes beyond the Mean Threshold on a candle close basis, the setup is invalidated.',
        bulletPoints: [
          'Bullish OB: The final down candle before a violent surge that creates a BOS (Break of Structure).',
          'Bearish OB: The final up candle before an aggressive drop that violates previous swing lows.',
          'Mean Threshold (MT): The exact 50% midpoint of the Order Block candle body (excluding wicks).',
          'Invalidation: High-probability OBs hold price on the open or wick test of the Mean Threshold. A body close past 50% cancels the order.'
        ],
        illustration: {
          type: 'chart',
          title: 'Bullish Order Block & Mean Threshold (MT)',
          caption: 'Order Block structure and 50% institutional defense zone',
          content: `   Bearish Candle (Order Block)       Explosive Bullish Displacement
       ┌───┐                                      ┌───┐
   Open│   │                                      │   │
       ├───┤ ◄─── 50% Mean Threshold (MT)         │   │
  Close│   │                                      │   │
       └───┘                                      │   │
         │                                        │   │
         ▼ ── (Mitigation Entry Zone)             └───┘`
        },
        realWorldExample: {
          pair: 'XAU/USD (Gold)',
          context: 'Gold printed an H1 bearish candle into 3948.00 before surging 250 pips up to 3973.00.',
          setup: 'The H1 candle between 3948.00 and 3952.00 was marked as a Bullish Order Block. The 50% Mean Threshold was 3950.00.',
          outcome: 'Two sessions later, Gold pulled back to 3950.50, absorbed liquidity, and rallied another 180 pips.',
          keyTakeaway: 'Always place Stop Loss 3 to 5 pips below the Order Block low. If price breaches the Mean Threshold with a candle close, exit.'
        },
        actionableChecklist: [
          'Identify the displacement candle that broke structure.',
          'Trace back to the last opposite-colored candle before that surge.',
          'Measure the candle body from Open to Close and mark the 50% Mean Threshold.'
        ]
      },
      {
        id: 'fx-14',
        number: '14',
        title: 'ICT Masterclass: Market Structure Shifts (MSS) & Displacement',
        levelTag: 'Advanced ICT',
        duration: '22 mins',
        summary: 'Differentiate between fake retail wicks and true institutional displacement with Market Structure Shifts (MSS).',
        concept: 'A true trend reversal is confirmed not by a single wick poking past a level, but by a Market Structure Shift (MSS) accompanied by Displacement. Displacement is recognized by large-bodied institutional candles with small wicks, expanding with velocity and leaving behind Fair Value Gaps. When a Market Structure Shift occurs with displacement, smart money has committed capital to reprice the asset.',
        bulletPoints: [
          'Wick vs Body Rule: A wick piercing a swing point is a liquidity sweep. A full candle body CLOSE beyond the swing point is an MSS.',
          'Displacement Signature: Large, decisive candles indicating institutional participation, not retail churn.',
          'MSS vs BOS: A BOS (Break of Structure) continues the existing trend; an MSS shifts the trend from bullish to bearish or vice versa.',
          'Optimal Trade Entry (OTE): After an MSS, apply Fibonacci from swing low to high; look for entry between 61.8% and 78.6% retracement.'
        ],
        illustration: {
          type: 'chart',
          title: 'Liquidity Sweep vs True Market Structure Shift (MSS)',
          caption: 'Comparing wick sweeps to true body close displacement',
          content: `    WICK SWEEP (Fakeout / Turtle Soup):     TRUE MSS (Displacement & Shift):
               ▲ (Wick only)                                 ▲ (Displacement)
              / \\                                           / │
       ──────/───\\──────── (Swing High)              ──────/──┼──────── (Swing High)
            /     \\                                       /   │
                                                         /    ▼ Full Body Close Beyond!`
        },
        realWorldExample: {
          pair: 'USD/JPY',
          context: 'USD/JPY climbed into 155.50 resistance in a clean uptrend.',
          setup: 'At 155.50, price swept the high with a wick, followed immediately by three consecutive bearish candles closing below the previous M15 swing low at 155.15 (MSS).',
          outcome: 'Displaced sellers drove USD/JPY down 120 pips to 154.30.',
          keyTakeaway: 'Do not anticipate reversals before the MSS occurs. Wait for the candle body close across the prior swing point.'
        },
        actionableChecklist: [
          'Never enter on a wick breakout—wait for the candle to close.',
          'Ensure the candle that breaks structure has a wide body and leaves an FVG.',
          'Mark the shift on your chart as "MSS" and wait for the pullback into the FVG.'
        ]
      },
      {
        id: 'fx-15',
        number: '15',
        title: 'ICT Masterclass: London Judas Swing & New York AM Silver Bullet',
        levelTag: 'Advanced ICT',
        duration: '28 mins',
        summary: 'Master the 2 most profitable institutional session algorithms: The 11:00 AM EAT London Judas Swing and 17:00 EAT NY Silver Bullet.',
        concept: 'The interbank algorithm follows fixed temporal routines based on international banking hours. The London Judas Swing occurs between 10:30 AM and 11:30 AM EAT (East Africa Time). It is an engineered deceptive maneuver that rallies price upward to trick retail breakout buyers, solely to harvest BSL liquidity before dumping into the true bearish trend for London. The New York AM Silver Bullet operates between 17:00 PM and 18:00 PM EAT (10:00 - 11:00 AM NY Time). It is a high-probability algorithm that delivers a minimum 15 to 25 pip expansion into an open FVG or liquidity pool.',
        bulletPoints: [
          'Judas Swing Window: 10:30 AM - 11:30 AM EAT (London Open). Sweeps Asian session extremes.',
          'Silver Bullet Window: 17:00 PM - 18:00 PM EAT (New York AM). Targets intraday liquidity.',
          'Execution Rule: If Asian session made a range, London will fake out one side (Judas), then run the opposite side.',
          'Targeting: Target the Asian Low if Judas swept the Asian High, with stop loss resting just beyond the sweep wick peak.'
        ],
        illustration: {
          type: 'diagram',
          title: 'London Judas Swing Execution Timeline (East Africa Time)',
          caption: 'How interbank algorithms trigger traps at 11:00 AM EAT',
          content: `  03:00 - 10:00 EAT             10:30 - 11:15 EAT            11:30 - 16:00 EAT
  [ Asian Range ]               [ Judas Swing ]               [ Real London Trend ]
  ┌───────────────┐                  ▲ (Fake Rally)
  │ Equal Highs   │                 / \\
  │ Consolidation │ ── Sweeps High ─┘   \\
  │ Equal Lows    │                      ▼ Displaces Downward Into Target!
  └───────────────┘`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Asian range was 1.2880 (High) to 1.2850 (Low).',
          setup: 'At 10:50 AM EAT, price accelerated upward to 1.2892, inducing retail buyers. At 11:10 AM, price closed with an inverted hammer at 1.2882.',
          outcome: 'Judas trap was confirmed. Traders sold at 1.2880 with SL at 1.2895 (15 pips). Price collapsed 75 pips to 1.2805.',
          keyTakeaway: 'The first big move at London Open is almost always a lie (Judas Swing). Wait for the sweep and trade the reversal.'
        },
        actionableChecklist: [
          'Mark the Asian High and Low at 10:15 AM EAT.',
          'Do NOT take breakouts between 10:30 AM and 11:15 AM EAT.',
          'When one side of the Asian range is swept with a wick, enter the trade in the opposite direction.'
        ]
      },
      {
        id: 'fx-16',
        number: '16',
        title: 'ICT Masterclass: Power of 3 (AMD) Accumulation, Manipulation, Distribution',
        levelTag: 'Advanced ICT',
        duration: '24 mins',
        summary: 'Decode the daily institutional cycle: Asian Accumulation, London Manipulation, and New York Distribution.',
        concept: 'The Power of 3 (AMD) is ICTs universal framework describing how smart money builds, traps, and liquidates positions on every timeframe from the Daily candle to the 1-minute chart. The cycle consists of: 1) Accumulation (smart money silently gathers orders in a tight range), 2) Manipulation (an aggressive fake push against the true trend to harvest retail stops and induce counter-trend orders), and 3) Distribution (the real high-speed expansion in the genuine direction where institutions cash out their profits).',
        bulletPoints: [
          'Phase 1 - Accumulation: Asian session consolidation. Equal highs and equal lows form.',
          'Phase 2 - Manipulation: London Open false breakout. Spikes above or below accumulation range to trigger stop losses.',
          'Phase 3 - Distribution: New York session trend run. Delivers the true daily move into institutional targets.',
          'Daily Open Rule: On a bullish day, price opens, trades DOWN below opening price (Manipulation), then rallies all day to close near the high (Distribution).'
        ],
        illustration: {
          type: 'diagram',
          title: 'Power of 3 (AMD) Daily Candlestick Blueprint',
          caption: 'How a single daily candlestick is generated through Asian, London, and NY phases',
          content: `  Open Price ─────────┐
                      │  Phase 2: Manipulation (London drops below Open to trap sellers)
                      ▼
                     ┌┴┐  ◄── Low of the Day (Smart Money Accumulates Longs)
                     │ │
                     │ │  Phase 3: Distribution (New York expands upward all afternoon)
                     │ │
                     │ │
                     └┬┘  ◄── High of the Day (Smart Money Takes Profit)
  Close Price ────────┘`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'EUR/USD Daily Open at 1.0820.',
          setup: 'At 11:00 AM EAT, price pushed down to 1.0790 (Manipulation below Daily Open). At 11:45 AM, an M15 bullish MSS was printed.',
          outcome: 'Traders entered longs at 1.0805. New York session distributed price 95 pips higher to close the day at 1.0900.',
          keyTakeaway: 'If you are bullish for the day, only buy when price is trading BELOW the Daily Open price during London or NY Open.'
        },
        actionableChecklist: [
          'Plot the Daily Opening Price line at 02:00 AM EAT.',
          'If your higher timeframe bias is Bullish, look to buy only when price is BELOW the Daily Open.',
          'If your higher timeframe bias is Bearish, look to sell only when price is ABOVE the Daily Open.'
        ]
      },
      {
        id: 'fx-17',
        number: '17',
        title: 'TradingView Navigation, Button Directory & Drawing Shortcuts',
        levelTag: 'Beginner & Intermediate',
        duration: '22 mins',
        summary: 'Master every toolbar, drawing instrument, timeframe switch, and pro keyboard shortcut in the TradingView interface.',
        concept: 'TradingView is the global industry-standard charting platform. A beginner who does not know how to efficiently manipulate charts will miss fast-moving market setups. Every button on the left drawing toolbar, top interval bar, right social bar, and bottom pine editor serves an exact technical purpose. Mastering keyboard shortcuts such as Alt+T (Trendline), Alt+H (Horizontal Ray), and Alt+F (Fibonacci) turns chart analysis into second nature.',
        bulletPoints: [
          'Left Toolbar (Drawings): Trendline (Alt+T), Horizontal Line (Alt+H), Rectangle tool for Order Blocks and FVGs, Long/Short Position risk tool.',
          'Top Toolbar (Intervals): Switch between M1, M5, M15, H1, H4, D1. Indicator library (/) to add 20 EMA, 50 EMA, and Volume.',
          'Right Toolbar (Watchlist): Manage currency pairs, set price alerts (Alt+A) at key liquidity levels, and monitor economic events.',
          'Bottom Bar (Pine Script & Replay): Bar Replay mode (Shift+B) to backtest historical setups candle-by-candle without seeing the future.'
        ],
        illustration: {
          type: 'diagram',
          title: 'TradingView Interface Command Layout',
          caption: 'Top, Left, Right and Center interface functional mapping',
          content: `  [ TOP BAR: Symbol Search | Timeframes (M15, H1, H4) | Candlestick Style | Indicators (/) | Replay ]
  ─────────────────────────────────────────────────────────────────────────────────────────────────────────
  [ LEFT TOOLBAR ]    │                                                       │ [ RIGHT BAR ]
  • Crosshair         │                     MAIN CHART CANVAS                 │ • Watchlist (EUR, GBP)
  • Trendline (Alt+T) │                                                       │ • Alerts (Alt+A)
  • Horizontal (Alt+H)│              Candlesticks • 20 EMA • Order Blocks     │ • Economic Calendar
  • Rectangle (FVG)   │                                                       │ • Order Notifications
  • Long/Short Tool   │                                                       │
  ─────────────────────────────────────────────────────────────────────────────────────────────────────────
  [ BOTTOM BAR: Timezone (EAT +3) | Time Slider | Pine Script Editor | Strategy Tester | Trading Panel ]`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Trader needs to map a 15-minute London Judas sweep in under 30 seconds before price leaves the entry zone.',
          setup: 'Trader presses Alt+H to drop horizontal ray on Asian high 1.35450, presses Alt+R to box the 1.35250 FVG, and uses Long/Short tool to calculate 16 pip SL and 32 pip TP.',
          outcome: 'Order execution is flawless and unemotional with exact 0.01 lot sizing mapped out before entry.',
          keyTakeaway: 'Build your TradingView favorites bar with: Crosshair, Trendline, Horizontal Ray, Rectangle, and Long/Short Position tools.'
        },
        actionableChecklist: [
          'Add a star to favorite: Trendline, Horizontal Ray, Rectangle, and Long/Short Position.',
          'Set your chart timezone in the bottom right corner to UTC+3 (Nairobi / East Africa Time).',
          'Practice using the Bar Replay tool (Shift+B) on 10 historical London Open sessions.'
        ]
      },
      {
        id: 'fx-18',
        number: '18',
        title: 'MetaTrader 4 & 5 (MT4/MT5) Order Ticket Placement & $2 Execution',
        levelTag: 'Core Execution',
        duration: '25 mins',
        summary: 'Step-by-step master guide on executing orders in MT4/MT5: Market Execution vs Pending Orders, SL/TP inputs, and broker ticket filling.',
        concept: 'Knowing what to trade is useless if you cannot properly enter the order on MetaTrader 4 or 5 without errors. MetaTrader order windows require 4 mandatory parameters: 1) Symbol, 2) Volume (Lot Size), 3) Stop Loss, and 4) Take Profit. Beginners often make the catastrophic mistake of leaving Volume at the default 1.00 lot or failing to enter a Stop Loss before clicking Buy or Sell. By adhering strictly to the $2 Law (0.01 micro lot = $0.10/pip), your capital remains permanently shielded.',
        bulletPoints: [
          'F9 Hotkey: Opens the New Order Ticket instantly on any active chart in MT4/MT5.',
          'Market Execution vs Pending: Market Execution buys/sells instantly at Ask/Bid. Pending Orders (Buy Limit, Sell Limit, Buy Stop, Sell Stop) trigger at specified future prices.',
          'Volume Field: ALWAYS verify this says 0.01 before clicking! Never leave it at 1.00 lot.',
          'Scale-Out Protocol: When price reaches Take Profit 1 (+16 pips), double-click the trade in the Terminal (Ctrl+T) and drag SL to Entry Price (Breakeven).'
        ],
        illustration: {
          type: 'diagram',
          title: 'MetaTrader F9 Order Ticket Anatomy',
          caption: 'Visual breakdown of the F9 execution parameters in MT4/MT5',
          content: `  ┌──────────────────────────────────────────────────────────┐
  │ MT4 / MT5 NEW ORDER TICKET (Press F9)                   │
  ├──────────────────────────────────────────────────────────┤
  │ Symbol:      [ GBPUSD, Great Britain Pound vs US Dollar ]│
  │ Volume:      [ 0.01 ] ◄── STRICT STRICT 0.01 MICRO LOT!  │
  │ Stop Loss:   [ 1.35260 ] (16 Pips = $1.60 Max Risk Cap)  │
  │ Take Profit: [ 1.34780 ] (32 Pips = $3.20 Profit Target) │
  │ Type:        [ Market Execution / Pending Limit ]        │
  ├──────────────────────────────────────────────────────────┤
  │       [ SELL BY MARKET ]        [ BUY BY MARKET ]        │
  │            1.35100                   1.35112             │
  └──────────────────────────────────────────────────────────┘`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Trader receives a high-probability AI signal to Sell GBP/USD at 1.35100.',
          setup: 'Trader presses F9 in MT4. Inputs Volume: 0.01. Inputs Stop Loss: 1.35260 (SL > Entry for Sell). Inputs Take Profit: 1.34780 (TP < Entry). Clicks Sell By Market.',
          outcome: 'Trade executes with zero [Invalid S/L or T/P] error. When price hits 1.34940 (+16 pips), trader moves SL to 1.35100 (Breakeven) making the trade completely risk-free.',
          keyTakeaway: 'Never click Buy or Sell without entering your Stop Loss on the valid MT4 side first.'
        },
        actionableChecklist: [
          'Press F9 on your MT4/MT5 demo to open the order ticket and practice entering 0.01 lot with predefined SL and TP.',
          'Press Ctrl+T to view your Terminal trade list, margin level, and floating profit/loss.',
          'Practice modifying an existing trade to move Stop Loss to Breakeven once in profit.'
        ]
      }
    ]
  },

  // ==========================================
  // PILLAR 2: /chart-mastery — Chart Mastery Lab Masterclass
  // ==========================================
  {
    id: '/chart-mastery',
    route: '/chart-mastery',
    number: '02',
    title: 'Chart Mastery Lab Masterclass',
    subtitle: 'Institutional Drawing, Charting & Platform School',
    oneLineHook: 'Master every essential drawing tool in TradingView and MT4/MT5 with step-by-step application guides.',
    badge: 'Lab Workshop',
    category: 'Technical',
    overview: 'A deep-dive technical laboratory divided into two master curriculums: The TradingView School and the MT4/MT5 School. Every drawing tool and interface panel is broken down into its visual icon, operational mechanics, institutional use cases, step-by-step instructions, and real chart illustrations.',
    learningOutcomes: [
      'Master all 10 core TradingView tools: Trendline, Horizontal Ray, Rectangle, Fibonacci, Long/Short tool',
      'Understand the MT4/MT5 interface: Crosshair pips measurement, order windows, and terminal navigator',
      'Construct institutional Order Blocks and Fair Value Gaps using the Rectangle tool',
      'Calculate precise Fibonacci Retracement Golden Pockets (61.8% - 78.6%)',
      'Eliminate visual clutter to identify pristine market structure and clean liquidity pools'
    ],
    lessons: [
      {
        id: 'cm-01',
        number: '01',
        title: 'TradingView: The Trendline Tool & Angle Rules',
        levelTag: 'Beginner',
        duration: '16 mins',
        summary: 'How to properly draw trendlines across valid structural swing wicks without forcing subjective angles.',
        concept: 'A trendline is a dynamic boundary representing the rate of ascent or descent of price auction. Most retail traders draw trendlines incorrectly by cutting through candle bodies or connecting arbitrary minor wicks. An institutional trendline requires a minimum of 2 confirmed swing touches, with the 3rd touch serving as an entry trigger or liquidity sweep candidate.',
        bulletPoints: [
          'The 2-Point Validation: A trendline is merely tentative until a 2nd Higher Low (or Lower High) confirms the slope.',
          'Body vs Wick Rule: Always anchor trendlines to extreme candle wicks or extreme candle closes consistently—never mix both.',
          'Angle of Ascent: Sustainable trends hold a 30° to 45° angle. Angles over 60° represent unsustainable parabolic climaxes.',
          'Trendline Liquidity: Remember that retail stop losses accumulate directly underneath obvious trendlines.'
        ],
        illustration: {
          type: 'chart',
          title: 'Valid 3-Touch Trendline Architecture',
          caption: 'How to Anchor Structural Trendlines',
          content: `                  Touch 3 (Execution Zone)
                         /\
                        /  \
            Touch 2    /    \
               /\     /
              /  \   /
  Touch 1    /    \_/  <─── Third touch validation!
    /\      /
   /  \    /
  /    \__/
 /
/─── Anchor Point (Swing Low)`
        },
        realWorldExample: {
          pair: 'EUR/USD H1',
          context: 'EUR/USD respected an upward trendline anchored at 1.0720 and 1.0780.',
          setup: 'Price approached the trendline for a 3rd touch at 1.0830 while 20 EMA aligned simultaneously.',
          outcome: 'Price rejected the trendline cleanly, producing a +45 pip bullish expansion.',
          keyTakeaway: 'A trendline is strongest on its 3rd touch. By the 4th and 5th touch, liquidity is ripe for an engineered break.'
        },
        actionableChecklist: [
          'Enable "Extend Right" in the Trendline settings to project future confluence levels.',
          'Hold the Shift key while drawing to snap horizontal angles (0°, 45°, 90°).',
          'Delete trendlines that have been cleanly violated by 2 consecutive H1 candle closes.'
        ]
      },
      {
        id: 'cm-02',
        number: '02',
        title: 'TradingView: Horizontal Lines & Break-and-Retest Rays',
        levelTag: 'Beginner',
        duration: '18 mins',
        summary: 'Map institutional support, resistance, and liquidity levels using Horizontal Lines (Alt + H) and Horizontal Rays (Alt + J).',
        concept: 'Unlike diagonal trendlines, horizontal support and resistance lines represent exact historical price levels where major institutional orders were executed. Horizontal Rays extend infinitely to the right from the exact moment of a swing high or low, keeping your historical charts uncluttered.',
        bulletPoints: [
          'Horizontal Line (Alt + H): Spans across the entire chart past and future; best for Daily and Weekly macro key levels.',
          'Horizontal Ray (Alt + J): Starts at a specific candle wick and projects forward; best for session highs and lows.',
          'Role Reversal (S/R Flip): When broken resistance becomes newly defended support (and vice versa).',
          'Liquidity Sweeps: Horizontal levels are where retail traders place breakout orders and stop losses.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Clean Support & Resistance Flip',
          caption: 'Resistance Becomes Support Confirmation',
          content: `Previous High ─────────► [ RESISTANCE LEVEL: 1.2800 ] ────────┐
                                                                      │
     Rally -> Hits 1.2800 -> Rejects -> Consolidates                 │
                                                                      ▼
     Breakout: Strong Bullish Candle Closes ABOVE 1.2800 ─────────────┘
                                                                      │
     Retest: Price Pulls Back into 1.2800 (NOW ACTS AS SUPPORT) ◄─────┘
                                                                      │
     Confirmation: Bullish Pinbar Rejection -> EXPANSION TO 1.2880`
        },
        realWorldExample: {
          pair: 'GBP/USD H4',
          context: 'GBP/USD was capped under 1.35100 resistance for two consecutive weeks.',
          setup: 'A high-volume H4 candle broke out and closed at 1.35450, followed by a slow 3-candle pullback to 1.35120.',
          outcome: 'The previous resistance flipped into rock-solid support, rallying 120 pips toward 1.36320.',
          keyTakeaway: 'Wait for the retest and rejection. Never chase the initial breakout candle.'
        },
        actionableChecklist: [
          'Use Alt + J to place Horizontal Rays at yesterday’s high and yesterday’s low.',
          'Color code your levels: Red for Daily/Weekly Resistance, Green for Daily/Weekly Support.',
          'Only mark levels that have caused significant multi-candle market displacement.'
        ]
      },
      {
        id: 'cm-03',
        number: '03',
        title: 'TradingView: The Rectangle Tool & Order Block Zones',
        levelTag: 'Intermediate',
        duration: '22 mins',
        summary: 'Draw institutional supply, demand, Order Blocks, and Fair Value Gaps (FVGs) using the Rectangle Tool.',
        concept: 'Institutional traders do not trade at single pinpoint prices; they accumulate positions across price zones. The TradingView Rectangle tool is the premier instrument for mapping supply/demand zones, consolidation ranges, and imbalance zones (Fair Value Gaps). An Order Block is the last opposite-colored candle before a sharp displacement move that breaks market structure.',
        bulletPoints: [
          'Bullish Order Block: The last down candle (bearish) before an impulsive rally that creates a Break of Structure.',
          'Bearish Order Block: The last up candle (bullish) before an impulsive drop that breaks a structural low.',
          'Fair Value Gap (FVG): A 3-candle pattern where Candle 1’s wick and Candle 3’s wick do not overlap, leaving an imbalance.',
          'Zone Refinement: Draw zones from the candle body to wick, or refine to the 50% midpoint (Mean Threshold).'
        ],
        illustration: {
          type: 'chart',
          title: 'Fair Value Gap (FVG) Anatomy',
          caption: '3-Candle Imbalance Structure',
          content: `   [ Candle 1 ]           [ Candle 2 ]            [ Candle 3 ]
       High                  Large Impulsive         Low
        │                    Bullish Candle           │
       ┌┴┐                        ┌─┐                ┌┴┐
       │ │                        │ │                │ │
       │ │                        │ │                │ │
       └┬┘                        │ │                └┬┘
        │                         │ │                 │
        ▲                         │ │                 ▲
   Candle 1 Wick Top ─────────────┼─┼─────────────────┘
         ▲                        │ │
         │   [ FAIR VALUE GAP ]   │ │  <─── Imbalance area price MUST
         │   [  BUY IMBALANCE ]   │ │       revisit to fill liquidity!
         ▼                        │ │
   Candle 3 Wick Bottom ──────────┴─┴`
        },
        realWorldExample: {
          pair: 'EUR/USD M15',
          context: 'An aggressive 30-pip impulse candle at London Open left an M15 Fair Value Gap between 1.1255 and 1.1268.',
          setup: 'Price retraced slowly over the next 45 minutes into the Rectangle zone, touching 1.1261.',
          outcome: 'Instant algorithmic rejection from the FVG, accelerating +38 pips to the upside.',
          keyTakeaway: 'The Rectangle tool helps you patiently wait for price to return to institutional wholesale pricing.'
        },
        actionableChecklist: [
          'Set your Rectangle opacity to 15-20% so candlesticks remain clearly visible beneath the zone.',
          'Enable "Extend Right" in the Rectangle settings so the zone projects into future price action.',
          'Label your rectangles directly in the tool settings: "H1 Bullish OB" or "M15 Bearish FVG".'
        ]
      },
      {
        id: 'cm-04',
        number: '04',
        title: 'TradingView: Fibonacci Retracement & The Golden Pocket',
        levelTag: 'Intermediate',
        duration: '20 mins',
        summary: 'Configure the Fibonacci tool to isolate the 61.8% - 78.6% Golden Pocket equilibrium discount zone.',
        concept: 'The Fibonacci Retracement tool measures market retracements after an impulsive expansion. Institutional algorithms frequently look to enter trends when price pulls back to the "Golden Pocket" between the 61.8% and 78.6% retracement levels. The 50% level represents Equilibrium (fair value); anything below 50% in an uptrend is considered a Discount, while anything above 50% in a downtrend is Premium.',
        bulletPoints: [
          'Tool Anchor: In an uptrend, drag from the extreme Swing Low to the extreme Swing High.',
          'Tool Anchor: In a downtrend, drag from the extreme Swing High to the extreme Swing Low.',
          'Essential Fib Ratios: 0.50 (Equilibrium), 0.618 (Golden Ratio), 0.786 (Deep Retracement).',
          'Remove Visual Noise: Disable background colors, 0.236, 0.382, and 0.886 levels in the tool settings.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Fibonacci Golden Pocket Architecture',
          caption: 'Discount vs Premium Valuation',
          content: `   1.000 ─────── Swing High Peak (1.1320)
     │
     │   PREMIUM ZONE (Expensive - Look to Sell, NOT Buy)
     │
   0.500 ─────── Equilibrium / Fair Value (1.1267)
     │
     │   DISCOUNT ZONE (Cheap - High Probability Buy Area)
     │
   0.618 ─────── Golden Ratio (1.1255) ──┐
     │                                    ├─► [ GOLDEN POCKET ENTRY ZONE ]
   0.786 ─────── Deep Discount (1.1238) ──┘
     │
   0.000 ─────── Swing Low Origin (1.1215)`
        },
        realWorldExample: {
          pair: 'XAU/USD (Gold) H1',
          context: 'Gold impulsed from $3,920 to $3,965 (+450 pips).',
          setup: 'Retraced into the 61.8% - 78.6% pocket at $3,937 - $3,930, confluencing with an H1 Order Block.',
          outcome: 'Gold bounced aggressively from $3,934, delivering an explosive +$45/oz rally.',
          keyTakeaway: 'Fibonacci is not magic; it marks where algorithms calculate maximum mathematical reward-to-risk.'
        },
        actionableChecklist: [
          'Clean your Fib settings: Keep only 0, 0.5, 0.618, 0.786, and 1.0.',
          'Always look for an Order Block, FVG, or 20/50 EMA that sits directly inside the 61.8% - 78.6% pocket.',
          'Never enter solely because price touched a Fib level; demand candlestick confirmation first.'
        ]
      },
      {
        id: 'cm-05',
        number: '05',
        title: 'TradingView: Long & Short Position Risk/Reward Visualizer',
        levelTag: 'Beginner',
        duration: '15 mins',
        summary: 'Calculate exact reward-to-risk ratios, pip stops, and profit targets before entering any trade.',
        concept: 'The Long Position and Short Position tools are arguably the most important tools on TradingView. They place a dual-colored visual overlay on your chart displaying entry price, stop loss in pips, take profit in pips, and the exact Risk-to-Reward Ratio (RRR). By utilizing this tool, you ensure you never take trades offering less than a 1:2 or 1:3 reward-to-risk ratio.',
        bulletPoints: [
          'Target Level (Green Zone): Drag to your structural Take Profit target (previous swing high or liquidity pool).',
          'Stop Level (Red Zone): Drag behind market invalidation (beyond structural swing point or order block).',
          'Minimum RRR Rule: Never execute a trade with an RRR below 2.0 (1:2).',
          'Account Size Sizing: Double click the tool to input your account size and risk % to automatically view suggested lots.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Long Position Tool Visualizer',
          caption: '1:3 Risk to Reward Ratio Setup',
          content: `   Take Profit Target: 1.0920 (+60 Pips)
   ┌──────────────────────────────────────────────────┐
   │                                                  │
   │  TARGET PROFIT ZONE                              │
   │  Reward: +$6.00 (3R on $2 Risk)                  │
   │                                                  │
   └──────────────────────────────────────────────────┘
   ◄─── ENTRY LEVEL: 1.0860 (Risk/Reward = 3.00)
   ┌──────────────────────────────────────────────────┐
   │  STOP LOSS ZONE                                  │
   │  Risk: -$2.00 (1R)                               │
   └──────────────────────────────────────────────────┘
   Stop Loss Invalidation: 1.0840 (-20 Pips)`
        },
        realWorldExample: {
          pair: 'GBP/JPY M15',
          context: 'Trader identified a potential long with a 35-pip stop loss and a 40-pip target (1:1.14 RRR).',
          setup: 'Applied the Long Position tool and saw the low RRR ratio.',
          outcome: 'Passed on the low-reward trade; 2 hours later, spotted a 1:3.5 RRR setup on GBP/USD instead.',
          keyTakeaway: 'The position tool protects you from taking mediocre trades with skewed, unprofitable risk profiles.'
        },
        actionableChecklist: [
          'Star the Long Position and Short Position tools to your favorites bar.',
          'Always snap your Stop Loss to logical invalidation wicks, never arbitrary round numbers.',
          'Verify the "Risk/Reward Ratio" field displays 2.00 or higher before opening MT4/MT5.'
        ]
      },
      {
        id: 'cm-06',
        number: '06',
        title: 'TradingView: Measure Tool, Price Ranges & Volatility Reading',
        levelTag: 'Beginner',
        duration: '14 mins',
        summary: 'Use the Shift + Click ruler shortcut to calculate pip distance, elapsed candle bars, and percentage volatility instantly.',
        concept: 'Fast execution requires instant measurement. By holding the Shift key and clicking anywhere on a TradingView chart, you summon the Measure Ruler. This tool instantly reports the exact number of pips, points, bars, and time duration covered between two points. This prevents manual subtraction errors when calculating stop loss distances.',
        bulletPoints: [
          'Shift + Click Shortcut: Drag between two points to measure distance in pips and time duration.',
          'Price Range Tool: Creates a permanent box indicating exact pips and percentage change.',
          'Average True Range (ATR): Combine ruler measurements with 14-period ATR to determine if market volatility is normal or extreme.',
          'Bar Count: Understand how many bars a consolidation lasts before a breakout.'
        ],
        illustration: {
          type: 'steplist',
          title: 'Instant Pip Measurement Workflow',
          caption: 'Zero-Math Stop Loss Sizing',
          content: `Step 1: Locate your entry candle and desired Stop Loss swing wick
Step 2: Hold SHIFT and Click your planned entry price
Step 3: Move cursor to the Stop Loss level -> Tool displays: "-24.6 pips (246 points)"
Step 4: Now you know your SL is exactly 25 pips -> Input 25 pips into Lot Size Calculator`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'News announcement approaching; trader needs to know the average 15-minute candle range.',
          setup: 'Shift-dragged across previous 10 candles: average range was 8 pips.',
          outcome: 'News candle expanded to 45 pips (5x normal); trader correctly widened stop or waited for volatility to settle.',
          keyTakeaway: 'Always measure the average pip distance of your timeframe before defining stop loss distances.'
        },
        actionableChecklist: [
          'Practice using Shift + Click to measure 10 swing ranges in under 30 seconds.',
          'Ensure you read the second number in the ruler: pips (e.g., 18.4) not fractional points (184).',
          'Use the Date & Price Range tool when logging trade setups in your screenshot journal.'
        ]
      },
      {
        id: 'cm-07',
        number: '07',
        title: 'TradingView: Magnet Mode & Snapping Precision',
        levelTag: 'Intermediate',
        duration: '12 mins',
        summary: 'Activate Weak Magnet vs Strong Magnet to lock drawing anchors to exact high/low ticks without human estimation.',
        concept: 'Human eyesight is imprecise when zooming across multi-timeframe charts. If your trendline or Fibonacci retracement misses the exact high of a wick by 3 pips, your projected entry or target will be inaccurate. TradingView Magnet Mode automatically pulls your cursor and snaps drawing points directly to the open, high, low, or close of the nearest candlestick.',
        bulletPoints: [
          'Weak Magnet: Snaps to the nearest candle point only when your cursor is within a few pixels (recommended for flexibility).',
          'Strong Magnet: Aggressively snaps to candle points regardless of cursor distance (best for Fibonacci anchors).',
          'Temporary Magnet: Hold the Ctrl key (Windows) or Cmd key (Mac) while drawing to toggle magnet mode temporarily.',
          'Wick Precision: Crucial when marking tower tops, liquidity sweeps, and session highs.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Magnet Mode Precision Anchor',
          caption: 'Manual Estimation vs Magnet Snapping',
          content: `Manual Drawing (No Magnet):
   Cursor placed at: 1.08518  (Actual Wick High was 1.08532)
   Error: 1.4 Pips Discrepancy! Limit order may not trigger!
   
With Magnet Mode Enabled (Ctrl/Cmd Key):
   Cursor automatically SNAPS to exact OHLC tick:
   High: 1.08532  │  Low: 1.08410  │  Close: 1.08490
   Zero Discrepancy! Exact OHLC tick snapping enabled!`
        },
        realWorldExample: {
          pair: 'USD/JPY H1',
          context: 'Trader set a Buy Limit based on a manually drawn support line at 155.10.',
          setup: 'Actual structural wick low was 155.14. Price bounced from 155.14 and rallied 90 pips.',
          outcome: 'Trader missed the entire trade by 0.4 pips because they did not use Magnet snapping.',
          keyTakeaway: 'Always use Magnet mode when setting limit orders and Fibonacci retracement anchors.'
        },
        actionableChecklist: [
          'Turn on the Magnet icon on the left toolbar (select Weak Magnet).',
          'Use Ctrl/Cmd key shortcut to snap anchors to exact wick highs/lows.',
          'Verify Fib 0.0 and 1.0 coordinate prices match the candle High/Low in the status bar.'
        ]
      },
      {
        id: 'cm-08',
        number: '08',
        title: 'MT4/MT5: Crosshair Tool & Order Types Terminal School',
        levelTag: 'Beginner',
        duration: '18 mins',
        summary: 'Master the MT4/MT5 execution terminal: Crosshair (Middle Click), terminal tabs, Navigator, and one-click execution.',
        concept: 'MetaTrader remains the primary tool for funded account management. The Crosshair tool (Ctrl + F or Middle Mouse Click) is the engine of MT4/MT5: clicking and dragging between two points displays a 3-part code: [Number of Bars] / [Distance in Points] / [Current Price]. Understanding how to read points (10 points = 1 pip) is essential for entering trades in the F9 order window.',
        bulletPoints: [
          'Crosshair Shortcut (Ctrl + F or Scroll Wheel Click): Displays bar count, point distance, and price level.',
          'Reading Points vs Pips: A distance of "245" in MT4 equals 24.5 pips.',
          'One-Click Trading (Alt + T): Opens the quick buy/sell panel in the top-left chart corner.',
          'Terminal Window (Ctrl + T): Displays Balance, Equity, Margin, Free Margin, and open floating PnL.'
        ],
        illustration: {
          type: 'formula',
          title: 'Reading the MT4 Crosshair Display',
          caption: 'Deconstructing the 3-Number Output',
          content: `When you drag the Crosshair between two points, MT4 displays:
   
           [ 12 / 340 / 1.08840 ]
             │     │       │
             │     │       └── Current price coordinate at crosshair
             │     │
             │     └── Distance in POINTS: 340 points = 34.0 Pips
             │
             └── Number of Candlestick Bars between the two points`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader on MT5 wanted a 20-pip stop loss. Looked at crosshair output "200".',
          setup: 'Understood that 200 points = 20 pips. Entered 200 points into their EA stop loss parameter.',
          outcome: 'Trade protected with exact 20-pip stop loss without miscalculation.',
          keyTakeaway: 'Always remember: In MT4/MT5 5-digit brokers, 10 points = 1 pip.'
        },
        actionableChecklist: [
          'Press Middle Mouse Click to toggle the Crosshair tool instantly.',
          'Double check that you convert points to pips by dropping the last digit (e.g. 150 points = 15 pips).',
          'Press Ctrl + T to inspect your open positions and trailing stops.'
        ]
      },
      {
        id: 'cm-09',
        number: '09',
        title: 'Multi-Timeframe Fractal Alignment: Daily to M5',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'The Top-Down Analysis Protocol: How institutional traders align Daily narrative with H4 direction and M15/M5 execution.',
        concept: 'Financial markets are fractal—the same patterns occur on 1-minute charts as on monthly charts. However, higher timeframes always overpower lower timeframes. Professional trading requires a disciplined 3-tier top-down analysis: 1) Daily/H4 determines Market Narrative and Key Liquidity Pools; 2) H1 determines Structural Direction and Trend Confluence; 3) M15/M5 isolates the Precision Entry Trigger.',
        bulletPoints: [
          'Tier 1 (Daily / H4): Macro Direction & Major S/R. Are we in a Premium or Discount zone?',
          'Tier 2 (H1): Market Structure & Trend Confirmation. Is price making BOS or CHOCH?',
          'Tier 3 (M15 / M5): Execution Trigger. Wait for a pinbar, engulfing candle, or FVG tap.',
          'The Golden Rule: Never buy on M5 if H4 is actively slamming into a major Daily resistance block.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The Top-Down Multi-Timeframe Funnel',
          caption: 'From Macro Narrative to Sniper Execution',
          content: `[ DAILY CHART ] ──► Establishes the Macro Trend & Major Liquidity Target
       │             (e.g., Daily is Bullish; target is 1.1380 High)
       ▼
[ H4 / H1 CHART ] ──► Identifies the Key Pullback Zone & Structure
       │              (e.g., H1 pulled back into a 61.8% Discount FVG at 1.1265)
       ▼
[ M15 / M5 CHART ] ──► Snipers the Entry Candle with Minimal Stop Loss
                      (e.g., M5 Bullish Engulfing Candle confirms entry at 1.1267;
                       Stop Loss is only 12 pips instead of 50 pips on H4!)`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Trader saw a tempting M5 buy setup. Checked H4 chart first: H4 had just printed a massive Bearish Pinbar at Daily Resistance.',
          setup: 'Trader refrained from buying. 15 minutes later, M5 broke down 60 pips.',
          outcome: 'Saved account from a losing trade by respecting the Higher Timeframe narrative.',
          keyTakeaway: 'The lower timeframe is merely the vehicle; the higher timeframe is the road.'
        },
        actionableChecklist: [
          'Conduct your top-down analysis in strict order: Daily -> H4 -> H1 -> M15.',
          'Never execute a trade on M5 without checking the H4 trend first.',
          'Split your screen on TradingView to show H4 and M15 side by side.'
        ]
      },
      {
        id: 'cm-10',
        number: '10',
        title: 'Indicator Studio: 20/50 EMA Dynamic Support & RSI 14',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'Configure the institutional indicator stack: 20 Exponential Moving Average, 50 EMA, and 14-period RSI divergence.',
        concept: 'Indicators should never be used as standalone buy/sell generators; they must act as dynamic filters that confirm underlying price action. The 20 EMA represents short-term momentum; the 50 EMA represents medium-term trend direction. When the 20 EMA is above the 50 EMA and both slope upward, the market is in a confirmed bullish regime. The Relative Strength Index (RSI 14) measures momentum velocity; divergences between price highs and RSI highs reveal impending exhaustion.',
        bulletPoints: [
          '20 EMA (Exponential): Gives higher weight to recent prices; acts as dynamic support in aggressive trending markets.',
          '50 EMA: Represents the institutional baseline; a pullback into the 50 EMA offers high-probability trend continuation.',
          'EMA Crossover vs Separation: When 20 crosses 50, trend changes; when 20 separates widely from price, market is overextended.',
          'RSI 14 Divergence: When price prints a Higher High but RSI prints a Lower High (Bearish Divergence).'
        ],
        illustration: {
          type: 'chart',
          title: 'EMA Trend Confluence & RSI Divergence',
          caption: 'Spotting Exhaustion at Trend Peaks',
          content: `Price Action:
                   Peak 1            Peak 2 (Higher High)
                     /\                /\
                    /  \              /  \
                   /    \            /    \
   20 EMA ────────/──────\──────────/──────\───────► [ DYNAMIC SUPPORT ]
   50 EMA ────────────────\────────────────\───────► [ BASELINE TREND ]
  ────────────────────────────────────────────────────────────────
  RSI (14) Indicator:
                   Peak 1
                     /\
                    /  \             Peak 2 (LOWER HIGH = DIVERGENCE!)
                   /    \              /\
   70 Overbought ─/──────\────────────/──\─────────
                 /        \__________/    \________► Momentum Exhausted!`
        },
        realWorldExample: {
          pair: 'EUR/USD M15',
          context: 'EUR/USD was climbing steadily above both 20 and 50 EMAs.',
          setup: 'Price made a new high at 1.1315, but RSI printed 58 (down from 72 on previous high).',
          outcome: 'Bearish divergence triggered; price broke below 20 EMA and plummeted 45 pips to 50 EMA baseline.',
          keyTakeaway: 'Divergence warns you when a trend is running out of gas. Never buy into bearish RSI divergence.'
        },
        actionableChecklist: [
          'Add 20 EMA and 50 EMA to your chart template.',
          'Add RSI 14 with 70 overbought and 30 oversold horizontal levels.',
          'Look for trades where price pulls back into the gap between the 20 and 50 EMA.'
        ]
      }
    ]
  },

  // ==========================================
  // PILLAR 3: /strategy-vault — Strategy Vault Masterclass
  // ==========================================
  {
    id: '/strategy-vault',
    route: '/strategy-vault',
    number: '03',
    title: 'Strategy Vault Masterclass',
    subtitle: '21 Core Institutional Setups: SMC, FVG, CRT, Breaker Blocks & Bar Consensus',
    oneLineHook: 'Master high-win-rate setups including SMC Order Blocks, Fair Value Gaps (FVG), Candle Range Theory (CRT), Liquidity Sweeps, and Bar Charts.',
    badge: 'Edge Playbook',
    category: 'Strategy',
    overview: 'The institutional strategy vault contains 20 flagship quantitative, SMC/ICT (Inner Circle Trader), Candle Range Theory (CRT), and price-action setups tested over thousands of trading hours. Master Order Blocks, Fair Value Gaps, CRT CRH/CRL Purges, Liquidity Pools (BSL/SSL), Market Structure Shifts, and OTE Fibonacci Killzone execution.',
    learningOutcomes: [
      'Master Flagship 1: Tower Top / Tower Bottom Liquidity Sweep Reversal',
      'Master Flagship 2: 20/50 EMA Confluence Bounce & Trend Continuation',
      'Master Flagship 3: RSI 70/30 Momentum Divergence & Volume Exhaustion',
      'Master Flagship 4: London Open Breakout (11:00 AM EAT Volatility Drive)',
      'Master Flagship 5: Asian Range Liquidity Sweep & New York Reversal',
      'Master ICT/SMC 1: Order Blocks & 50% Mean Threshold Mitigation',
      'Master ICT/SMC 2: Fair Value Gaps (FVG) & Consequent Encroachment',
      'Master ICT/SMC 3: Buy-Side (BSL) & Sell-Side Liquidity (SSL) Pools',
      'Master ICT/SMC 4: Market Structure Shift (MSS) with Displacement vs CHoCH',
      'Master ICT/SMC 5: Optimal Trade Entry (OTE 62%-79%) & London/NY Killzones',
      'Master CRT: Candle Range Theory (CRH/CRL Purge, 50% Equilibrium & Reclaim)',
      'Execute multi-target partial scale-outs with disciplined breakeven rules'
    ],
    lessons: [
      {
        id: 'sv-01',
        number: '01',
        title: 'Flagship 1: The Tower Top Liquidity Sweep Reversal',
        levelTag: 'Advanced',
        duration: '24 mins',
        summary: 'The core reversal setup: Identifying exhausted parabolic green candles that sweep liquidity before an aggressive reversal.',
        concept: 'The Tower Top is an institutional distribution pattern. It forms when retail FOMO buyers chase 3 to 5 consecutive large green candles extended far above the 20 EMA, pushing RSI above 75-80. Institutions use this retail buying liquidity to unload long positions and initiate heavy short orders. The pattern is confirmed when an aggressive red candle closes below the open of the second-to-last green candle, creating a "tower" formation.',
        bulletPoints: [
          'Pre-Condition: 3+ strong green candles extended at least 25 pips above the 20 EMA on M15 or H1.',
          'RSI Confirmation: RSI 14 must be above 70 (ideally showing bearish divergence against previous high).',
          'Trigger Candle: A strong bearish engulfing candle closing below the midpoint of the prior green candle.',
          'Stop Loss: Placed 3 to 5 pips above the highest wick of the tower formation (SL > Entry for Sell).',
          'Take Profit: Target 1 at 20 EMA; Target 2 at 50 EMA or previous swing low (minimum 1:2.5 RRR).'
        ],
        illustration: {
          type: 'chart',
          title: 'Tower Top Reversal Anatomy',
          caption: 'Parabolic Expansion vs Exhaustion Drop',
          content: `                     [ TOWER PEAK: 1.35450 ]
                           ▲   ▲
                      ┌─┐ ┌─┐ ┌─┐ ┌─┐ <─── High Wick Sweeps Liquidity!
                      │ │ │ │ │ │ │█│
                      │ │ │ │ │ │ │█│ <─── Bearish Engulfing Candle
                      │ │ │ │ │ │ │█│      Closes BELOW green body!
                      │ │ │ │ │ │ │█│
                      └─┘ └─┘ └─┘ └█┘ ◄─── SELL ENTRY: 1.35100
                                   │
      Retail FOMO Buyers Chasing   ▼
      Parabolic Candles Extended   │  [ SHARP CASCADE DOWN ]
      Far Above 20 EMA!            │  Price crashes to 20 EMA & 50 EMA!
                                   ▼
                               [ TAKE PROFIT: 1.34440 (+66 Pips) ]`
        },
        realWorldExample: {
          pair: 'GBP/USD M15',
          context: 'Price spiked aggressively to 1.35450 with RSI at 83.2 during pre-London session.',
          setup: 'Tower top formed; giant red candle engulfed previous 2 candles, closing at 1.35100.',
          outcome: 'Sold at 1.35100 with SL above structure at 1.35300. Price collapsed to 1.34440 delivering +66 pips (1:3.3 RRR).',
          keyTakeaway: 'When price looks too good to be true and everyone is shouting "buy", institutions are preparing the tower trap.'
        },
        actionableChecklist: [
          'Check price distance from 20 EMA; if distance is > 20 pips on M15, do NOT buy.',
          'Verify RSI is overbought (>70).',
          'Wait for the bearish candle to completely CLOSE before entering the sell order.'
        ]
      },
      {
        id: 'sv-02',
        number: '02',
        title: 'Flagship 2: The 20/50 EMA Confluence Bounce',
        levelTag: 'Intermediate',
        duration: '20 mins',
        summary: 'The premier trend-continuation setup: entering pullbacks into the dynamic golden zone between the 20 and 50 EMA.',
        concept: 'In a healthy, sustainable trend, price does not move in a straight line; it breathes. As institutional algorithms trend-follow, they wait for shallow pullbacks into dynamic value areas rather than chasing highs. The "Value Zone" is the space between the 20 EMA (momentum) and 50 EMA (baseline). When price pulls back into this zone and prints a rejection wick (pinbar), it offers an exceptional risk-to-reward continuation entry.',
        bulletPoints: [
          'Trend Filter: 20 EMA must be cleanly above 50 EMA (for longs) or below 50 EMA (for shorts) with both lines sloping at 30°+.',
          'The Pullback: Price retraces back into the pocket between 20 and 50 EMA.',
          'Rejection Trigger: A hammer / pinbar candle touches the 50 EMA and closes back above the 20 EMA.',
          'Stop Loss: 3 pips below the 50 EMA or rejection wick low.',
          'Take Profit: Previous swing high (Target 1) and 1.618 Fibonacci extension (Target 2).'
        ],
        illustration: {
          type: 'diagram',
          title: '20/50 EMA Pullback Value Pocket',
          caption: 'High-Probability Trend Continuation',
          content: `                        Swing High
                            /\
                           /  \
     Impulse Wave         /    \   Pullback into Value Pocket
        /\               /      \         ┌──► [ REJECTION PINBAR ]
       /  \             /        \       ┌┴┐
      /    \           /          ▼      │ │  <── Wicks into 50 EMA
     /      \         /            \     └┬┘      Closes above 20 EMA!
    /        \_______/              \_____│
   /                                      ▲
──/───────────────────────────────────────┼────────► 20 EMA (Momentum)
──────────────────────────────────────────┴────────► 50 EMA (Support Floor)
                                          │
                                          └──► BUY ENTRY! Target New High!`
        },
        realWorldExample: {
          pair: 'EUR/USD H1',
          context: 'EUR/USD in confirmed H1 uptrend; 20 EMA at 1.1267, 50 EMA at 1.1242.',
          setup: 'Price pulled back to 1.1252, printed an H1 bullish pinbar rejecting the 50 EMA.',
          outcome: 'Entered at 1.1262, Stop Loss at 1.1237 (25 pips). Price surged to 1.1337 (+75 pips, 1:3 RRR).',
          keyTakeaway: 'Never chase an extended trend. Let the market come back to the 20/50 EMA pocket.'
        },
        actionableChecklist: [
          'Verify that 20 EMA and 50 EMA are NOT tangled or flat; they must be clearly fanned out.',
          'Ensure the pullback happens on lower volume / smaller candle bodies.',
          'Set Stop Loss strictly below the 50 EMA.'
        ]
      },
      {
        id: 'sv-03',
        number: '03',
        title: 'Flagship 3: RSI 70/30 Momentum Divergence & Exhaustion',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'Detect hidden weakness in trends by catching regular and hidden divergences between price swings and RSI 14 velocity.',
        concept: 'Price reflects transaction agreements; momentum indicators reflect the aggressive energy behind those transactions. When price pushes to a Higher High but RSI fails to reach a Higher High, it signals that fewer market participants are willing to buy at higher prices. This structural divergence frequently precedes sudden, high-velocity trend reversals.',
        bulletPoints: [
          'Regular Bearish Divergence: Price Higher High + RSI Lower High -> Impending Bearish Reversal.',
          'Regular Bullish Divergence: Price Lower Low + RSI Higher Low -> Impending Bullish Reversal.',
          'Hidden Divergence: Price Higher Low + RSI Lower Low -> Powerful Trend Continuation.',
          'Entry Filter: Do not enter on divergence alone; wait for price to break the nearest M15 minor swing low (CHOCH).'
        ],
        illustration: {
          type: 'chart',
          title: 'Regular Bearish Divergence Blueprint',
          caption: 'Price Makes Higher High while RSI Exhausts',
          content: `Price Chart:
                   Swing High 1          Swing High 2 (HIGHER HIGH)
                        /\                    /\
                       /  \                  /  \
                      /    \                /    \
                     /      \              /      \
                    /        \____________/        \──────► REVERSAL BREAKDOWN!
  ─────────────────────────────────────────────────────────────────────────
  RSI (14) Oscillator:
                   Peak 1 (Overbought)
                        /\
                       /  \              Peak 2 (LOWER HIGH!)
                      /    \                  /\
        RSI 70 Line ─/──────\────────────────/──\─────────────────────────
                    /        \              /    \
                   /          \____________/      \───────► MOMENTUM EXHAUSTION`
        },
        realWorldExample: {
          pair: 'USD/JPY H1',
          context: 'USD/JPY made a new weekly high at 156.40, but RSI printed 61 (down from 76 on previous high).',
          setup: 'H1 candle closed below the 20 EMA with clear divergence.',
          outcome: 'Short entered at 156.10, SL at 156.55. Price tumbled 110 pips down to 155.00 support.',
          keyTakeaway: 'Divergence gives you the confidence to stand against retail crowds at the top of market cycles.'
        },
        actionableChecklist: [
          'Draw a line connecting the price peaks and a line connecting the RSI peaks to verify divergence.',
          'Check that Peak 1 of the divergence was overbought (>70) or oversold (<30).',
          'Wait for a candle close below the 20 EMA before placing your market order.'
        ]
      },
      {
        id: 'sv-04',
        number: '04',
        title: 'Flagship 4: London Open Breakout (11:00 AM EAT Expansion)',
        levelTag: 'Intermediate',
        duration: '22 mins',
        summary: 'Capture the highest volume hour of the trading day: Exploiting the Asian session range sweep at 11:00 AM Nairobi time.',
        concept: 'Between 3:00 AM and 10:00 AM East Africa Time, the Asian session trades in a relatively tight consolidation. Retail breakout orders accumulate above the Asian High (Buy Stops) and below the Asian Low (Sell Stops). At 11:00 AM EAT, institutional London desks open. They typically engineer a false move (the "Judas Swing") to sweep Asian liquidity before initiating the real trend of the day.',
        bulletPoints: [
          'The Box: Mark the exact Asian session High and Low between 03:00 and 10:30 EAT.',
          'The Sweep (11:00 - 11:30 EAT): Price spikes 5 to 15 pips outside the Asian range to grab liquidity.',
          'The Reversal: Price quickly rejects back INSIDE the Asian range with an engulfing candle.',
          'The Target: The opposite side of the Asian range and the Daily Average True Range projection.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The London Open 11:00 AM EAT Execution Sequence',
          caption: 'Nairobi Time Session Blueprint',
          content: `Phase 1 (03:00 - 10:30 EAT): ASIAN RANGE ACCUMULATION
   Asian High: 1.2840  ──────────┬─────────────────────────────
                                 │  Range: ~25 Pips
   Asian Low:  1.2815  ──────────┴─────────────────────────────

Phase 2 (11:00 - 11:20 EAT): THE JUDAS LIQUIDITY SWEEP
   Price spikes up to 1.2852 (Sweeps Buy Stops above Asian High!)

Phase 3 (11:25 EAT): REJECTION CONFIRMATION
   M15 candle closes back at 1.2835 (INSIDE Asian Range) -> ENTER SHORT!

Phase 4 (12:00 - 15:30 EAT): EXPANSION TO OPPOSITE LIQUIDITY
   Price crashes through Asian Low (1.2815) and hits 1.2750 (+85 Pips!)`
        },
        realWorldExample: {
          pair: 'GBP/USD M15',
          context: 'Asian range was 1.2700 - 1.2725 (25 pips).',
          setup: 'At 11:15 AM EAT, London open spiked to 1.2736, then printed a massive bearish pinbar closing at 1.2718.',
          outcome: 'Entered Short at 1.2718 with SL at 1.2740 (22 pips). Price plummeted to 1.2640 (+78 pips).',
          keyTakeaway: 'The first breakout move at 11:00 AM EAT is frequently a fakeout trap. Wait for the trap to spring.'
        },
        actionableChecklist: [
          'Draw the Asian Range box on M15 chart at 10:30 AM EAT every single day.',
          'Do not place breakout stop orders at 10:59 AM EAT.',
          'Wait for a candle to sweep the high/low and close back inside the box before executing.'
        ]
      },
      {
        id: 'sv-05',
        number: '05',
        title: 'Flagship 5: Asian Range Sweep & New York Session Reversal',
        levelTag: 'Advanced',
        duration: '20 mins',
        summary: 'Trading the second major liquidity window: Catching New York reversal drives when London session trends exhaust.',
        concept: 'At 3:30 PM EAT, New York equity markets open and US institutional banks begin deploying liquidity. If the London session produced an aggressive one-way trend that has completed its Daily Average True Range (ADR), the New York open frequently engineers a profit-taking reversal. When this occurs into an H4 or Daily key level, it provides high-probability reversal setups.',
        bulletPoints: [
          'London Trend Exhaustion: Price has moved 70+ pips during the London session without a meaningful pullback.',
          'HTF Key Level: Price reaches a Daily support or resistance level or major liquidity pool between 3:00 PM and 5:00 PM EAT.',
          'US Economic News: Correlate with 3:30 PM EAT US economic releases (Core Retail Sales, GDP, CPI).',
          'Execution: Look for M15 Change of Character (CHOCH) after 3:30 PM EAT.'
        ],
        illustration: {
          type: 'chart',
          title: 'London Expansion into New York Reversal',
          caption: 'Session Handover Liquidity Architecture',
          content: `Asian Range       London Session Expansion          New York Session Reversal
 (03:00 - 10:00)     (11:00 - 15:00 EAT)              (15:30 - 19:30 EAT)
                    ┌────────────────────────────┐
                    │ Heavy One-Way Trend Drive  │
                    │ Moving 80 Pips Higher      │
                    │ Exhausts Daily ADR         │
                    └────────────────────────────┘
                               ▲
                              / 
                             /                    Hits Daily Major Resistance!
                            /                     ┌──► [ M15 CHOCH REVERSAL ]
                           /                      ▼
    ┌──────────┐          /                        \
    │ Tight    │         /                          \  New York Institutional
    │ Sideways │        /                            \ Reversal Sells Off
    │ Range    │_______/                              ▼ 50-70% of London Move!
    └──────────┘`
        },
        realWorldExample: {
          pair: 'EUR/USD M15',
          context: 'EUR/USD pumped 90 pips in London session, reaching major Daily resistance at 1.0900 at 3:15 PM EAT.',
          setup: 'At 3:30 PM EAT, US Initial Jobless Claims released; M15 printed a bearish engulfing candle breaking structure.',
          outcome: 'Sold at 1.0885 with SL at 1.0910. Price retraced 55 pips into 1.0830.',
          keyTakeaway: 'The New York session often undoes the London move. Recognize when a trend has reached exhaustion.'
        },
        actionableChecklist: [
          'Check the Daily Average True Range (ATR); if market has already moved 100% of ATR, do NOT buy new highs.',
          'Check ForexFactory calendar for 3:30 PM EAT red folder USD news.',
          'Look for M15 structural breakdown between 3:30 PM and 5:00 PM EAT.'
        ]
      },
      {
        id: 'sv-06',
        number: '06',
        title: 'Fair Value Gap (FVG) Mitigation Fill Setup',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'How to enter high-probability trades by identifying unmitigated 3-candle imbalances and waiting for equilibrium fills.',
        concept: 'Institutional algorithmic execution creates imbalances in the order book when large market orders overwhelm opposing limit orders. This leaves a 3-candle price imbalance called a Fair Value Gap (FVG). Algorithms are programmed to return to these imbalances to "rebalance" price before continuing the dominant trend. Trading FVG mitigation provides razor-thin stop losses and exceptional risk-to-reward.',
        bulletPoints: [
          'Identifying the FVG: Candle 1’s high does not touch Candle 3’s low in a bullish move (or vice versa in bearish).',
          'Consequent Encroachment (C.E.): The 50% midpoint of the FVG zone. The highest probability reaction point.',
          'Patience Rule: Never enter while price is impulsing away; wait for the gradual, low-volume retracement into the FVG.',
          'Invalidation: If a candle closes completely through the opposite side of the FVG, the setup is invalidated.'
        ],
        illustration: {
          type: 'diagram',
          title: 'FVG Mitigation & Consequent Encroachment',
          caption: 'Precision Entry at the 50% Midpoint',
          content: `Bullish Trend:
                      Candle 2 (Displacement Candle)
                            ┌───┐
                            │   │
   Candle 3 Low: 1.1280 ────┼───┼──────┐
                            │   │      │
       [ FVG ZONE ]         │   │      ├─► Consequent Encroachment (50%): 1.1267
                            │   │      │   (PRECISE LIMIT ENTRY LEVEL!)
   Candle 1 High: 1.1254 ───┼───┼──────┘
                            │   │
                            └───┘
   Retracement: Price gently taps 1.1267 (C.E.) and rockets upward!`
        },
        realWorldExample: {
          pair: 'GBP/USD M15',
          context: 'H1 trend was bullish; M15 formed an FVG between 1.3485 and 1.3505 after UK GDP data.',
          setup: 'Price drifted down into 1.3495 (50% midpoint). Placed Buy Limit with 12-pip stop loss at 1.3483.',
          outcome: 'Price wicked 1.3494, filled the order, and surged 60 pips (1:5 RRR).',
          keyTakeaway: 'FVGs give you concrete price zones where institutions left unfinished business.'
        },
        actionableChecklist: [
          'Mark only FVGs that resulted in a clear Break of Structure (BOS).',
          'Set your entry at the 50% midpoint (Consequent Encroachment) of the gap.',
          'Place Stop Loss 2 pips beyond the origin candle wick.'
        ]
      },
      {
        id: 'sv-07',
        number: '07',
        title: 'Break of Structure (BOS) vs Change of Character (CHOCH)',
        levelTag: 'Advanced',
        duration: '20 mins',
        summary: 'Differentiate between trend continuation signals (BOS) and early trend reversal signals (CHOCH).',
        concept: 'Market structure clarity prevents you from mistaking a minor counter-trend pullback for a major trend reversal. A Break of Structure (BOS) occurs when price breaks a swing point in the direction of the established trend, confirming continuation. A Change of Character (CHOCH) occurs when price breaks the most recent swing point in the OPPOSITE direction of the established trend, signaling the first warning of a structural shift.',
        bulletPoints: [
          'BOS (Continuation): Uptrend breaks Higher High; Downtrend breaks Lower Low. Confirms ongoing momentum.',
          'CHOCH (Reversal): Uptrend breaks Higher Low; Downtrend breaks Lower High. Confirms trend exhaustion.',
          'Candle Body Rule: A wick break is merely a liquidity sweep; a true BOS/CHOCH requires a solid candle BODY close.',
          'Multi-Timeframe Confluence: An M15 CHOCH is most powerful when it occurs at an H4 Order Block.'
        ],
        illustration: {
          type: 'diagram',
          title: 'BOS vs CHOCH Comparison',
          caption: 'Structural Shift vs Trend Continuation',
          content: `Uptrend:
          (HH1)           (HH2)                 (HH3)
           /\              /\                    /\
          /  \            /  \                  /  \
         /    \   (HL1)  /    \   (HL2)        /    \
        /      \   /\   /      \   /\         /      \
       /        \_/  \_/        \_/  \       /        \
                    │                 │                ▼
                    └── BOS 1         └── BOS 2        Price breaks HL2!
                   (Continuation)    (Continuation)    ═════════════════
                                                       THIS IS A CHOCH!
                                                       (Trend Reversal)`
        },
        realWorldExample: {
          pair: 'AUD/USD H1',
          context: 'AUD/USD was in a steady downtrend making lower highs and lower lows.',
          setup: 'At 0.6985, price rallied aggressively and closed an H1 candle above the previous Lower High at 0.7015 (CHOCH).',
          outcome: 'Trader waited for a pullback to the new Higher Low and entered long, catching a 90-pip rally.',
          keyTakeaway: 'Always wait for the candle body to close beyond structure to confirm a genuine CHOCH.'
        },
        actionableChecklist: [
          'Never trade a CHOCH based on a wick; demand a full candle close on your operational timeframe.',
          'Label your charts explicitly with "BOS" (trend continuation) and "CHOCH" (trend reversal).',
          'Look for trades in the direction of Higher Timeframe BOS.'
        ]
      },
      {
        id: 'sv-08',
        number: '08',
        title: 'Support Turned Resistance (S/R Flip) with Volume Climax',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'How to enter high-confidence breakout retests when broken multi-day floors flip into impenetrable ceilings.',
        concept: 'When a strong support floor is broken by institutional volume, trapped buyers who held positions through the drop look to exit at breakeven when price returns to that level. Simultaneously, breakout sellers look to add to short positions. This creates an imbalance of heavy sell orders at the former support level, causing it to flip into hardened resistance.',
        bulletPoints: [
          'Floor Identification: Support must have been tested and defended at least twice previously.',
          'The Clean Break: Price must penetrate the level with a large displacement candle, not hesitant consolidation.',
          'The Low-Volume Retest: Price slowly crawls back to retest the underbelly of the broken floor.',
          'Rejection Confirmation: Look for a bearish pinbar or engulfing candle at the exact retest level.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Mechanical S/R Flip',
          caption: 'Trapped Longs Exiting at Breakeven',
          content: `Support Floor Tested 3 Times:
     Touch 1          Touch 2          Touch 3
       \/               \/               \/
   ══════════════════════════════════════════════════════ [ SUPPORT: 1.1267 ]
                                          │
                                          ▼ Aggressive Institutional Breakdown!
                                          │ (Longs are now trapped at -$30/pip!)
                                          ▼
                         Retest Rally ───►═══════════════ [ NOW RESISTANCE! ]
                                          ▲ Trapped buyers sell to get out at $0!
                                          │ New breakout sellers add shorts!
                                          ▼
                                      CASCADE DOWN TO 1.1190`
        },
        realWorldExample: {
          pair: 'EUR/USD H4',
          context: 'The 1.1320 level was rock-solid support for 10 trading sessions.',
          setup: 'US Non-Farm Payrolls broke 1.1320 down to 1.1260. Three days later, price pulled back to 1.1318.',
          outcome: 'Printed an H4 shooting star pinbar. Sold at 1.1312, dropped 140 pips over the next week.',
          keyTakeaway: 'The best trades are simple. S/R flips provide crystal clear stop loss parameters.'
        },
        actionableChecklist: [
          'Identify horizontal levels that have been tested at least twice on the H4 chart.',
          'Set alerts 5 pips before the S/R flip level to prepare your entry.',
          'Place Stop Loss 15 pips above the broken support level.'
        ]
      },
      {
        id: 'sv-09',
        number: '09',
        title: 'Precision Invalidation & Stop Loss Placement Logic',
        levelTag: 'Advanced',
        duration: '18 mins',
        summary: 'Stop placing arbitrary 20-pip stops. Place stops where your trade thesis is mathematically and structurally proven wrong.',
        concept: 'Amateur traders place stop losses based on where they feel comfortable losing money (e.g. "I always use a 15-pip stop"). Professional traders place stop losses based on structural market invalidation—the exact price level where, if reached, the trade thesis is 100% invalidated. If your trade thesis is a bounce from an Order Block, your stop loss belongs 3 pips behind that Order Block, not arbitrarily midway through it.',
        bulletPoints: [
          'Structural Invalidation: The point where market structure violates your thesis (e.g., higher low broken).',
          'Liquidity Buffer: Always add 3 to 5 pips of buffer beyond wicks to account for broker spread widening.',
          'Never Move Stop Loss Further Away: Moving a stop loss is the single fastest way to blow a trading account.',
          'Breakeven Rule: Only move your stop loss to entry (Breakeven) after price has cleared 1R and created a new structural swing.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Structural Stop Loss vs Arbitrary Stop Loss',
          caption: 'How to Prevent Getting Wicked Out',
          content: `Amateur Stop Loss (Arbitrary 15 Pips):
   Entry: 1.1267 ──► Stop placed at 1.1252 (Random 15 pips!)
   Market wicks down to 1.1249 (Sweeps liquidity), triggers stop, then rallies!
   Result: TRADER STOPPED OUT AT LOSS, MARKET THEN GOES TO TARGET!
   
Professional Structural Stop Loss:
   Entry: 1.1267
   Structural Swing Low Wick: 1.1247
   Liquidity Buffer (+3 pips): Stop placed at 1.1244!
   Market wicks to 1.1249 -> Misses pro stop by 5 pips -> Rockets to 1.1337!
   Result: TRADE WINS FULL 3R PROFIT!`
        },
        realWorldExample: {
          pair: 'GBP/JPY',
          context: 'Trader buying an M15 EMA bounce placed stop 2 pips below the 50 EMA without checking the recent wick.',
          setup: 'Spread widened by 3 pips during a London session minor spike; stopped out instantly before a 120-pip rally.',
          outcome: 'Learned to always add a 5-pip buffer beyond the extreme wick on high-volatility pairs.',
          keyTakeaway: 'Give your trades breathing room by anchoring stops to structural market invalidation.'
        },
        actionableChecklist: [
          'Always identify the structural invalidation point BEFORE calculating your lot size.',
          'Add 3 pips of buffer on EUR/USD and 5 pips on GBP/JPY and Gold to cover spread spikes.',
          'Never widen a stop loss once an order is live.'
        ]
      },
      {
        id: 'sv-10',
        number: '10',
        title: 'Multi-Target Take Profit & Trailing Stop Management',
        levelTag: 'Advanced',
        duration: '20 mins',
        summary: 'Lock in profits systematically: Scaling out 50% at 1:2 RRR, moving to breakeven, and trailing runners for 1:5+ windfalls.',
        concept: 'Entering a trade is only 20% of the game; trade management determines whether you achieve long-term profitability. Professional prop firm traders rarely hold 100% of their position to an ambitious target. They utilize a multi-target scale-out model: when price reaches Target 1, they close 50% of the position, bank realized profit, and move the stop loss to Breakeven. The remaining 50% position trails behind structural swing points.',
        bulletPoints: [
          'Target 1 (50% Volume): Bank profit at 1:2 RRR or the nearest opposing liquidity pool.',
          'Breakeven Shift: Immediately move stop loss to Entry Price once Target 1 is secured.',
          'Target 2 (25% Volume): Close at major Higher Timeframe key level or 1:4 RRR.',
          'Runner (25% Volume): Trail behind H1 swing lows/highs until market structure formally changes.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The 3-Tier Institutional Scale-Out Model',
          caption: 'Guaranteed Profit & Stress-Free Execution',
          content: `Total Position Size: 1.00 Standard Lot
Risk: $200 (20 Pips Stop Loss)
Target 1 Distance: +40 Pips (1:2 RRR)
Target 2 Distance: +80 Pips (1:4 RRR)

Step 1: Price reaches +40 Pips (+1:2 RRR)
   └── CLOSE 50% OF LOT (0.50 Lot closed = +$200 CASH BANKED!)
   └── MOVE STOP LOSS TO BREAKEVEN (Entry Price: 1.1267)
   └── TRADE IS NOW 100% RISK-FREE! MAXIMUM WORST OUTCOME IS +$200!

Step 2: Price reaches +80 Pips (+1:4 RRR)
   └── CLOSE 25% OF LOT (0.25 Lot closed = +$200 ADDITIONAL CASH!)

Step 3: Trail remaining 0.25 Lot behind H1 Higher Lows for ultimate runner profit!`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader took a 1.00 lot long; at +45 pips, closed 0.50 lot (+$225) and moved SL to BE.',
          setup: 'US Federal Reserve speaker caused a sudden flash drop of 50 pips.',
          outcome: 'Stopped out at breakeven on remaining 0.50 lot. Account walked away with +$225 net profit instead of a loss.',
          keyTakeaway: 'Scaling out eliminates emotional anxiety and protects your capital against sudden market reversals.'
        },
        actionableChecklist: [
          'Calculate Target 1 (1:2 RRR) and mark it on your chart before entering.',
          'Practice partial close in MT4/MT5: Modify order -> Volume: 0.05 -> Click Close.',
          'Never move stop loss to breakeven prematurely before price has cleared 1.5R to 2R.'
        ]
      },
      {
        id: 'sv-11',
        number: '11',
        title: 'ICT Masterclass: Order Blocks (OB) & Mean Threshold (50% Mitigation Matrix)',
        levelTag: 'Advanced',
        duration: '24 mins',
        summary: 'Identify the exact last opposite candle before institutional displacement, and use the 50% Mean Threshold for sniper limit entries.',
        concept: 'An ICT Order Block is not just standard support or resistance. It is the footprint of smart money algorithmic accumulation or distribution. A Bullish Order Block is the last down-close (bearish) candle prior to an aggressive upward displacement that breaks market structure (MSS). A Bearish Order Block is the last up-close (bullish) candle before an aggressive drop. The 50% midpoint of the candle body is known as the "Mean Threshold" (M.T.). Algorithms will typically tap the top of the body or retrace to the Mean Threshold; if candle bodies close beyond the Mean Threshold, the Order Block is considered violated.',
        bulletPoints: [
          'High-Probability OB Criteria: Must have caused displacement and created an unmitigated Fair Value Gap.',
          'Mean Threshold (50%): The algorithmic equilibrium of the candle body. Ideal limit order placement zone.',
          'Wick vs Body Rule: Wick penetrations of the Mean Threshold are valid; a full candle body CLOSE beyond it invalidates the block.',
          'Breaker Block Evolution: When an Order Block fails to hold price after liquidity has been swept, it flips into a Breaker Block.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Bearish Order Block & Mean Threshold Anatomy',
          caption: 'Smart Money Distribution & Sniper Limit Fill',
          content: `   [ BEARISH ORDER BLOCK ]
    (Last Up-Close Green Candle)
           High Wick: 1.3545
               ┌┴┐
         ┌─────┤ ├─────┐  ◄── Open: 1.3520
         │     │ │     │
    ─────┼─────┼─┼─────┼─────► MEAN THRESHOLD (50% Midpoint): 1.3505 (LIMIT SELL ENTRY!)
         │     │█│     │
         └─────┤█├─────┘  ◄── Close: 1.3490
               └┬┘
                │
                ▼
         [ AGGRESSIVE RED DISPLACEMENT CANDLE ]
         Drops 45 Pips & Breaks Previous Low!
                │
         Price slowly retraces to 1.3505 (Taps Mean Threshold) -> ACCELERATES DOWN!`
        },
        realWorldExample: {
          pair: 'GBP/USD H1',
          context: 'At London Open, GBP/USD printed an H1 green candle followed by an aggressive 60-pip cascade breaking previous day low.',
          setup: 'Trader marked the H1 green candle body (1.2880 to 1.2920) and calculated Mean Threshold at 1.2900.',
          outcome: 'Price retraced into 1.2902 at 15:30 EAT NY open, triggered sell order, and tumbled 95 pips.',
          keyTakeaway: 'The Mean Threshold gives you the most favorable risk-reward entry with minimal drawdown.'
        },
        actionableChecklist: [
          'Only mark Order Blocks that directly produced a Market Structure Shift (MSS).',
          'Measure the candle body with the 50% Fibonacci or rectangle midpoint to find the Mean Threshold.',
          'Place Stop Loss 3 to 5 pips beyond the Order Block extreme wick.'
        ]
      },
      {
        id: 'sv-12',
        number: '12',
        title: 'ICT Masterclass: Fair Value Gaps (FVG) & Consequent Encroachment (C.E.)',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'Trade 3-candle algorithmic delivery imbalances by targeting Consequent Encroachment (50% midpoint) for precision wholesale entries.',
        concept: 'Institutional market makers operate automated pricing algorithms that must maintain balanced price delivery. When large institutional orders enter the market with extreme force, price skips tick levels, leaving an imbalance where only one side of the market was delivered (buy-side or sell-side only). This creates a 3-candle Fair Value Gap (FVG). In a bullish FVG, Candle 1 high does not overlap Candle 3 low. The 50% midpoint of this empty gap is termed "Consequent Encroachment" (C.E.). Institutional limit orders rest at C.E. waiting for price to rebalance.',
        bulletPoints: [
          '3-Candle Imbalance: Candle 1 (preceding), Candle 2 (large displacement impulse), Candle 3 (following candle).',
          'Consequent Encroachment (C.E.): The 50% midpoint of the imbalance between Candle 1 wick and Candle 3 wick.',
          'Premium vs Discount: Bullish FVGs in Discount (< 50% of the dealing range) have the highest win rate.',
          'Inversion FVG: When price blasts through an FVG without respecting it, that gap flips into an opposite support/resistance zone.'
        ],
        illustration: {
          type: 'chart',
          title: '3-Candle FVG & Consequent Encroachment Matrix',
          caption: 'How Algorithmic Imbalance is Rebalanced',
          content: `   [ Candle 1 ]           [ Candle 2 (Displacement) ]            [ Candle 3 ]
        High                         Large Bullish                       Low
         ┌─┐                              ┌─┐                            ┌─┐
         │ │                              │ │                            │ │
    ─────┴─┴──────────────────────────────┤ │                            │ │  ◄── Candle 3 Low: 1.1282
                                          │ │
         ═════════════════════════════════╪═╪═══════════════════════════════  ◄── CONSEQUENT ENCROACHMENT: 1.1267 (50%)
                 [ FAIR VALUE GAP ]       │ │                                     (OPTIMAL LIMIT BUY ORDER!)
    ──────────────────────────────────────┼─┼────────────────────────────┬─┬  ◄── Candle 1 High: 1.1252
                                          │ │                            └─┘
                                          └─┘
    Price returns calmly to 1.1267 (Taps C.E.) -> Fills institutional orders -> Rallies +50 Pips!`
        },
        realWorldExample: {
          pair: 'EUR/USD M15',
          context: 'At 15:30 EAT US Core Retail Sales, EUR/USD surged 35 pips, leaving an M15 FVG between 1.1252 and 1.1282.',
          setup: 'Trader set a Buy Limit order at the 50% Consequent Encroachment (1.1267) with SL at 1.1247 (20 pips).',
          outcome: 'At 16:45 EAT, price retraced to 1.1268, wicked 1.1264, filled the order, and exploded to 1.1325 (+58 pips).',
          keyTakeaway: 'Never chase the displacement candle. Algorithms almost always return to fill the imbalance.'
        },
        actionableChecklist: [
          'Use the Rectangle tool to highlight the gap between Candle 1 wick and Candle 3 wick.',
          'Set a price alert at the 50% Consequent Encroachment line.',
          'Verify that Higher Timeframe (H1 or H4) directional bias agrees with the FVG trade direction.'
        ]
      },
      {
        id: 'sv-13',
        number: '13',
        title: 'ICT Masterclass: Liquidity Pools (BSL & SSL) & Induced Retail Traps',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'Understand why institutions hunt equal highs (Buy-Side Liquidity) and equal lows (Sell-Side Liquidity) before making true trend runs.',
        concept: 'Institutional market participants cannot buy with $500 Million without someone else selling to them. Liquidity pools are areas where retail traders place resting stop-loss orders. Above equal highs (Double Tops, Previous Day Highs) sit resting Buy Stops (Buy-Side Liquidity / BSL). Below equal lows (Double Bottoms, Previous Day Lows) sit resting Sell Stops (Sell-Side Liquidity / SSL). Smart money algorithms intentionally drive price into these pools to trigger retail stops, absorbing all the liquidity to fuel their true contrary positions.',
        bulletPoints: [
          'Buy-Side Liquidity (BSL): Resting Buy Stops above obvious swing highs, double tops, and daily/weekly highs.',
          'Sell-Side Liquidity (SSL): Resting Sell Stops below obvious swing lows, double bottoms, and daily/weekly lows.',
          'Inducement: A minor swing high or low engineered to tempt impatient retail traders into early positioning.',
          'Turtle Soup Setup: Price purges 5 to 15 pips through an obvious liquidity pool, then immediately rejects with a wick.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Buy-Side Liquidity (BSL) Hunt & Reversal',
          caption: 'Smart Money Sweeps Retail Breakout Traders',
          content: `Retail "Double Top Resistance":
          High 1                    High 2
            /\                        /\
           /  \                      /  \
    ══════/════\════════════════════/════\══════════════════════ [ RETAIL RESISTANCE: 1.3530 ]
                                          \                        ▲
                                           \                       │ Retail Buy Stops (BSL) Accumulating Here!
                                            \                      ▼
                                             \                 [ LIQUIDITY PURGE / SWEEP ]
                                              \                 Spikes to 1.3545! (Grabs BSL)
                                               \                ▲
                                                \              ┌┴┐ Bearish Rejection Wick!
                                                 \             │█│ Closes back BELOW 1.3530!
                                                  \____________│█│ ◄── INSTITUTIONAL SELL ENTRY!
                                                               └┬┘
                                                                ▼
                                                        CRASHES 70 PIPS TO SSL!`
        },
        realWorldExample: {
          pair: 'XAU/USD (Gold) M15',
          context: 'Gold formed equal highs at $3,968.50 Spot ($4,052 Futures) during Asian session, prompting retail traders to place Buy Stops right above.',
          setup: 'At 10:30 AM EAT London open, Spot spiked to 3,972.00, sweeping the BSL, and printed an M15 shooting star pinbar closing at 3,962.',
          outcome: 'Entered Short at 3,961.00 with SL at 3,975.00 (strictly above live candle). Price dropped to 3,932.00 (+$29 move, 1:2.1 RRR).',
          keyTakeaway: 'Always anchor Stop Loss directly above your active chart feed (Spot ~3955 or Futures ~4041) so your order is never rejected.'
        },
        actionableChecklist: [
          'Mark Previous Day High (PDH) and Previous Day Low (PDL) on every pair at 09:00 AM EAT.',
          'Mark obvious Equal Highs (EQH) and Equal Lows (EQL) with horizontal rays labeled "BSL" and "SSL".',
          'Do NOT trade breakouts of equal highs unless accompanied by confirmed displacement and macro news drivers.'
        ]
      },
      {
        id: 'sv-14',
        number: '14',
        title: 'ICT Masterclass: Market Structure Shift (MSS) vs False CHoCH with Displacement',
        levelTag: 'Advanced',
        duration: '20 mins',
        summary: 'Distinguish between a deceitful wick sweep and a genuine algorithmic displacement that confirms an institutional change in trend.',
        concept: 'Many traders lose money trying to trade every "Change of Character" (CHoCH) they see on 1-minute or 5-minute charts. Most of these are merely liquidity sweeps or internal consolidation wicks. A genuine ICT Market Structure Shift (MSS) requires "Displacement"—an energetic, forceful price move characterized by consecutive large-bodied candles that close with authority past the swing point and leave an unmitigated Fair Value Gap behind. Without displacement and an FVG, a break is presumed to be a trap.',
        bulletPoints: [
          'Wick vs Body Rule: A wick beyond a swing high/low is a LIQUIDITY SWEEP. Only a solid candle BODY close confirms MSS.',
          'Displacement Signature: Wide-range candles with minimal wicks, demonstrating institutional commitment.',
          'FVG Prerequisite: A valid MSS MUST leave an unmitigated Fair Value Gap in the displacement leg.',
          'Higher Timeframe Alignment: An M15 MSS is only tradeable if it occurs at a Higher Timeframe (H1/H4) Key Level or Liquidity Pool.'
        ],
        illustration: {
          type: 'chart',
          title: 'False Wick Sweep vs Genuine MSS with Displacement',
          caption: 'Visual Identification of True Institutional Shifts',
          content: `Scenario A: FALSE BREAKOUT (Liquidity Sweep Trap)
        Swing High: 1.3525 ───┬──────────────────┐
                              │ Wick spikes to   │  Candle closes back at 1.3515!
                              │ 1.3535 then wicks│  NO BODY CLOSE = NO MSS!
                              ▼                  ▼  (Trap for retail breakout buyers)

Scenario B: GENUINE MARKET STRUCTURE SHIFT (MSS)
        Swing High: 1.3525 ───┬──────────────────┐
                              │                  │
                              │ Huge Green Body  │  Closes at 1.3560 with authority!
                              │ Displaces Market │  Leaves Fair Value Gap below!
                              ▼                  ▼  ═══════════════════════════════
                                                    GENUINE MSS CONFIRMED!
                                                    Wait for FVG retest to buy!`
        },
        realWorldExample: {
          pair: 'USD/JPY M15',
          context: 'USD/JPY pulled back to 158.00 key level, then an M15 candle closed with a large body above 158.45, leaving an FVG.',
          setup: 'Trader waited for price to pull back into the M15 FVG at 158.250 and entered Long with 25-pip stop loss at 158.000.',
          outcome: 'Price surged 110 pips over the next 4 hours to 159.350.',
          keyTakeaway: 'Displacement is the signature of institutional algorithms. Never trade structure shifts without it.'
        },
        actionableChecklist: [
          'Look for displacement candles that are 2x to 3x larger than the average recent candle size.',
          'Confirm that the displacement leg left behind an open Fair Value Gap.',
          'Wait for price to retrace into the FVG before placing your limit order.'
        ]
      },
      {
        id: 'sv-15',
        number: '15',
        title: 'ICT Masterclass: Optimal Trade Entry (OTE 62%-79%) & London/NY Killzones',
        levelTag: 'Advanced',
        duration: '26 mins',
        summary: 'Combine Fibonacci discount pricing (0.618 - 0.705 - 0.786) with the London (10:00-12:00 EAT) and NY (15:30-17:30 EAT) Killzone clocks.',
        concept: 'Price without Time is meaningless; Time without Price is useless. In ICT methodology, institutional high-frequency algorithms execute during specific time windows called "Killzones". Outside these killzones, algorithms consolidate and engineer liquidity. Inside the London Killzone (10:00 - 12:00 EAT) and New York Killzone (15:30 - 17:30 EAT), algorithms expand price into discount/premium value areas. The Optimal Trade Entry (OTE) is the 0.618 to 0.786 Fibonacci retracement of the displacement impulse, with 0.705 acting as the sweet spot.',
        bulletPoints: [
          'London Killzone (10:00 - 12:00 EAT): Look for the Judas Swing (false move sweeping Asian High/Low) into OTE.',
          'New York Killzone (15:30 - 17:30 EAT): London/NY overlap brings peak interbank liquidity. Perfect for trend continuation or reversal.',
          'OTE Golden Pocket: 0.618 (Deep Discount), 0.705 (ICT Sweet Spot), 0.786 (Extreme Discount).',
          'Equilibrium (0.50): Never buy above 0.50 (Premium); never sell below 0.50 (Discount).'
        ],
        illustration: {
          type: 'steplist',
          title: 'The Time + Price Institutional Execution Blueprint',
          caption: 'Nairobi Time (EAT) Institutional Schedule',
          content: `03:00 - 10:00 EAT: ASIAN ACCUMULATION
   └── Asian High and Low marked as liquidity pools. No trade zone.

10:00 - 12:00 EAT: LONDON KILLZONE (JUDAS SWING & EXPANSION)
   └── 10:15 EAT: Judas Swing spikes through Asian High (Sweeps Buy Stops).
   └── 10:45 EAT: M15 MSS prints downward displacement with an FVG!
   └── 11:15 EAT: Price retraces into the 0.705 OTE Golden Pocket.
   └── EXECUTION: SELL ENTRY! Target Asian Low & Daily ADR.

15:30 - 17:30 EAT: NEW YORK KILLZONE (CONTINUATION / REVERSAL)
   └── US Macro news release at 15:30 EAT.
   └── Retracement into London afternoon FVG -> Second high-probability leg!`
        },
        realWorldExample: {
          pair: 'GBP/USD M15',
          context: 'At 10:30 AM EAT, London open pushed price to 1.35450, sweeping Asian High. M15 candle closed back at 1.35100.',
          setup: 'Fibonacci pulled from 1.3485 (low) to 1.3545 (high). Retracement tapped 0.705 OTE at 1.3508 with 20 EMA confluence.',
          outcome: 'Sold at 1.35100 with SL at 1.35480. Price dropped to 1.34450 (+65 pips, 1:1.7 RRR).',
          keyTakeaway: 'Trading inside the Killzones guarantees you trade alongside institutional liquidity, never against it.'
        },
        actionableChecklist: [
          'Set a daily alarm on your phone for 09:50 AM EAT to prepare for the London Killzone.',
          'Set an alarm for 15:15 PM EAT to prepare for the New York Killzone.',
          'Apply Fibonacci Retracement only on displacement waves and execute at the 0.62 - 0.79 OTE zone.'
        ]
      },
      {
        id: 'sv-16',
        number: '16',
        title: 'ICT Masterclass: The London Judas Swing Breakdown (10:00 - 11:30 AM EAT)',
        levelTag: 'Advanced',
        duration: '24 mins',
        summary: 'Deconstruct why London Open intentionally produces an aggressive deceptive move sweeping the Asian Range highs/lows before reversing into the true daily trend.',
        concept: 'The London Judas Swing is the premier algorithmic trap of the European morning session. During the Asian Session (03:00 - 10:00 EAT), the market consolidates into a narrow range. Impatient retail breakout traders place Buy Stops above the Asian high and Sell Stops below the Asian low. When London opens at 10:00 AM EAT, institutional algorithms intentionally inject aggressive fake volume to drive price through the Asian High/Low, triggering all retail breakout orders. Once the resting liquidity is absorbed by Tier-1 dealing desks, price violently rejects, prints an M15 Market Structure Shift (MSS), and cascades in the true institutional direction for the remainder of the day.',
        bulletPoints: [
          'The 30-Minute Patience Rule: Never execute between 10:00 and 10:15 AM EAT. Let the Judas fakeout manifest first.',
          'Liquidity Sweep Threshold: The Judas Swing typically pierces the Asian high/low by 8 to 22 pips before stalling.',
          'Displacement Confirmation: Demand an M5 or M15 candle closing firmly back INSIDE the Asian range before shorting/buying.',
          'Targeting the Opposing Pool: A Judas sweep of the Asian High has its primary algorithmic objective at the Asian Low.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Mechanical Anatomy of a London Judas Swing',
          caption: 'How Institutions Engineer Liquidity at 10:00 AM Nairobi Time',
          content: `Asian Session Range (03:00 - 10:00 EAT):
  ══════════════════════════════════════════════════════════ [ ASIAN HIGH: 1.3522 ]
   ▲  Consolidation Range (32 Pips)
  ══════════════════════════════════════════════════════════ [ ASIAN LOW: 1.3490 ]
  
  10:00 AM EAT: LONDON OPEN INJECTIONS!
    └── 10:15 EAT: Fast parabolic spike to 1.3545! (Sweeps Asian High by +23 pips!)
    └── Retail traders FOMO BUY thinking "It's a breakout!" (Trapped at 1.35450!)
    └── 10:45 EAT: M15 candle prints a massive upper wick & closes at 1.3510!
    └── 11:00 EAT: Institutional SELL order filled!
    └── 12:30 EAT: Cascades all the way through the Asian Low to 1.3460! (+50 PIPS PROFIT!)`
        },
        realWorldExample: {
          pair: 'GBP/USD M15',
          context: 'Asian High was 1.3522. At 10:15 AM EAT, price was artificially spiked to 1.35450 to trap breakout buyers.',
          setup: 'Waited for the 10:45 AM EAT M15 close at 1.35100 (back inside Asian range). Shorted with SL at 1.35320 (22 pips).',
          outcome: 'Targeted Asian Low at 1.3490 (+20 pips) and London expansion low at 1.3460 (+50 pips).',
          keyTakeaway: 'The first mouse gets caught in the trap; the second mouse gets the cheese. Never buy London open breakouts.'
        },
        actionableChecklist: [
          'Box out the Asian Session (03:00 - 10:00 EAT) on your chart every morning.',
          'Set a price alert 3 pips above the Asian High and 3 pips below the Asian Low.',
          'Wait for a candle to close back inside the Asian range after a sweep before pulling the trigger.'
        ]
      },
      {
        id: 'sv-17',
        number: '17',
        title: 'ICT Masterclass: The New York Silver Bullet Strategy (15:30 - 16:30 EAT)',
        levelTag: 'Advanced',
        duration: '26 mins',
        summary: 'The battle-tested 60-minute algorithmic execution window: 15-pip minimum institutional draw on liquidity targeting M5/M15 Fair Value Gaps.',
        concept: 'The ICT Silver Bullet is a time-authoritative execution model designed specifically for the 15:30 - 16:30 EAT (10:00 - 11:00 AM NY) window. During this hour, algorithmic trading desks at global investment banks execute institutional macro rebalancing. If the market has an established directional bias, the algorithm will deliver a minimum 15 to 35 pips run toward a visible draw on liquidity (e.g. Previous Session High/Low, Clean Equal Highs, or unmitigated Higher Timeframe FVGs). You wait for a 5-minute Market Structure Shift (MSS), identify the freshly printed Fair Value Gap, and place a Limit Order directly inside the gap with a 10 to 15 pip stop loss.',
        bulletPoints: [
          'Execution Clock: Active ONLY between 15:30 and 16:30 EAT (Nairobi time). Disregard outside this window.',
          'Draw on Liquidity (DOL): Must have a crystal-clear target (e.g. London Session Low or Daily Equal Highs).',
          'The 5-Minute Setup: Wait for displacement creating an M5 FVG inside the Silver Bullet hour.',
          'Fixed 1:2 R:R Model: Risk strictly $2.00 (260 KES) for a $4.00+ reward, banking profits at the liquidity pool.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The 4-Step Silver Bullet Execution Matrix',
          caption: 'Mechanical Rules from 15:30 to 16:30 EAT',
          content: `Step 1 (15:30 EAT): Identify the Draw on Liquidity (DOL)
   └── Find resting Buy-Side (BSL) or Sell-Side Liquidity (SSL) 20-30 pips away.

Step 2 (15:35 - 15:45 EAT): Wait for Displacement & MSS
   └── Large body M5 candle breaks recent swing point in direction of the DOL.

Step 3 (15:45 - 16:00 EAT): Place Limit Order at M5 FVG
   └── Set Buy/Sell Limit at the 50% Consequent Encroachment (C.E.) of the gap.
   └── Stop Loss placed 2 pips beyond the displacement candle origin.

Step 4 (16:00 - 16:30 EAT): Algorithmic Delivery & Take Profit
   └── Algorithm fills order and delivers directly into the liquidity pool target!`
        },
        realWorldExample: {
          pair: 'EUR/USD M5',
          context: 'At 15:30 EAT US Core CPI data released. Higher Timeframe bias was Bearish toward 1.1235.',
          setup: 'At 15:40 EAT, an M5 candle displaced down 28 pips, leaving an FVG at 1.1261-1.1273. Limit Sell placed at 1.1267 (C.E.).',
          outcome: 'Tapped at 15:52 EAT, dropped straight to 1.1237 by 16:20 EAT (+30 pips profit, 1:2.5 RRR).',
          keyTakeaway: 'The Silver Bullet eliminates second-guessing. You trade only 60 minutes a day with algorithmic precision.'
        },
        actionableChecklist: [
          'Set a phone calendar alarm for 15:25 PM EAT Monday through Friday.',
          'Identify whether the London session left behind an obvious unvisited high or low.',
          'Execute strictly inside the M5 Fair Value Gap; never chase market orders.'
        ]
      },
      {
        id: 'sv-18',
        number: '18',
        title: 'ICT Masterclass: Power of 3 (AMD: Accumulation, Manipulation, Distribution)',
        levelTag: 'Advanced',
        duration: '25 mins',
        summary: 'Deconstruct how daily institutional candlesticks are formed: Asian Accumulation, London Manipulation, and New York Distribution.',
        concept: 'Every completed daily candlestick consists of Open, High, Low, and Close. The ICT Power of 3 (AMD) explains the sequence through which smart money engineers the daily candle. In a Bullish expansion day, the Open price occurs in Asia; London manipulates price BELOW the open (creating the low of the day / Judas wick); and New York expands and distributes positions into the close (creating the high of the day). Understanding AMD allows you to reliably buy below the opening price on bullish days and sell above the opening price on bearish days, guaranteeing maximum trade location edge.',
        bulletPoints: [
          'Accumulation (Asian 03:00 - 10:00 EAT): Equilibrium trading range building resting orders.',
          'Manipulation (London 10:00 - 12:00 EAT): Deceptive push against true trend to create the extreme wick of the day.',
          'Distribution (New York 15:30 - 20:00 EAT): Sustained institutional repricing into opposite liquidity pools.',
          'Trade Location Law: In an uptrend, always buy BELOW the daily opening price; in a downtrend, always sell ABOVE the daily open.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Daily Candlestick AMD Architecture',
          caption: 'How the 3 Global Sessions Build the Daily Candle',
          content: `       BULLISH DAILY CANDLE ANATOMY:
       High of Day ──────────────┬─┬  ◄── NY Distribution Session Peak (18:00 EAT)
                                 │ │
                                 │█│
       Close Price ──────────────┤█│  ◄── NY Session Close (23:00 EAT)
                                 │█│
                                 │█│
       Open Price  ──────────────┤█├  ◄── Asian Accumulation Open (00:00 UTC / 03:00 EAT)
                                 │ │
       Low of Day  ──────────────┴─┴  ◄── London Manipulation (Judas Swing Low: 10:30 EAT!)
                                          (BUY HERE BELOW THE OPENING PRICE!)`
        },
        realWorldExample: {
          pair: 'EUR/USD Daily',
          context: 'Macro bias was bullish. Daily open was at 1.1255. Asian session traded tightly between 1.1248 and 1.1265.',
          setup: 'At 10:20 AM EAT, London manipulated down to 1.1225 (30 pips below open). Printed an M15 hammer candle.',
          outcome: 'Bought at 1.1235 (below open) with SL at 1.1215. Price rallied all afternoon, closing the day at 1.1310 (+75 pips).',
          keyTakeaway: 'Buying below the daily open on a bullish bias day gives the absolute safest and lowest entry possible.'
        },
        actionableChecklist: [
          'Mark the Daily Opening Price (00:00 UTC / 03:00 EAT) with a distinct blue horizontal ray.',
          'If your daily bias is bullish, only consider buy setups that form BELOW the blue open line.',
          'If your daily bias is bearish, only consider sell setups that form ABOVE the blue open line.'
        ]
      },
      {
        id: 'sv-19',
        number: '19',
        title: 'Western OHLC Bar Charts, Barchart.com Opinion % & Investing.com Technical Matrix',
        levelTag: 'Intermediate',
        duration: '22 mins',
        summary: 'Read raw institutional OHLC Bar Charts cleanly and validate setups with Barchart.com Technical Opinion % and Investing.com MA/Oscillator & Pivot Summary matrices (integrated live as Factor 11).',
        concept: 'While Japanese candlesticks highlight wide colored bodies, Western OHLC Bar Charts (Open-High-Low-Close bars) expose raw auction strength with zero visual distortion: the Left Horizontal Tick is the Open, the Vertical Spine is the High–Low volatility range, and the Right Horizontal Tick is the Close. Institutional floor traders track three classic bar signatures: (1) Close Position Ratio — closing in the top 25% of the vertical bar confirms real buyer control, while closing in the bottom 25% confirms seller dominance; (2) Outside Key Reversal Bars — sweeping above/below the prior bar before snapping back to close beyond the opposite side; and (3) Inside Bar Volatility Coils — narrower range contained inside the mother bar prior to London/NY breakout. To eliminate directional guesswork, pair OHLC Bar Charts with multi-indicator external consensus dashboards: Barchart.com Technical Opinion % evaluates Short, Medium, and Long moving-average trend alignment into a % Strong Buy / Strong Sell score, while Investing.com Technical Summary synthesizes Moving Averages (MA5–MA200), Oscillators (RSI, MACD, ADX, Stochastic), Classic/Camarilla Pivot Levels (S1–R3), and the 3-Bull Red-Folder Economic Calendar. PivotFX automatically calculates this combined Bar Close + Barchart/Investing Consensus live as Factor 11 inside every pair audit.',
        bulletPoints: [
          'OHLC Bar Anatomy: Left Tick = Open Price | Vertical Line = Session High to Low | Right Tick = Close Price.',
          'Close Commitment Law: Only trust breakouts when the Right Tick (Close) finishes inside the top 25% (Bullish) or bottom 25% (Bearish) of the bar range.',
          'Inside Bar Coil Warning: When High <= Prior High and Low >= Prior Low, Factor 11 switches to CAUTION — never anticipate before the range breaks.',
          'Barchart.com Technical Opinion %: Cross-check Short/Med/Long trend consensus (>= 67% Buy or Sell) so you never trade against dominant momentum.',
          'Investing.com 3-Part Check: Confirm Technical Summary (Moving Averages + Oscillators agree), map Classic Pivot Targets (R1/R2 or S1/S2), and avoid 3-Bull High-Impact News spikes.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Western OHLC Bar Signatures & Barchart / Investing.com 3-Gate Matrix',
          caption: 'How Institutional Bar Close Geometry + Multi-Indicator Consensus Filter Bad Entries',
          content: `   1. WESTERN OHLC BAR SIGNATURES (ZERO BODY CLUTTER):
      Bullish Bar (Upper 25% Close)     Outside Key Bearish Reversal       Inside Bar Coil (WAIT)
            ┬  High                             ┬  Liquidity Sweep Top             ┬
            │─ Close (Top 25%)                  │                          Mother  │  ┬ High <= Prior H
        Open─│                               Open─│                            Bar  │ ─┤─ Inside Range
            │                                   │                          (Range) │  ┴ Low >= Prior L
            ┴  Low                              │─ Close (Below Prior Low!)        ┴
                                                ┴                          (Wait Breakout -> Do Not Guess)

   2. BARCHART.COM & INVESTING.COM LIVE CONSENSUS MATRIX (FACTOR 11 IN PIVOTFX):
      ┌──────────────────────────┬─────────────────────────────┬──────────────────────────────────┐
      │ Indicator / Bar Input    │ Bullish Vote                │ Bearish Vote                     │
      ├──────────────────────────┼─────────────────────────────┼──────────────────────────────────┤
      │ 1. Price vs MA/EMA 20    │ Above 20 EMA                │ Below 20 EMA                     │
      │ 2. MA Trend (EMA 20/50)  │ MA20 > MA50 (Golden)        │ MA20 < MA50 (Death)              │
      │ 3. H1 Macro Structure    │ Higher Highs / Higher Lows  │ Lower Highs / Lower Lows         │
      │ 4. Investing Oscillators │ RSI >= 52 & MACD +          │ RSI <= 48 & MACD -               │
      │ 5. OHLC Bar Close Pos    │ Outside Bull / Top 25% Tick │ Outside Bear / Bottom 25% Tick   │
      └──────────────────────────┴─────────────────────────────┴──────────────────────────────────┘
      Rule: >= 67% Buy/Sell + ADX >= 20 -> Confirmed Trend | < 60% or Inside Bar -> CAUTION / STUDY`
        },
        realWorldExample: {
          pair: 'EUR/USD & XAU/USD (H1)',
          context: 'At 15:30 EAT NY Open, EUR/USD printed an Inside Bar coil while Investing.com Technical Summary flashed "Neutral" and 3-Bull US CPI was 10 minutes away.',
          setup: 'Factor 11 flagged "Inside Bar Volatility Coil — Caution". After CPI settled at 15:45 EAT, EUR/USD printed a clean Outside Bullish Reversal Bar closing in the upper 18% of its range while Barchart/Investing consensus flipped to 83% STRONG BUY.',
          outcome: 'Clean BUY entry on the 20 EMA retest delivered +48 pips straight to Investing.com R1 Pivot (+$4.80 on 0.01 micro lot) with zero drawdown.',
          keyTakeaway: 'Combining Western OHLC Bar close precision with Barchart/Investing multi-indicator consensus prevents impulse trades inside choppy Inside Bar coils.'
        },
        actionableChecklist: [
          'Toggle your charting view to OHLC Bars periodically to verify true Close Position without wide candle bodies masking weak closes.',
          'Check Factor 11 ("11. Bar Charts & Barchart/Investing") inside Pillar 04 Market Radar before pressing Buy or Sell.',
          'Always verify Investing.com Economic Calendar for 3-Bull red events and map Classic Pivot S1/R1 levels for realistic TP1/TP2 targets.'
        ]
      },
      {
        id: 'sv-20',
        number: '20',
        title: 'CRT Masterclass: Candle Range Theory (CRH / CRL Purge, Equilibrium & Turtle Soup)',
        levelTag: 'Advanced',
        duration: '24 mins',
        summary: 'Decode any H1, H4, or Daily candle as an autonomous Accumulation–Manipulation–Distribution range: purge the Candle Range High/Low and ride back to 50% Equilibrium & opposite boundary.',
        concept: 'Candle Range Theory (CRT) simplifies institutional smart-money liquidity into a clean visual law: EVERY higher-timeframe candle (H1, H4, or Daily) is its own Liquidity Range defined by Candle Range High (CRH) and Candle Range Low (CRL), with 50% Equilibrium directly in the middle. When lower-timeframe price sweeps above CRH (Buy-Side Liquidity purge) and then CLOSES a candle body back INSIDE the range below CRH, smart money has trapped breakout buyers and triggered a Bearish CRT reversal targeting 50% Equilibrium (TP1) and CRL (TP2). Conversely, sweeping below CRL (Sell-Side Liquidity purge) followed by a firm candle close back ABOVE CRL inside the range initiates a Bullish CRT expansion targeting 50% Equilibrium and CRH. PivotFX Factor 1 & Factor 7 cross-check CRT range purges alongside Fair Value Gaps and Order Blocks so BUY and SELL projections never chase unconfirmed breakouts.',
        bulletPoints: [
          'CRT Anatomy (1 Candle = 1 Range): Mark Candle Range High (CRH), Candle Range Low (CRL), and the exact 50% Midpoint Equilibrium on H1/H4.',
          'The CRT Purge (Manipulation): Wait for price on M15 to wick outside CRH (for Sell) or CRL (for Buy) to harvest retail breakout stops.',
          'The CRT Reclaim Trigger: NEVER enter on the breakout wick. Enter only when an M15 candle closes firmly back INSIDE CRH–CRL with displacement.',
          'FVG & Order Block Confluence: Peak win-rate occurs when the CRT reclaim candle leaves an M15 Fair Value Gap or taps an H1/H4 Order Block.',
          'CRT Precision Targets: TP1 at 50% Range Equilibrium (move Stop Loss to Breakeven); TP2 at the opposite range boundary (CRL for Sell / CRH for Buy).'
        ],
        illustration: {
          type: 'diagram',
          title: 'CRT (Candle Range Theory) H1/H4 Purge & Reclaim Blueprint',
          caption: 'Turning Any Higher-Timeframe Candle High/Low Into a Precision Liquidity Play',
          content: `   1. MARK THE HIGHER-TIMEFRAME CRT RANGE CANDLE (H1 / H4):
      ┌─────────────────────────────────────────────────────────────────────────┐
      │ CRH (Candle Range High) ──► 1.1310 (Buy-Side Liquidity Pool)           │
      │                                  ▲   [ CRT MANIPULATION PURGE! ]        │
      │                                 ┌┴┐  M15 wicks to 1.1322 (Traps Longs!) │
      │                                 │█│  Closes BACK BELOW 1.1310!          │
      │                                 └┬┘  ◄── SELL CONFIRMATION + FVG!       │
      │ 50% Equilibrium ──────────► 1.1280 ◄── TP1 (Scale 50% + Move SL to BE)  │
      │                                  │                                      │
      │                                  ▼                                      │
      │ CRL (Candle Range Low)  ──► 1.1250 ◄── TP2 (Opposing Range Liquidity)   │
      └─────────────────────────────────────────────────────────────────────────┘

   2. CRT RULE OF THUMB FOR BUY vs SELL CONSISTENCY:
      • Bullish CRT: Sweep BELOW CRL -> Closed Candle Reclaim ABOVE CRL -> BUY to 50% Eq & CRH
      • Bearish CRT: Sweep ABOVE CRH -> Closed Candle Reclaim BELOW CRH -> SELL to 50% Eq & CRL
      • Never trade against H1/H4 trend bias unless H1 CHOCH + FVG confirm full displacement!`
        },
        realWorldExample: {
          pair: 'EUR/USD H1 Range -> M15 Entry',
          context: 'The 14:00 EAT H1 candle established CRH at 1.13100, CRL at 1.12500, and 50% Equilibrium at 1.12800 while H4 structure was bearish.',
          setup: 'At 15:15 EAT, M15 spiked above 1.13100 to 1.13220 (CRT Purge) and immediately closed back inside at 1.13040, leaving a bearish M15 FVG.',
          outcome: 'Entered Short @ 1.13040 with SL above purge wick at 1.13260 (22 pips). Hit 50% Equilibrium TP1 at 1.12800 (+24 pips, locked BE) and swept CRL TP2 at 1.12500 (+54 pips).',
          keyTakeaway: 'CRT forces patience: you let impatient traders lose on fake range breakouts first, then take the clean reclaim toward 50% Equilibrium.'
        },
        actionableChecklist: [
          'Always box the prior completed H1 or H4 candle High (CRH) and Low (CRL) plus the 50% midpoint before NY Open.',
          'Wait for price to sweep past CRH/CRL and CLOSE back inside the range — never jump in mid-wick.',
          'Cross-check PivotFX Factor 1 (CRT/Liquidity Sweep), Factor 7 (FVG/OB Mitigation), and Factor 9 (BOS/CHoCH) so BUY/SELL factors agree.'
        ]
      },
      {
        id: 'sv-21',
        number: '21',
        title: 'SMC Masterclass: Breaker Blocks, Mitigation Blocks & Inversion FVGs (IFVG)',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'Never force a BUY into a failed Order Block. Learn how broken OBs and disrespected FVGs invert polarity into high-probability Breaker & IFVG continuation entries.',
        concept: 'Most retail SMC traders suffer repeated losses because they keep placing limit orders on old Order Blocks (OB) and Fair Value Gaps (FVG) even after a strong opposite candle closes cleanly through them. In institutional order flow, a failed Order Block that swept a liquidity high/low before being violently displaced through becomes a BREAKER BLOCK — banks used that candle to absorb retail stops and are now underwater on the other side, defending the flipped zone to break even and accelerate trend reversal. Similarly, an Inversion Fair Value Gap (IFVG) forms when a bullish FVG is violated by a full bearish displacement close (or vice versa): the gap’s Consequent Encroachment (50% level) switches polarity from support to resistance (or resistance to support), creating crisp Market Structure Shift continuation entries with tight Stop Losses.',
        bulletPoints: [
          'Bearish Breaker Block: Price makes a Higher High sweeping Buy-Side Liquidity (BSL) off a bullish up-close OB, then crashes through that OB low with displacement — retest of the failed OB triggers SELL.',
          'Bullish Breaker Block: Price makes a Lower Low sweeping Sell-Side Liquidity (SSL) off a bearish down-close OB, then rallies cleanly above that OB high — pullback to the flipped OB triggers BUY.',
          'Mitigation Block vs Breaker Block: A Breaker sweeps a prior extreme high/low first; a Mitigation Block fails to make a new extreme before breaking structure (lower urgency, wait for M15/M5 FVG confirmation).',
          'Inversion FVG (IFVG): When an opposing FVG is closed completely past by a displacement candle, treat the violated FVG midpoint as a flip zone supporting the new direction.',
          'Execution Filter: Confirm H1 structure + BOS/CHoCH agreement before fading any zone; place Stop Loss behind the Breaker extreme wick + 2.0x ATR + Broker Spread.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Bearish Breaker Block & Inversion FVG Polarity Flip',
          caption: 'How Failed Demand Becomes Institutional Supply After a BOS/CHoCH Displacement',
          content: `   BEARISH BREAKER BLOCK + IFVG RETEST SEQUENCE:
      1. BSL Sweep ──────► Higher High sweeps retail buy stops
      2. Old Bull OB ────► [Last Up-Close Candle before sweep] ──┐
         (Violated!)                                             │ FLIPS TO
      3. Displacement ───► Impulsive red close BELOW swing low   │ BEARISH BREAKER
         (Creates Bearish MSS + Inversion FVG)                   │
      4. Pullback Retest ► Price taps flipped Breaker + IFVG ◄───┘  SELL ENTRY!
                           SL just above Breaker High + Spread + ATR buffer
                           TP1 @ 50% Range (Bank 50% + BE) · TP2 @ Opposite SSL

   INVERSION FVG RULE:
      • Bullish FVG broken & closed BELOW ─► Flips into Bearish Resistance (SELL Retest)
      • Bearish FVG broken & closed ABOVE ─► Flips into Bullish Support (BUY Retest)`
        },
        realWorldExample: {
          pair: 'GBP/USD NY Open M15',
          context: 'GBP/USD swept Asian High (BSL) at 1.2740, briefly bounced off an M15 bullish Order Block at 1.2725, then slammed closed below 1.2715 with heavy displacement.',
          setup: 'Instead of buying the broken 1.2725 OB, the trader flipped it into a Bearish Breaker Block + IFVG zone.',
          outcome: 'SELL LIMIT filled on pullback to 1.2724 with SL above 1.2744 (20p). Dropped cleanly to 1.2670 (+54 pips, +2.7R).',
          keyTakeaway: 'When a zone fails by displacement close, never argue with price — flip your bias with the Breaker & IFVG.'
        },
        actionableChecklist: [
          'Verify whether price closed completely through the prior OB or FVG — wicks are sweeps, closes flip polarity.',
          'Confirm the new direction agrees with Factor 9 (BOS/CHoCH) and H1 directional trend before staging a Limit.',
          'Copy Stop Loss directly from PivotFX Ticket so ATR & spread buffers protect the Breaker swing high/low.'
        ]
      }
    ]
  },

  // ==========================================
  // PILLAR 4: /ai-scanner — AI Market Scanner Masterclass
  // ==========================================
  {
    id: '/ai-scanner',
    route: '/ai-scanner',
    number: '04',
    title: 'AI Market Scanner Masterclass',
    subtitle: 'Algorithmic Confluence & Computer Vision Trading Engine',
    oneLineHook: 'Harness quantitative scoring and working AI vision tools to scan charts from your browser or laptop camera.',
    badge: 'AI Vision Lab',
    category: 'Technical',
    overview: 'Learn how institutional algorithmic scanners filter thousands of ticks into high-probability execution setups. Includes two fully functional React tools built directly into the page: 1) The Interactive Manual Broker Scanner (0-100 quantitative scoring), and 2) The Camera AI Vision Scanner (upload or capture MT4/MT5 laptop screens).',
    learningOutcomes: [
      'Understand quantitative confluence scoring vs lagging indicator signals',
      'Calculate mean reversion probability using EMA distance and RSI velocity',
      'Operate the built-in Manual Broker Scanner with live price inputs and instant verdicts',
      'Use the Camera AI Vision scanner to analyze laptop MT4/MT5 candlestick screens',
      'Execute trades only when algorithmic confidence exceeds 75%'
    ],
    lessons: [
      {
        id: 'ai-01',
        number: '01',
        title: 'Algorithmic Confluence vs Random Indicators',
        levelTag: 'Beginner',
        duration: '15 mins',
        summary: 'Why single indicators fail and how mathematical confluence matrices isolate real market edges.',
        concept: 'Most retail traders fail because they treat individual indicators as holy grails. An indicator is simply a mathematical derivative of past price. An algorithmic scanner does not look at indicators in isolation; it computes a weighted multi-factor confluence score combining price location, moving average displacement, momentum exhaustion, and session liquidity.',
        bulletPoints: [
          'The Flaw of Single Indicators: RSI 70 in a strong parabolic trend will stay overbought for 100 pips while short sellers blow up.',
          'Confluence Weighting: Price Action (40%) + Market Structure (30%) + Momentum/EMA (20%) + Session Timing (10%).',
          'Algorithmic Scoring: Evaluating setups on a 0 to 100 scale where only setups scoring >75 are eligible for capital deployment.',
          'Eliminating Emotional Bias: An algorithm does not feel greed, fear, or revenge.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The 0-100 Quantitative Confluence Matrix',
          caption: 'How the PivotFx Scanner Calculates Setup Probability',
          content: `[ Factor 1: Price vs 20/50 EMA Displacement ] ──► Up to 30 Points
[ Factor 2: RSI 14 Momentum & Divergence ]    ──► Up to 25 Points
[ Factor 3: Candlestick Pattern (Pinbar/Tower) ] ──► Up to 25 Points
[ Factor 4: Session Liquidity Timing (London/NY) ] ──► Up to 20 Points
───────────────────────────────────────────────────────────────────────
TOTAL CONFLUENCE SCORE: 0 - 100
   Score 0 - 45   ──► WAIT / NO TRADE (Chop zone)
   Score 46 - 74  ──► RISKY / EXTENDED (Wait for better pullback)
   Score 75 - 100 ──► HIGH PROBABILITY SIGNAL (Deploy capital with $2 rule)`
        },
        realWorldExample: {
          pair: 'EUR/USD M15',
          context: 'RSI was 74, but price was still above both 20 and 50 EMAs with no candlestick reversal.',
          setup: 'Manual scanner calculated score of 52 (RISKY). Trader waited.',
          outcome: 'Price rallied another 20 pips before printing a clean Tower Top. Score jumped to 88. Entered short at peak.',
          keyTakeaway: 'Wait for the full confluence matrix to align. Partial signals lead to partial accounts.'
        },
        actionableChecklist: [
          'Never execute a trade with an AI scanner score below 75.',
          'Always verify that the operational session is active (London or New York).',
          'Use the scanner as a confirmation filter, not a substitute for risk management.'
        ]
      },
      {
        id: 'ai-02',
        number: '02',
        title: 'Price Distance from 20 & 50 EMA: Mean Reversion Math',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'Calculate statistical standard deviations of price away from moving averages to predict mean reversion bounces.',
        concept: 'Price behaves like a rubber band stretched away from its mean. The 20 Exponential Moving Average represents the short-term equilibrium price. When price stretches more than 2.0 to 2.5 standard deviations away from the 20 EMA, the probability of continuing in that direction drops drastically, while the probability of snapping back (mean reversion) increases to over 78%.',
        bulletPoints: [
          'Mean Reversion Concept: Extreme expansions inevitably return to dynamic moving average baselines.',
          'The 20-Pip Rule (M15): On EUR/USD or GBP/USD M15 charts, distance >20 pips from 20 EMA is statistically stretched.',
          'The Rubber Band Snap: Entering in the direction of mean reversion offers tight stops and rapid reward.',
          'Chasing Trap: Buying when price is extended 25 pips above the 20 EMA is the #1 mistake of losing retail traders.'
        ],
        illustration: {
          type: 'chart',
          title: 'Mean Reversion Stretch & Snapback',
          caption: 'Statistical Distance from 20 EMA',
          content: `Price Stretched +25 Pips Above 20 EMA!
                      [ EXTREME OVEREXTENSION ]
                             ▲
                            / \   <─── Statistical snapback probability: >78%!
                           /   \
                          /     \  Mean Reversion Cascade!
                         /       \
                        /         ▼
   20 EMA ─────────────/───────────\───────────────────► [ EQUILIBRIUM LEVEL ]
                      /             \
   Healthy Distance  /               \
   (3 to 8 Pips)    /                 ▼ Pullback completed; trend can resume!`
        },
        realWorldExample: {
          pair: 'GBP/USD M15',
          context: 'GBP/USD spiked during UK news, stretching 32 pips above the 20 EMA.',
          setup: 'Scanner flagged "EXTENDED: 32 pips from 20 EMA; Mean Reversion imminent".',
          outcome: 'Price collapsed back to the 20 EMA within 45 minutes, shedding 28 pips.',
          keyTakeaway: 'When price is far from the 20 EMA, look for exhaustion reversals or wait for the pullback.'
        },
        actionableChecklist: [
          'Measure the distance between current price and the 20 EMA using TradingView ruler.',
          'If distance exceeds 20 pips on M15, do NOT enter in the direction of the expansion.',
          'Input price and EMA values into the built-in manual scanner tool below.'
        ]
      },
      {
        id: 'ai-03',
        number: '03',
        title: 'RSI Velocity & Overextension Thresholds',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Calibrate RSI 14 velocity algorithms to distinguish between healthy strong momentum and terminal exhaustion.',
        concept: 'Traditional textbooks teach that RSI > 70 is always a sell and RSI < 30 is always a buy. This oversimplification blows accounts during strong trends. The AI Scanner evaluates RSI velocity—the rate of change of RSI per candle bar. When RSI enters 75+ with declining bar velocity, it confirms terminal exhaustion, whereas rapid RSI spikes indicate fresh institutional participation.',
        bulletPoints: [
          'RSI 50 Midpoint: Acts as the bull/bear momentum divider.',
          'Exhaustion Zone: RSI > 75 on M15 with decelerating candle ranges.',
          'Capitulation Zone: RSI < 25 on M15 with long lower rejection wicks.',
          'Momentum Divergence: The definitive confirmation of algorithmic exhaustion.'
        ],
        illustration: {
          type: 'table',
          title: 'RSI Algorithmic Signal Matrix',
          caption: 'Interpreting RSI Velocity Accurately',
          content: `RSI Level │ Market Condition │ Scanner Interpretation │ Action Protocol
──────────┼──────────────────┼────────────────────────┼───────────────────────
80 - 100  │ Extreme Parabolic│ Terminal Exhaustion    │ Prepare Tower Top Sell
60 - 75   │ Strong Uptrend   │ Healthy Bullish Trend  │ Look for EMA Pullback
45 - 55   │ Equilibrium      │ No Trend / Consolidation│ Wait for Breakout
25 - 40   │ Strong Downtrend │ Healthy Bearish Trend  │ Look for EMA Pullback
0 - 25    │ Extreme Dump     │ Capitulation Flush     │ Prepare Pinbar Buy`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'EUR/USD dropped to 1.0780 with RSI touching 21.8.',
          setup: 'M15 printed a long lower wick pinbar; RSI ticked up to 28 while price held low.',
          outcome: 'Scanner registered score 84 (BUY). Price recovered 42 pips into the 50 EMA.',
          keyTakeaway: 'RSI below 25 paired with a rejection wick is an institutional liquidity absorption signal.'
        },
        actionableChecklist: [
          'Configure RSI 14 with 70 and 30 horizontal guide levels.',
          'Look for RSI turning points that coincide with price touching the 50 EMA.',
          'Never short purely because RSI is overbought in an unexhausted trend.'
        ]
      },
      {
        id: 'ai-04',
        number: '04',
        title: 'Computer Vision OCR: Reading MT4 Screens via Camera',
        levelTag: 'Advanced',
        duration: '20 mins',
        summary: 'How computer vision AI reads price levels, detects indicator colors, and recognizes chart patterns from laptop photos.',
        concept: 'Many Kenyan and international traders do their charting on laptop MT4 terminals while executing or checking setups on mobile devices. The PivotFx Camera AI Scanner utilizes optical character recognition (OCR) and computer vision heuristics to detect: 1) Active currency pair and timeframe; 2) Current bid/ask quote; 3) 20 and 50 EMA color lines; and 4) Candlestick patterns (Towers, Pinbars, Engulfing).',
        bulletPoints: [
          'OCR Extraction: Converts pixel images of MT4 price axes into exact numerical values.',
          'Line Edge Detection: Traces EMA curve slopes to calculate trend trajectory.',
          'Candlestick Ratios: Analyzes wick-to-body ratios to confirm absorption or breakout.',
          'Mobile Convenience: Snap a photo of your laptop screen and receive an instant institutional verdict.'
        ],
        illustration: {
          type: 'steplist',
          title: 'Camera AI Vision Scanner Workflow',
          caption: 'How the Laptop Screen Scanner Operates',
          content: `Step 1: Point phone camera or upload photo of your laptop MT4/MT5 screen
Step 2: AI Vision isolates chart viewport and aligns vertical price scale
Step 3: OCR extracts Currency Pair (e.g. GBP/USD) and Bid Price (e.g. 1.34998)
Step 4: Pattern detection engine checks for Tower Top or Rejection Pinbars
Step 5: Scanner computes 0-100 Confluence Score and outputs Trade Plan with SL & TP!`
        },
        realWorldExample: {
          pair: 'GBP/USD M15',
          context: 'Trader took a photo of MT4 chart on an HP laptop at the desk.',
          setup: 'Uploaded to PivotFx Scanner: detected GBP/USD, price 1.35450, 20 EMA 1.35100, RSI 75.8, Tower Top pattern.',
          outcome: 'Scanner generated 89/100 score: HIGH PROBABILITY SELL, suggested SL 1.35630 (strictly above live quote), TP1 1.35150, TP2 1.34850.',
          keyTakeaway: 'Computer vision bridges the gap between desktop MT4 analysis and mobile decision discipline.'
        },
        actionableChecklist: [
          'Ensure your laptop screen photo is clear, glare-free, and squarely framed.',
          'Include the MT4 price axis on the right side of the screen for accurate OCR extraction.',
          'Test the working camera upload tool located directly inside this pillar below.'
        ]
      },
      {
        id: 'ai-05',
        number: '05',
        title: 'Working Tool 1: The Interactive Manual Broker Scanner',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'Step-by-step operational guide for the built-in manual scanner: inputting prices, EMAs, and generating instant verdicts.',
        concept: 'The Manual Broker Scanner is a live interactive component engineered to compute institutional confluence in under 3 seconds. By selecting your broker (FXPesa, HFM, FBS), currency pair, timeframe, current price, 20 EMA, 50 EMA, and RSI value, the algorithmic engine calculates distance deviations, trend alignment, and risk-reward targets.',
        bulletPoints: [
          'Broker Selection: Incorporates broker-specific live spreads into the calculation.',
          '0-100 Score Output: Generates unambiguous verdicts (WAIT, RISKY, HIGH_PROBABILITY_BUY, HIGH_PROBABILITY_SELL).',
          'Automated Lot Size Sizing: Suggests lot sizes based strictly on the $2.00 survival rule.',
          'Pre-Trade Plan: Outputs exact Stop Loss and Take Profit levels anchored to your live chart quote.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Manual Scanner Input & Output Architecture',
          caption: 'Interactive Component Workflow',
          content: `[ INPUT FIELDS ] ──────────────────────────────────────────┐
  • Broker: FXPesa (CMA Licensed)                          │
  • Pair: EUR/USD  │  Timeframe: M10 / M15                 │
  • Price: 1.1267  │  20 EMA: 1.1255  │  50 EMA: 1.1239    │
  • RSI: 59.1                                               │
                                                            ▼
[ SCORING ENGINE ] ─────────────────────────────────────────┤
  • EMA Trend Alignment: Bullish (20 > 50)  (+25 Pts)       │
  • Price Pullback: Approaching 20 EMA     (+22 Pts)       │
  • RSI Momentum: Healthy Bullish           (+20 Pts)       │
  • Spread Filter: FXPesa 1.2 Pips (TIGHT)  (+15 Pts)       │
                                                            ▼
[ VERDICT: 84 / 100 - HIGH PROBABILITY BUY ] ───────────────┘
  • Action: BUY at 1.1267
  • Stop Loss: 1.1249 (18 Pips)  │  Take Profit: 1.1321 (54 Pips)
  • Suggested Lot ($2 Rule): 0.01 Micro Lot`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader entered values into the manual scanner: Price 1.1267, 20 EMA 1.1255, RSI 59.1.',
          setup: 'Scanner yielded 84/100 score with High Probability Buy verdict.',
          outcome: 'Trader executed the 0.01 lot order with the recommended 18-pip stop; reached 1.1321 target cleanly.',
          keyTakeaway: 'The scanner eliminates subjective guesswork and enforces mathematical discipline.'
        },
        actionableChecklist: [
          'Scroll down to the interactive scanner component below.',
          'Enter current market numbers from your MT4/MT5 terminal.',
          'Click "Analyse Market" or "Reanalyse" to view your instant quantitative rating.'
        ]
      },
      {
        id: 'ai-06',
        number: '06',
        title: 'Working Tool 2: The Camera AI Vision Scanner UI',
        levelTag: 'Advanced',
        duration: '18 mins',
        summary: 'How to use the built-in camera upload and chart analysis component to evaluate physical screens and screenshots.',
        concept: 'The Camera AI Scanner component embedded in this page allows you to either activate your smartphone camera or drag-and-drop a screenshot from your MT4/MT5 desktop. The neural vision model evaluates candlestick shapes, trend direction, moving average support, and price exhaustion, outputting an algorithmic confidence percentage.',
        bulletPoints: [
          'Drag-and-Drop or Camera Capture: Seamless image ingestion for mobile and desktop users.',
          'Confidence Rating: Quantifies the visual similarity of your setup to verified winning vs losing patterns.',
          'Pattern Recognition: Automatically labels Tower Tops, Pinbars, Engulfing candles, and Consolidation boxes.',
          'One-Click Journaling: Log the scanned setup directly into your Pillar 8 trade journal.'
        ],
        illustration: {
          type: 'steplist',
          title: 'Camera Scanner Operational Protocol',
          caption: 'From Photo to Execution in 4 Clicks',
          content: `Step 1: Click 'Upload Chart Photo' or 'Open Camera Lens' in the scanner below
Step 2: Select a screenshot of your MT4/MT5 chart or take a photo of your screen
Step 3: Watch the AI Vision scanner process candlestick geometry & EMA lines
Step 4: Review the Confidence Percentage and Historical Case Match
Step 5: Click 'Log Scanned Trade' to transfer parameters to your Trade Journal`
        },
        realWorldExample: {
          pair: 'GBP/JPY H1',
          context: 'Trader snapped a photo of an H1 chart showing a massive shooting star at 214.20.',
          setup: 'Uploaded to Camera Vision tool: recognized shooting star pattern with 88% confidence.',
          outcome: 'Flagged 214.20 rejection with SL 214.55 and TP 213.45. Trade dropped 95 pips.',
          keyTakeaway: 'Camera vision turns any physical screen into an institutional diagnostic terminal.'
        },
        actionableChecklist: [
          'Test the Camera Scanner tool below using any forex chart screenshot on your device.',
          'Verify the detected pattern matches your manual price action assessment.',
          'Never trade solely based on an AI scan without verifying higher timeframe structure.'
        ]
      },
      {
        id: 'ai-07',
        number: '07',
        title: 'Backtesting Scanner Signals: Win Rate vs Risk-Reward',
        levelTag: 'Advanced',
        duration: '20 mins',
        summary: 'How to quantitatively validate scanner signals over a 100-trade backtesting sample size.',
        concept: 'A trading strategy is unproven until you possess statistical evidence across at least 100 consecutive historical trades. When backtesting scanner confluence signals, you record: Date, Pair, Timeframe, Scanner Score, Entry, Stop Loss, Target, and Outcome. You calculate: 1) Win Rate (Wins / Total Trades); 2) Average Win vs Average Loss; and 3) Profit Factor (Gross Profits / Gross Losses).',
        bulletPoints: [
          'The 100-Trade Sample: Statistical validity requires a minimum sample size of 100 documented setups.',
          'Expectancy Formula: (Win Rate * Avg Win) - (Loss Rate * Avg Loss). Must be positive.',
          'Profit Factor: Total Gross Profits divided by Total Gross Losses. Above 1.8 is institutional grade.',
          'Market Regime Testing: Backtest across trending, range-bound, and high-impact news periods.'
        ],
        illustration: {
          type: 'formula',
          title: 'Quantitative Trading Expectancy Formula',
          caption: 'Mathematical Proof of Profitability',
          content: `Expectancy Formula:
   Expectancy = (Win% * Average Win $) - (Loss% * Average Loss $)

Example (PivotFx Scanner Setups with 1:2 RRR):
   • Win Rate: 45% (0.45)   │  Loss Rate: 55% (0.55)
   • Average Win: $6.00      │  Average Loss: $2.00 (The $2 Rule)
   
   Expectancy = (0.45 * $6.00) - (0.55 * $2.00)
   Expectancy = $2.70 - $1.10 = +$1.60 PER TRADE!
   
Even with a LOSING win rate of 45%, YOU MAKE $1.60 NET PROFIT EVERY TRADE!`
        },
        realWorldExample: {
          pair: 'EUR/USD & GBP/USD',
          context: 'Trader backtested 100 scanner signals that scored >80.',
          setup: 'Results: 48 Wins, 52 Losses. Because average win was 2.5R and average loss was 1R, total profit was +68R.',
          outcome: 'Proved mathematically that a 48% win rate generates immense wealth with asymmetric risk-to-reward.',
          keyTakeaway: 'Do not obsess over 90% win rates. Focus on asymmetric reward and positive mathematical expectancy.'
        },
        actionableChecklist: [
          'Create a backtesting spreadsheet or use TradingView Bar Replay feature.',
          'Record 20 historical scanner setups before trading live capital.',
          'Calculate your personal Profit Factor (aim for > 1.75).'
        ]
      },
      {
        id: 'ai-08',
        number: '08',
        title: 'Alert Configuration & Avoiding Chop Zone Traps',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Set automated cloud alerts on TradingView and MT4 so you never sit staring at stagnant, consolidating charts.',
        concept: 'Screen fatigue causes impulsive, boredom-induced trading. Professional traders set price and indicator alerts at key structural boundaries (such as the 20 EMA, FVG boundaries, and Asian range extremes) and step away from the computer. When an alert triggers, they open the chart, run the scanner, and make an objective decision in under 2 minutes.',
        bulletPoints: [
          'TradingView Cloud Alerts (Alt + A): Triggers instant push notifications on your smartphone.',
          'Chop Zone Detection: When 20 EMA and 50 EMA are horizontal and overlapping, the market is in a chop trap. Do NOT trade.',
          'Alert Types: Price Crossing Level, RSI Crossing 70/30, EMA Crossing EMA.',
          'Mental Freedom: Spend 30 minutes charting in the morning, set 4 alerts, and live your life.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Automated Alert Trading Architecture',
          caption: 'Eliminating Screen Addiction & Chop Fatigue',
          content: `07:30 EAT: Mark Asian High (1.3530), Asian Low (1.3485), and 50 EMA
   │
   └──► SET CLOUD ALERT 1: "GBP/USD Crossing 1.3530 (Asian High Sweep)"
   └──► SET CLOUD ALERT 2: "GBP/USD Crossing 1.3485 (Asian Low Sweep)"
   │
   ▼ CLOSE CHART & WALK AWAY! Enjoy coffee at the desk or focus on your work.
   │
11:18 EAT: BEEP! Phone Alert Triggers: "GBP/USD Crossing 1.3530"
   │
   ▼ OPEN CHART -> Run AI Scanner -> Score is 86 (Tower Sweep) -> ENTER SHORT!
   │
Execution completed in 90 seconds without staring at screens for 4 hours!`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Trader sat in front of the screen for 5 hours; took 4 random trades during chop and lost $18.',
          setup: 'Switched to alert-based trading; set alert at 1.3530 key level.',
          outcome: 'Phone chimed at 11:20 AM EAT. Took 1 clean trade and made +$36.',
          keyTakeaway: 'The best traders spend the least time staring at unmoving charts. Let alerts do the waiting.'
        },
        actionableChecklist: [
          'Set at least 2 price alerts on your primary pair every morning.',
          'Enable TradingView smartphone push notifications in profile settings.',
          'If the 20 and 50 EMA are intertwined like spaghetti, close the chart immediately.'
        ]
      },
      {
        id: 'ai-09',
        number: '09',
        title: 'End-to-End Execution: From AI Scan to MT4 Terminal',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'The seamless 4-step execution workflow connecting browser analysis with mobile and desktop MT4/MT5 order execution.',
        concept: 'Having a great scanner analysis is useless if your execution workflow is sluggish or prone to error. An institutional trader follows a checklist-driven protocol: 1) Scanner identifies setup and outputs parameters; 2) Risk calculator confirms exact lot size for the $2 rule; 3) MT4 order window opened; 4) Stop Loss and Take Profit input FIRST; 5) Buy/Sell clicked.',
        bulletPoints: [
          'Step 1 (Scan): Obtain verified 75+ confluence score from the PivotFx Scanner.',
          'Step 2 (Risk Check): Input stop loss pips into lot calculator to determine exact micro/mini lots.',
          'Step 3 (Terminal Order): Open MT4 F9 order window; set lot size and pending or market order.',
          'Step 4 (Log): Transfer setup data to Pillar 8 Trade Logger for weekly performance audit.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The 60-Second Order Execution Checklist',
          caption: 'Flawless Execution Without Hesitation',
          content: `[ ] 1. AI Scanner Confluence Score is 75 or higher
[ ] 2. Market is currently in London (11:00 - 15:30) or NY (15:30 - 19:30) EAT
[ ] 3. Lot size verified using the $2 Risk Rule (e.g. 0.01 lot for 20 pip SL)
[ ] 4. Stop Loss price is entered into MT4 window BEFORE clicking Buy/Sell
[ ] 5. Take Profit price is entered into MT4 window
[ ] 6. Click 'Buy by Market' or 'Sell by Market'
[ ] 7. Close MT4 terminal and allow trade to play out to SL or TP!`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader followed the 60-second execution checklist.',
          setup: 'Scanner scored 84; calculated 0.01 lot; typed in SL at 1.1249 and TP at 1.1321.',
          outcome: 'Order executed with zero second-guessing or hesitation. Target hit 3 hours later.',
          keyTakeaway: 'Checklists eliminate adrenaline and panic. Treat trading like piloting an aircraft.'
        },
        actionableChecklist: [
          'Memorize the 7-step pre-trade execution checklist.',
          'Never click Buy or Sell without having your Stop Loss pre-calculated.',
          'Log your execution time in your trading journal.'
        ]
      },
      {
        id: 'ai-10',
        number: '10',
        title: 'Continuous AI Model Improvement & Signal Logging',
        levelTag: 'Advanced',
        duration: '16 mins',
        summary: 'How to archive your scanned setups into templates to train your personal pattern recognition eye.',
        concept: 'The greatest trading algorithm is ultimately the neural network inside the human brain when trained with thousands of high-quality chart repetitions. By archiving successful scanner setups into screenshot templates, you train your visual pattern recognition to spot high-probability confluence in real-time before indicators even complete their calculations.',
        bulletPoints: [
          'Screenshot Archive: Save both the pre-trade setup and post-trade outcome in a dedicated folder.',
          'Template Creation: Categorize templates into: Tower Tops, EMA Bounces, FVG Mitigations, and Asian Sweeps.',
          'Weekend Review: Spend 1 hour every Sunday reviewing your 5 best winning setups and 5 worst mistakes.',
          'Visual Muscle Memory: After reviewing 500 setups, pattern recognition becomes instantaneous and intuitive.'
        ],
        illustration: {
          type: 'steplist',
          title: 'Building Your Personal Visual Trade Playbook',
          caption: 'From Beginner Scans to Intuitive Mastery',
          content: `Step 1: Whenever the scanner hits 85+ score, take a screenshot (Windows: Win+Shift+S)
Step 2: Save to folder: 'PivotFx Playbook / Tower Reversals'
Step 3: Annotate the screenshot with: Entry price, Stop Loss, RSI value, Session time
Step 4: Take a second screenshot when trade hits Target or Stop Loss
Step 5: Review playbook every Sunday evening before Monday market open`
        },
        realWorldExample: {
          pair: 'All Majors',
          context: 'Trader saved 50 Tower Top screenshots over 3 months.',
          setup: 'Recognized an identical Tower formation forming live on USD/JPY without needing to check indicator settings.',
          outcome: 'Entered with complete confidence; banked +45 pips.',
          keyTakeaway: 'Archiving and reviewing your setups builds unshakeable conviction and pattern mastery.'
        },
        actionableChecklist: [
          'Create a folder on your computer named "PivotFx Setup Archive".',
          'Save your first 5 scanned setups using the screenshot button.',
          'Review your setup archive before taking any funded challenge examination.'
        ]
      },
      {
        id: 'ai-11',
        number: '11',
        title: 'MT5 Bid/Ask Execution Notes: Spread Cushion, Slippage & Pending Limit Staging',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'Sharpen your MetaTrader execution to institutional precision: master Bid vs Ask stop-loss triggers, spread % of SL thresholds, and when to click Market vs Sniper Limit.',
        concept: 'Accurate technical analysis still bleeds money if MT4/MT5 order mechanics are misunderstood. Every MetaTrader candlestick chart renders BID prices by default, yet BUY market orders open at ASK (Bid + Spread) and close SL/TP on BID, while SELL market orders open at BID and trigger SL/TP on ASK. That single detail causes countless traders to blame "broker stop hunts" when their SELL Stop Loss was placed right at a chart swing high without adding the broker spread cushion. Equally important is knowing when to execute immediately vs staging a Sniper Limit: PivotFX READY_ENTER locks market timing on confirmed sweeps and value pullbacks, whereas WAIT_PULLBACK shields your Stop Loss by staging a Limit at the 20 EMA / OTE / FVG zone.',
        bulletPoints: [
          'BUY Execution Law: Enters at ASK (Bid + Spread) -> Stop Loss & Take Profit trigger on BID. Verify Ask vs Bid gap before clicking Buy.',
          'SELL Execution Law: Enters at BID -> Stop Loss & Take Profit trigger on ASK (Bid + Spread). Always pad SELL SL above swing high by Spread + ATR buffer.',
          'Spread % of SL Gate: Never execute a trade if Spread exceeds 20–22% of your Stop Loss distance (e.g., 2.2p Gold spread requires at least 12–15p SL).',
          'Market vs Limit Rule: Click Market only on READY_ENTER (closed candle confirmation + intact R:R); use Arm LIMIT on WAIT_PULLBACK to trim drawdown.',
          'TP1 50% + Breakeven Discipline: Close 50% volume at TP1 (~0.75R–0.9R) and immediately shift SL past entry + spread cost so remaining volume is a zero-risk runner.'
        ],
        illustration: {
          type: 'table',
          title: 'MT4 / MT5 Bid vs Ask Execution Reference Card',
          caption: 'Eliminate Premature Spread Stop-Outs & Unnecessary Entry Drawdown',
          content: `   ORDER SIDE  |  FILLS AT        |  SL & TP TRIGGER ON   |  CRITICAL MT5 RULE
   ────────────┼──────────────────┼──────────────────────┼──────────────────────────────────────────
   BUY Order   |  ASK (Bid+Sprd)  |  BID (Chart Line)    |  Enable "Show Ask Line" (F8) on MT5 chart
   SELL Order  |  BID (Chart)     |  ASK (Bid+Spread)    |  Pad SELL SL by Broker Spread + Wick ATR
   BUY LIMIT   |  ASK <= Limit    |  BID (Chart Line)    |  Chart wick must dip below EP by Spread
   SELL LIMIT  |  BID >= Limit    |  ASK (Bid+Spread)    |  Avoid staging within 15m of NFP/CPI news

   30-SECOND PRE-EXECUTION CHECKLIST:
   [1] Session Open & Spread % SL < 22% (Not Rollover 23:45–00:15 EAT)
   [2] M15/H1 Candle Closed Confirming Direction + No Opposing BOS/CHoCH
   [3] Lot Size Capped at <= $2.00 (0.01 Micro) or Account Risk Budget
   [4] TP1 Set for 50% Partial Bank + Breakeven SL Shift`
        },
        realWorldExample: {
          pair: 'XAU/USD & GBP/USD MT5 Execution',
          context: 'A trader shorted XAU/USD on FXPesa with a 2.2 pip spread during London expansion and placed SL exactly at the M15 wick high (2652.00).',
          setup: 'Price rallied to Bid 2651.82 (18 points below the chart high), yet the MT5 SELL position stopped out because Ask hit 2652.04.',
          outcome: 'Using PivotFX Spread-Cushioned SL (swing + spread + ATR) plus Ask-line awareness kept the next Gold short alive through a 2652.10 retest for +58 pips (+2.4R).',
          keyTakeaway: 'Charts show Bid; SELL stops die on Ask. Account for spread before pressing Sell.'
        },
        actionableChecklist: [
          'Press F8 -> Show -> "Show Ask line" inside your MT4/MT5 mobile and desktop charts.',
          'Check PivotFX Bid / Ask Quote and Spread % SL badge on the Order Ticket before executing.',
          'Enable Auto-Trail / 50% @ TP1 + BE scaling so winning trades lock risk-free profit automatically.'
        ]
      }
    ]
  },

  // ==========================================
  // PILLAR 5: /risk-management — Risk & Capital Management Masterclass
  // ==========================================
  {
    id: '/risk-management',
    route: '/risk-management',
    number: '05',
    title: 'Risk & Capital Management Masterclass',
    subtitle: 'Mathematical Invariance, Lot Sizing & Survival Blueprints',
    oneLineHook: 'Master the mathematics of risk: the $2 rule, lot size formulas, drawdown protection, and working calculators.',
    badge: 'Capital Shield',
    category: 'Risk & Mindset',
    overview: 'Risk management is the only factor in financial trading that you control with 100% certainty. You cannot control where the market moves; you can only control how much you lose when you are wrong. This pillar teaches the mathematical law of ruin, fixed fractional risk, drawdown mechanics, and features three working interactive calculators built directly into the page.',
    learningOutcomes: [
      'Master the mathematical Law of Gambler’s Ruin and how to prevent account blowouts',
      'Implement the $2.00 Survival Rule (260 KES cap) for small live and demo accounts',
      'Use the built-in Lot Size Calculator to determine exact lot sizes for any stop loss',
      'Model 12-month compound growth using the interactive Capital Growth Simulator',
      'Navigate prop firm trailing drawdown rules to protect funded challenge accounts'
    ],
    lessons: [
      {
        id: 'rm-01',
        number: '01',
        title: 'The Mathematical Law of Ruin & Account Survival',
        levelTag: 'Beginner',
        duration: '18 mins',
        summary: 'Why losing 50% of your account requires a 100% gain just to break even: Understanding the asymmetric math of losses.',
        concept: 'The mathematics of account drawdown are asymmetrical. If you lose 10% of your account, you need an 11.1% gain to recover. If you lose 20%, you need a 25% gain. But if you lose 50%, you must generate a 100% return just to get back to zero! At 75% drawdown, you need a 300% gain. Retail traders who risk 10% or 20% per trade are mathematically guaranteed to blow their accounts due to inevitable losing streaks.',
        bulletPoints: [
          'Asymmetric Recovery Math: Losses degrade capital exponentially, making recovery mathematically improbable.',
          'Inevitable Losing Streaks: In any series of 100 trades with a 50% win rate, you will face a streak of 6 to 8 consecutive losses.',
          'The 1% - 2% Golden Rule: By risking only 1% to 2% per trade, an 8-trade losing streak only dents your account by 8-15%.',
          'Capital Preservation Priority: Rule #1: Protect your capital. Rule #2: Never forget Rule #1.'
        ],
        illustration: {
          type: 'table',
          title: 'The Drawdown Recovery Reality Matrix',
          caption: 'Why Big Losses Are Mathematical Death',
          content: `Account Drawdown │ Remaining Equity │ Required Gain to Break Even │ Feasibility
─────────────────┼──────────────────┼─────────────────────────────┼──────────────
10% Loss         │ $900 ($1,000)    │ 11.1% Gain                  │ Easy
20% Loss         │ $800             │ 25.0% Gain                  │ Achievable
30% Loss         │ $700             │ 42.8% Gain                  │ Challenging
50% Loss         │ $500             │ 100.0% Gain (DOUBLE!)       │ Rare / Risky
75% Loss         │ $250             │ 300.0% Gain (4X ACCOUNT!)   │ Near Impossible
90% Loss         │ $100             │ 900.0% Gain (10X ACCOUNT!)  │ ACCOUNT RUINED`
        },
        realWorldExample: {
          pair: 'General Account',
          context: 'Trader started with $1,000. Risked $200 (20%) per trade. Suffered 4 consecutive losses during volatile news.',
          setup: 'Account plunged to $200 (-80% drawdown).',
          outcome: 'Felt desperate, tried to double down to recover, and lost the remaining $200 within 24 hours.',
          keyTakeaway: 'Never allow an account to exceed a 10% total drawdown. Small losses are easily recovered; large losses destroy.'
        },
        actionableChecklist: [
          'Cap maximum risk on any single trade to 1.0% to 2.0% of account equity.',
          'Never risk more than 5% total open risk across all simultaneous positions.',
          'If account suffers 6% drawdown in a single week, halt trading until Monday.'
        ]
      },
      {
        id: 'rm-02',
        number: '02',
        title: 'The $2.00 Survival Rule (260 KES)',
        levelTag: 'Beginner',
        duration: '16 mins',
        summary: 'The institutional small-capital discipline framework engineered in Global Desk: Limiting risk to exactly $2.00 per trade.',
        concept: 'In Kenya and emerging economies, most retail traders start with small accounts ($50 to $200 / 6,500 KES to 26,000 KES). When a beginner risks $20 on a $50 account, they have only 2.5 attempts before liquidation. The $2.00 Rule mandates that on any account under $200, the maximum allowable dollar loss on any trade is strictly $2.00 (approx 260 KES). This grants a beginner 25 to 50 consecutive attempts to master execution discipline without financial ruin.',
        bulletPoints: [
          '25+ Bullet Attempts: A $50 account with a $2 risk cap can survive 25 consecutive mistakes before blowing up.',
          'Emotional Detachment: Losing 260 KES does not cause heart palpitations, panic, or revenge trading.',
          'Skill Mastery Over Dollar Greed: Focus on mastering pip execution, not making millions overnight.',
          'Micro Lot Sizing: Requires trading strictly 0.01 micro lots with 20-pip stops.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The $2 Survival Rule Architecture',
          caption: '25 Consecutive Attempts to Learn Forex',
          content: `Account Equity: $50.00 (approx 6,500 KES)
  │
  ├──► Traditional Gambler Retail Risk: $15.00 / Trade
  │    Number of Mistakes Allowed: 3 Losses -> ACCOUNT BLOWN IN 2 HOURS!
  │
  └──► THE $2.00 SURVIVAL RULE: Strictly $2.00 / Trade (260 KES)
       Number of Mistakes Allowed: 25 CONSECUTIVE LOSSES!
       
       Trader 1 (Gambler): Blows up on Monday -> Quits forex forever in debt.
       Trader 2 ( Risk Rule): Takes 25 trades, learns discipline, masters edge,
                               grows $50 into $150, qualifies for Prop Firm!`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader with a 10,000 KES ($77) account adhered strictly to the $2.00 risk cap.',
          setup: 'Experienced 5 consecutive losses while learning trendline breaks (-$10.00 total).',
          outcome: 'Account stood at $67. Trader remained calm, caught two 1:4 winners (+32 pips each), and recovered to $83.',
          keyTakeaway: 'Survival is victory in the early stages of trading. Protect your capital so you can stay in the game.'
        },
        actionableChecklist: [
          'If your account is under $200, enforce a hard $2.00 stop loss cap on every trade.',
          'Calculate lot size: $2.00 / (Stop Loss in Pips * $10) on standard currency pairs.',
          'Never increase your dollar risk until your account balance doubles organically.'
        ]
      },
      {
        id: 'rm-03',
        number: '03',
        title: 'Exact Lot Size Calculation Formula',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'The universal formula every professional trader uses to calculate exact lot sizes based on stop loss distance.',
        concept: 'Never guess your lot size. The lot size is the mathematical output of your Account Equity, your Risk Percentage, and your Stop Loss in pips. If your stop loss is wide (e.g. 40 pips), your lot size must shrink. If your stop loss is tight (e.g. 10 pips), your lot size can increase, while your DOLLAR RISK REMAINS EXACTLY IDENTICAL.',
        bulletPoints: [
          'The Universal Formula: Lot Size = (Account Equity * Risk %) / (Stop Loss in Pips * Pip Value).',
          'Dynamic Sizing: Different stop loss distances yield different lot sizes, but identical dollar risk.',
          'Standardizing Risk: A 15-pip loss on a tight setup and a 30-pip loss on a swing setup cost you the EXACT same dollar amount.',
          'Built-in Calculator: Use the interactive calculator tool below to compute this instantly.'
        ],
        illustration: {
          type: 'formula',
          title: 'The Universal Lot Size Formula',
          caption: 'Mathematical Lot Sizing Engine',
          content: `                       Account Equity ($) * Risk %
   Lot Size (Units) = ──────────────────────────────────
                       Stop Loss (Pips) * Pip Value / Lot

Example 1 (Tight Scalp Setup):
   • Account: $1,000  │  Risk: 1% ($10.00)  │  Stop Loss: 10 Pips
   • Lot Size = $10.00 / (10 * $10) = 0.10 Mini Lot

Example 2 (Wide Swing Setup):
   • Account: $1,000  │  Risk: 1% ($10.00)  │  Stop Loss: 40 Pips
   • Lot Size = $10.00 / (40 * $10) = 0.025 -> 0.02 Micro Lots!
   
BOTH TRADES RISK EXACTLY $10.00! ZERO RISK DISCREPANCY!`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Trader wanted to trade a wide 35-pip swing stop without risking more than $2.00.',
          setup: 'Applied formula: $2.00 / (35 pips * $10) = 0.0057 -> Rounded down to 0.01 micro lot.',
          outcome: 'When stopped out, total loss was only $3.50 (completely manageable for the account).',
          keyTakeaway: 'Always adjust lot size to your stop loss, never adjust your stop loss to fit a fixed lot size.'
        },
        actionableChecklist: [
          'Memorize the lot size formula or bookmark the interactive calculator below.',
          'Never enter a round lot size (like 0.10 or 0.50) without mathematical verification.',
          'Round down to the nearest safe micro lot if the formula output is fractional.'
        ]
      },
      {
        id: 'rm-04',
        number: '04',
        title: 'Daily Loss Limits & The Hard Stop Discipline',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Set automated daily loss limits (3-5%) to prevent tilt, revenge trading, and emotional blowout days.',
        concept: 'Even the most disciplined traders can experience days where their market read is completely off. The difference between a professional and an amateur is that a professional has a hard Daily Loss Limit. If a professional loses 3% to 4% of their account in a single day, they close their computer and do not place another trade until the following morning. This ensures that a bad day never becomes a fatal day.',
        bulletPoints: [
          'Daily Loss Limit: Typically set at 3% for personal accounts, and 4% for prop firm challenges (max limit is 5%).',
          'The 2-Loss Rule: If you lose 2 consecutive trades in a single session, walk away immediately.',
          'Emotional Reset: It takes the human nervous system at least 2 hours to recover from high-stress financial loss.',
          'Prop Firm Protection: Prop firms automatically terminate accounts that breach daily drawdown.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The Daily Circuit Breaker Protocol',
          caption: 'How to Halt Trading Before Disaster Strikes',
          content: `Daily Account Starting Balance: $10,000 (Prop Firm Challenge)
Daily Maximum Allowed Loss (4%): -$400.00

Trade 1: -$100 Loss (1R) ──► Re-assess market. 1 Trade remaining today.
   │
Trade 2: -$100 Loss (1R) ──► TWO CONSECUTIVE LOSSES!
   │
   └──► [ CIRCUIT BREAKER TRIGGERED! ]
        1. Close MetaTrader terminal completely
        2. Disconnect VPS or log out of mobile MT4 app
        3. Do NOT open TradingView for the rest of the day
        4. Account equity is preserved at $9,800 (-2% total loss)
        5. Come back tomorrow with 100% emotional clarity!`
        },
        realWorldExample: {
          pair: 'General Account',
          context: 'Trader lost 2 trades at 11:30 AM EAT (-$4.00 total on $100 account).',
          setup: 'Followed the Daily Loss Limit rule: closed laptop and went for a run at the desk.',
          outcome: 'Market chopped violently all afternoon, wiping out several friends in a local trading group. Trader was safe.',
          keyTakeaway: 'The greatest trade you will ever make is the trade you decide NOT to take when you are frustrated.'
        },
        actionableChecklist: [
          'Define your exact Daily Loss Limit in dollars before Monday morning.',
          'Enforce the 2-Loss Rule: 2 consecutive losses in one day = close charts until tomorrow.',
          'Never attempt to "make back" morning losses in the afternoon session.'
        ]
      },
      {
        id: 'rm-05',
        number: '05',
        title: 'Asymmetric Risk-to-Reward: Winning with a 40% Win Rate',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'The mathematical secret of institutional profitability: How 1:2 and 1:3 reward-to-risk ratios generate massive wealth.',
        concept: 'Amateur traders mistakenly believe that profitable trading requires being right 80% or 90% of the time. The reality of professional trading is that most hedge funds and prop traders operate with win rates between 40% and 55%. By enforcing an Asymmetrical Risk-to-Reward Ratio (where every winning trade makes 2x to 3x what you risk on a loss), you can lose more trades than you win and still generate substantial profits.',
        bulletPoints: [
          '1:1 Risk/Reward: Requires a 50% win rate just to break even (excluding broker spread/commissions).',
          '1:2 Risk/Reward: Requires only a 33.3% win rate to break even. A 45% win rate is highly profitable.',
          '1:3 Risk/Reward: Requires only a 25.0% win rate to break even! You can be WRONG 70% of the time and still make money.',
          'Cut Losses Short, Let Winners Run: The core tenet of every legendary trader in financial history.'
        ],
        illustration: {
          type: 'table',
          title: 'Win Rate vs Risk-Reward Breakeven Matrix',
          caption: 'The Mathematics of Asymmetry',
          content: `Risk-to-Reward Ratio │ Minimum Win Rate Needed to Break Even │ Profit at 50% Win Rate (10 Trades)
─────────────────────┼────────────────────────────────────────┼────────────────────────────────────
1 : 1 (Equal)        │ 50.0% Win Rate                         │ $0.00 (Breakeven)
1 : 1.5              │ 40.0% Win Rate                         │ +$2.50 (Profitable)
1 : 2.0 (Standard)   │ 33.3% Win Rate                         │ +$5.00 (Highly Profitable)
1 : 3.0 (Optimal)    │ 25.0% Win Rate                         │ +$10.00 (Doubles Account Risk!)
1 : 5.0 (Runners)    │ 16.7% Win Rate                         │ +$20.00 (Exceptional Wealth Engine)`
        },
        realWorldExample: {
          pair: 'EUR/USD & GBP/USD',
          context: 'Trader took 10 trades risking $2.00 each with a 1:3 RRR (Wins = +$6.00, Losses = -$2.00).',
          setup: 'Lost 6 trades (-$12.00 total). Won only 4 trades (+$24.00 total).',
          outcome: 'Net Profit: +$12.00 (+24% account growth on a $50 account) DESPITE A 40% WIN RATE!',
          keyTakeaway: 'You do not need to be right all the time. You just need to make significantly more when you are right.'
        },
        actionableChecklist: [
          'Never enter any trade with a projected Risk-to-Reward Ratio below 1:2.0.',
          'Check your average win vs average loss every weekend in your trade journal.',
          'Use the built-in Risk-Reward Calculator below to verify your setup parameters.'
        ]
      },
      {
        id: 'rm-06',
        number: '06',
        title: 'Drawdown Mechanics: Static vs Trailing Prop Firm Drawdown',
        levelTag: 'Advanced',
        duration: '20 mins',
        summary: 'Deconstruct the proprietary firm drawdown trap: Static vs Trailing drawdown and how to navigate prop firm rules.',
        concept: 'Proprietary trading firms (FTMO, FundedNext, MFF) enforce strict drawdown rules: typically a 5% Daily Drawdown and a 10% Overall Drawdown. However, many prop firms use a "Trailing Drawdown" model based on peak unrealized balance or equity. Understanding whether your drawdown trails high-water marks or stays static from starting balance is essential to prevent unexpected challenge disqualifications.',
        bulletPoints: [
          'Static Drawdown: Fixed from your starting account balance (e.g. $10,000 account cannot drop below $9,000).',
          'Trailing Drawdown: Moves upward as your account balance or floating equity increases, locking in your floor.',
          'Peak Equity Trailing Trap: If a trade is floating +$600 profit and reverses to $0, some trailing rules lock the floor higher.',
          'Prop Firm Survival Rule: Reduce your risk to 0.5% per trade during prop firm challenges to give yourself 20 attempts.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Static vs Trailing Drawdown Visualized',
          caption: 'How Trailing Drawdown Traps Unprepared Traders',
          content: `Account Starts at $10,000 (10% Max Drawdown = $9,000 Floor)
   │
   ▼ Trader makes +$1,000 profit (Balance reaches $11,000)
   │
   ├──► STATIC DRAWDOWN:
   │    Floor STAYS at $9,000! You now have $2,000 of drawdown buffer ($11,000 - $9,000)!
   │
   └──► TRAILING DRAWDOWN:
        Floor TRAILS UPWARD to $10,000 ($11,000 - $1,000)!
        If account pulls back from $11,000 to $9,999 -> ACCOUNT TERMINATED!
        (Even though you are still above your starting $10,000 balance!)`
        },
        realWorldExample: {
          pair: 'Prop Firm Challenge',
          context: 'Trader took a $50,000 funded challenge with a trailing drawdown rule.',
          setup: 'Account grew to $52,500. Trader did not realize the drawdown floor had trailed up to $50,000.',
          outcome: 'Suffered a $2,600 pullback; account dropped to $49,900 and failed the challenge.',
          keyTakeaway: 'Always read the exact drawdown fine print of your broker or prop firm before trading.'
        },
        actionableChecklist: [
          'Verify whether your prop firm uses Static Balance or Trailing Equity drawdown.',
          'Cut your risk in half (to 0.5% or 0.25%) whenever you are within 2% of a drawdown floor.',
          'Never leave large floating profits unmanaged in trailing drawdown accounts.'
        ]
      },
      {
        id: 'rm-07',
        number: '07',
        title: 'Currency Correlation Risk: Avoiding Doubled Exposure',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Never open EUR/USD Long and GBP/USD Long simultaneously: Understanding positive and negative currency correlation.',
        concept: 'Currencies do not move in vacuum silos; they are interconnected via global macroeconomic flows. EUR/USD and GBP/USD share a positive correlation of over +85% because both are traded against the US Dollar. If you open a 1% risk Buy on EUR/USD and simultaneously open a 1% risk Buy on GBP/USD, you are not diversifying—you are simply taking a 2% leveraged bet against the US Dollar!',
        bulletPoints: [
          'Positive Correlation (+80% to +100%): Pairs move in the same direction (e.g. EUR/USD and GBP/USD).',
          'Negative Correlation (-80% to -100%): Pairs move in opposite directions (e.g. EUR/USD and USD/CHF).',
          'The Doubled Risk Trap: Opening long positions on correlated pairs doubles your loss when the USD spikes.',
          'The Hedging Illusion: Buying EUR/USD while Selling GBP/USD simply creates a synthetic EUR/GBP trade with double spread cost.'
        ],
        illustration: {
          type: 'table',
          title: 'Major Currency Correlation Matrix',
          caption: 'How Currency Pairs Move Together',
          content: `Pair 1   │ Pair 2   │ Correlation % │ Relationship │ Risk Rule
─────────┼──────────┼───────────────┼──────────────┼─────────────────────────
EUR/USD  │ GBP/USD  │ +88% (High)   │ Move Together│ Never enter both same direction
EUR/USD  │ USD/CHF  │ -92% (High)   │ Move Opposite│ Buying both cancels out (Dead risk)
GBP/USD  │ GBP/JPY  │ +75% (Medium) │ Move Together│ High Sterling volatility exposure
AUD/USD  │ NZD/USD  │ +90% (High)   │ Move Together│ Commodity dollar lock
EUR/USD  │ USD/JPY  │ -65% (Inverse)│ Often Inverse│ Watch DXY dollar dominance`
        },
        realWorldExample: {
          pair: 'EUR/USD & GBP/USD',
          context: 'Trader opened Long on EUR/USD ($2 risk) and Long on GBP/USD ($2 risk).',
          setup: 'US Federal Reserve Chairman gave an unscheduled hawkish comment; USD surged 60 pips.',
          outcome: 'Both trades stopped out simultaneously (-$4.00 loss in 10 seconds). Doubled loss.',
          keyTakeaway: 'Pick the single cleanest setup among correlated pairs. Never trade both at once.'
        },
        actionableChecklist: [
          'Compare EUR/USD and GBP/USD setups; choose only the one with the highest confluence score.',
          'Never hold more than 1 open trade involving the US Dollar simultaneously.',
          'Check correlation tables weekly on Mataf or Myfxbook.'
        ]
      },
      {
        id: 'rm-08',
        number: '08',
        title: 'Scaling In, De-risking & The Free Trade Protocol',
        levelTag: 'Advanced',
        duration: '18 mins',
        summary: 'How institutional traders eliminate trade anxiety by moving to breakeven after 1R and scaling into winners.',
        concept: 'The moment you enter a trade, your risk exposure is at its maximum (100% of planned loss). A professional trader’s primary goal during the first 30 minutes of a trade is to "De-risk" the position as rapidly as structurally sensible. Once price moves 1.5R in your favor and clears a minor market structure, you shift your stop loss to your exact entry price (Breakeven). At that moment, financial risk on the trade drops to exactly $0.00.',
        bulletPoints: [
          'The De-risking Threshold: Never move to Breakeven too early (like at +5 pips) or you will get wicked out.',
          'Structural Breakeven: Wait for a new Higher Low (in an uptrend) to form before tucking your stop behind it at BE.',
          'The Free Trade Mindset: Once at Breakeven, dopamine and anxiety vanish; you can hold for massive multi-day targets.',
          'Pyramiding / Scaling In: Adding to winning trades from a position of house money, not adding to losers.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The De-Risking & Scaling-In Timeline',
          caption: 'From Initial Risk to Completely Free Runner',
          content: `Phase 1 (T = 0 mins): ENTRY AT 1.12670
   Stop Loss: 1.12470 (20 Pips = $2.00 Risk). Risk Exposure = 100%.

Phase 2 (T = 45 mins): PRICE REACHES 1.12970 (+30 Pips = +1.5R)
   Market prints a clean M15 Higher Low at 1.12820.
   ACTION: Move Stop Loss from 1.12470 up to 1.12670 (ENTRY PRICE / BREAKEVEN).
   RISK EXPOSURE = $0.00! TRADE IS NOW 100% RISK-FREE!

Phase 3 (T = 90 mins): PRICE BREAKS OUT TO 1.13370 (+70 Pips = +3.5R)
   Take 50% partial profit (+$3.50 banked).
   Trail remaining stop to 1.12970 (Lock in +$1.50 profit on the runner)!`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Trader entered long at 1.34998; at 1.35450 (+45 pips), shifted stop to 1.34998 (BE).',
          setup: 'Surprise Bank of England rate rumor caused a sudden 60-pip flash crash.',
          outcome: 'Stopped out at 1.34998 for $0.00 loss. No capital lost. Account was 100% protected.',
          keyTakeaway: 'The Breakeven rule saves your trading career from unforeseen black swan market events.'
        },
        actionableChecklist: [
          'Set a mental rule: Once price reaches +1.5R, look for the nearest swing to move stop to BE.',
          'Never move stop loss to breakeven before price has created a new structural high/low.',
          'Celebrate a breakeven stop-out as a victory of capital protection.'
        ]
      },
      {
        id: 'rm-09',
        number: '09',
        title: 'Interactive Calculators Lab: Lot Sizer, RRR & Compounder',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Master the three interactive calculators built into this pillar: Lot Sizer, Risk-Reward Calculator, and 12-Month Compounder.',
        concept: 'This pillar features three working software calculators engineered in React. 1) The Lot Size Calculator translates your balance, risk %, and stop loss into exact MT4 lot sizes. 2) The Risk-to-Reward Calculator computes required win rates and payout targets. 3) The 12-Month Capital Growth Simulator demonstrates how compounding modest 8% monthly gains scales a $100 account into substantial funding.',
        bulletPoints: [
          'Lot Size Calculator: Inputs Balance, Risk $, and SL Pips -> outputs exact Micro/Mini Lots.',
          'Risk-Reward Calculator: Inputs Entry, SL, and TP -> computes exact RRR and required win rate.',
          'Compound Growth Simulator: Projects account equity over 12 months with disciplined risk management.',
          'Real Mathematics: Zero marketing hype; grounded in pure mathematical probability.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Compounding Power of Modest Returns',
          caption: 'Scaling $100 with Disciplined 8% Monthly Compounding',
          content: `Initial Capital: $100.00  │  Monthly Target: 8.0%  │  Risk / Trade: $2.00
Month 1:  $108.00         Month 7:  $171.38
Month 2:  $116.64         Month 8:  $185.09
Month 3:  $125.97         Month 9:  $199.90 (DOUBLED ACCOUNT!)
Month 4:  $136.05         Month 10: $215.89
Month 5:  $146.93         Month 11: $233.16
Month 6:  $158.69         Month 12: $251.82 (+151% ANNUAL RETURN!)

*Slow, steady compounding beats the boom-and-bust cycle every single time.*`
        },
        realWorldExample: {
          pair: 'Account Simulation',
          context: 'Trader used the Compound Simulator below to plan their 12-month funded trajectory.',
          setup: 'Committed to 8% monthly target instead of trying to make 100% in a week.',
          outcome: 'Avoided over-leveraging; passed an FTMO $50K challenge within 6 months.',
          keyTakeaway: 'Great traders think in years, not in days. Let compounding do the heavy lifting.'
        },
        actionableChecklist: [
          'Scroll down to the interactive calculators embedded below in this page.',
          'Input your real current account balance into the Lot Size Calculator.',
          'Experiment with the 12-Month Compound Growth Simulator to establish realistic monthly goals.'
        ]
      },
      {
        id: 'rm-10',
        number: '10',
        title: 'Capital Preservation Plan for a $100K Prop Firm Account',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'The exact risk management protocol required to manage and scale a six-figure $100,000 funded prop firm account.',
        concept: 'Managing a $100,000 funded prop firm account is completely different from trading a $50 personal account. On a $100K account, your risk per trade is not 2%—it is 0.25% to 0.50% ($250 to $500 per trade). With an overall drawdown limit of $10,000 (10%), risking $500 per trade gives you 20 consecutive losing trades of buffer. A single 1:3 winner delivers $1,500 in profit (approx 195,000 KES), creating life-changing income without endangering the account.',
        bulletPoints: [
          'The 0.5% Maximum Risk Cap: Never risk more than $500 per trade on a $100K account.',
          'The 1.5% Daily Loss Stop: If down -$1,500 in a day, trading is locked until tomorrow.',
          'Target Realism: A modest 4% to 6% monthly gain generates $4,000 to $6,000 in monthly payouts.',
          'Payout Distribution: Withdraw 80% of profits to your local bank or M-Pesa immediately; never leave profit buffer with the prop firm.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The $100K Funded Account Risk Blueprint',
          caption: 'Institutional Execution Parameters',
          content: `Funded Account Size: $100,000.00 USD
Maximum Permitted Overall Drawdown (10%): $10,000.00
Maximum Permitted Daily Drawdown (5%): $5,000.00

Operational Risk Parameters:
   • Risk Per Trade: 0.50% = $500.00 USD
   • Number of Consecutive Losses to Hit Max Drawdown: 20 Trades!
   • Daily Loss Circuit Breaker: 3 Losses = -$1,500.00 (Stop trading for the day!)
   
Monthly Outcome Projection (Conservative 50% Win Rate, 1:2.5 RRR):
   • 12 Trades Taken: 6 Wins (+$1,250 each = +$7,500), 6 Losses (-$500 each = -$3,000)
   • NET MONTHLY PROFIT: +$4,500.00 USD (approx 585,000 KES!)
   • 80% Trader Profit Split: +$3,600.00 USD PAID DIRECTLY TO YOU!`
        },
        realWorldExample: {
          pair: 'Funded Account',
          context: 'Trader passed a $100,000 prop firm challenge. Resisted the urge to use 5.00 standard lots.',
          setup: 'Stuck strictly to 0.5% risk ($500 / trade) using the lot calculator.',
          outcome: 'Maintained account for 14 consecutive months, taking out over $48,000 in verified payouts.',
          keyTakeaway: 'The goal is not to trade big; the goal is to trade consistently and withdraw real profits.'
        },
        actionableChecklist: [
          'If trading a prop account, lock your risk between 0.25% and 0.50% per trade.',
          'Establish your hard daily drawdown circuit breaker at 1.5% to 2.0%.',
          'Request withdrawals immediately on the first eligible payout date every month.'
        ]
      }
    ]
  },

  // ==========================================
  // PILLAR 6: /psychology — Trading Psychology & Discipline Masterclass
  // ==========================================
  {
    id: '/psychology',
    route: '/psychology',
    number: '06',
    title: 'Trading Psychology & Discipline Masterclass',
    subtitle: 'Neuroscience of Risk, Emotional Mastery & The Anti-Tilt Shield',
    oneLineHook: 'Eliminate FOMO, revenge trading, and emotional self-sabotage with working mindset tools and the 1-hour kill switch.',
    badge: 'Mindset Shield',
    category: 'Risk & Mindset',
    overview: 'Trading psychology is not motivational speaking; it is the neurological management of fear, greed, cortisol, and dopamine. This pillar teaches the psychological frameworks of elite institutional traders, breaks down the cognitive traps of revenge trading and FOMO, and includes an interactive Mindset Self-Assessment Quiz and a working 1-Hour Anti-Tilt Kill Switch.',
    learningOutcomes: [
      'Deconstruct the neurochemical loop of FOMO and cortisol-induced revenge trading',
      'Master the "Sniper Mindset": Waiting hours or days for your single verified setup',
      'Implement strict trading hours control to prevent boredom and screen fatigue',
      'Take the interactive Mindset Self-Assessment Quiz to diagnose psychological leaks',
      'Engage the 1-Hour Anti-Tilt Kill Switch to protect your account during emotional distress'
    ],
    lessons: [
      {
        id: 'psy-01',
        number: '01',
        title: 'The Neuroscience of Fear, Greed & Dopamine in Forex',
        levelTag: 'Beginner',
        duration: '18 mins',
        summary: 'How the human amygdala hijacks rational decision-making when money is on the line and how to rewire your brain.',
        concept: 'The human brain evolved to survive physical threats on the savannah, not to manage abstract probabilities in financial markets. When you face a floating loss, your amygdala releases cortisol and adrenaline, triggering a "Fight or Flight" response. In trading, "Fight" manifests as revenge trading and doubling lot sizes; "Flight" manifests as cutting winning trades prematurely out of panic. Professional trading requires engaging the prefrontal cortex to make calm, probabilistic decisions.',
        bulletPoints: [
          'The Amygdala Hijack: Emotional panic overrides rational prefrontal calculation in less than 200 milliseconds.',
          'Dopamine Addiction: The brain treats volatile green candles like a casino slot machine, seeking quick dopamine hits.',
          'Physiological Awareness: Recognize physical symptoms of tilt: shallow breathing, elevated heart rate, tense shoulders.',
          'The Reset Breath: Inhaling deeply for 4 seconds, holding for 4 seconds, and exhaling for 6 seconds instantly reduces cortisol.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Neurological Hijack in Retail Trading',
          caption: 'Amateur Emotional Loop vs Professional Process',
          content: `AMATEUR TRADER LOOP (Dopamine & Cortisol Driven):
   Sees green candle -> Dopamine Spike -> FOMO Buy at Peak!
       │
   Price reverses -> Cortisol Flood -> Panic & Anxiety!
       │
   Takes loss -> Rage / Pride Invalidation -> REVENGE TRADE! (ACCOUNT BLOWN)
   ────────────────────────────────────────────────────────────────────────
PROFESSIONAL TRADER LOOP (Prefrontal Cortex Driven):
   Sees green candle -> Checks Checklist: "Extended from 20 EMA, No Trade."
       │
   Market pulls back into Key Zone -> Executes predetermined $2 risk.
       │
   Outcome: Accepts win or loss with zero emotional shift. Outcome is probabilistic!`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader felt a surge of excitement seeing a 30-pip candle breakout during news.',
          setup: 'Noticed elevated heart rate and shallow breathing; recognized the dopamine trap.',
          outcome: 'Took 3 deep reset breaths and waited. The candle instantly reversed 40 pips. Saved from a massive loss.',
          keyTakeaway: 'When your heart starts racing, step away from the computer immediately. Never trade on adrenaline.'
        },
        actionableChecklist: [
          'Notice your physical posture and breathing before clicking Buy or Sell.',
          'If you feel excitement or urgency, you are gambling, not trading.',
          'Use the 4-4-6 breathing exercise whenever an unexpected market move occurs.'
        ]
      },
      {
        id: 'psy-02',
        number: '02',
        title: 'Eliminating FOMO (Fear Of Missing Out)',
        levelTag: 'Beginner',
        duration: '16 mins',
        summary: 'Why chasing candles is financial suicide and how to develop the patience of an institutional market sniper.',
        concept: 'FOMO (Fear Of Missing Out) is the psychological delusion that an unexpected market move is the "last opportunity" you will ever have to make money. Retail traders see a fast green candle, panic that they are being left behind, and buy at the exact peak—directly into institutional sell orders. The reality of the $7.5 Trillion forex market is that high-probability setups occur every single day.',
        bulletPoints: [
          'The Endless Stream: The forex market produces clean trading setups every London and New York session.',
          'Chasing Equals Donating: Buying a market that has already moved 40 pips is donating capital to the traders who bought at the bottom.',
          'The Missing is Free: Missing a move costs you exactly $0.00. Chasing a move costs you your account.',
          'Celebration of Discipline: Celebrate missed moves that did not fit your plan as personal psychological triumphs.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Anatomy of a FOMO Buy Trap',
          caption: 'Where Retail Chasers Provide Institutional Liquidity',
          content: `                         [ PEAK: RETAIL FOMO TRAP ]
                                      ▲
                                     / \  <─── RETAIL BUYS HERE ("It's going to the moon!")
                                    /   \      INSTITUTIONS SELL TO THEM!
                                   /     \
                                  /       \
   Smart Money Entry             /         \
        ┌─┐                     /           \
        │ │                    /             \
        └─┘                   /               \
         ▲                   /                 ▼
   Institutional Buy ───────/                   SHARP CASCADE DOWN (-50 Pips!)
   at Key Support Level!                        Retail chasers stopped out!`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'GBP/USD surged 60 pips in 10 minutes on an unexpected news leak.',
          setup: 'Amateur jumped in at 1.35450; Professional let it go, noting no pullback occurred.',
          outcome: 'Market formed a Tower Top at 1.35480 and plummeted back to 1.34850. Amateur lost $14; Pro stayed safe.',
          keyTakeaway: 'Never chase a moving train. If you missed the station, wait for the next train.'
        },
        actionableChecklist: [
          'Repeat the mantra: "Missing a move costs me zero dollars; chasing costs me my capital."',
          'If price is more than 15 pips away from your planned entry, cancel the order.',
          'Take pride in watching a massive move happen without you if it did not meet your strict checklist.'
        ]
      },
      {
        id: 'psy-03',
        number: '03',
        title: 'Revenge Trading: Why Losses Turn Into Account Blowouts',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'How ego and the refusal to accept a loss triggers account-destroying revenge spirals, and how to stop them.',
        concept: 'Revenge trading occurs when a trader views a normal, probabilistic loss as a personal insult or failure of intelligence. Desperate to "get their money back" and prove the market wrong, the trader immediately opens another position with doubled lot size, completely abandoning their rules. Within 2 hours, a minor, manageable $2 loss spirals into a catastrophic 100% account blowout.',
        bulletPoints: [
          'Ego vs Probability: The market does not know who you are and has no personal vendetta against you.',
          'The Compounding Mistake: The only thing worse than a losing trade is making an undisciplined trade to fix it.',
          'The 15-Minute Rule: Never place a trade within 15 minutes of being stopped out on a loss.',
          'The Kill Switch Solution: If you feel angry after a loss, activate the 1-Hour Anti-Tilt Kill Switch below.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The Revenge Trading Death Spiral',
          caption: 'How a $2 Loss Turns into a $100 Blowout',
          content: `10:00 EAT: Trade 1 stopped out cleanly for -$2.00 (Normal 1R loss).
   │
   ▼ TRADER EGO INJURED: "The market cheated me! It wicked my stop!"
   │
10:04 EAT: Trade 2 opened immediately with 2x lot size (0.02 lot) -> -$4.00 Loss!
   │
   ▼ RAGE INTENSIFIES: Heart racing, face flushed, desperate to get back to zero!
   │
10:12 EAT: Trade 3 opened with 5x lot size (0.05 lot) without checking any rules!
   │
10:25 EAT: Spread widens during minor pullback -> -$25.00 Loss!
   │
10:30 EAT: All-in trade placed (0.20 lot) -> MARGIN CALL! ACCOUNT BLOWN!`
        },
        realWorldExample: {
          pair: 'USD/JPY',
          context: 'Trader took a legitimate -$2 loss on an invalid setup. Felt embarrassed in front of their trading peer.',
          setup: 'Immediately placed an oversized revenge short.',
          outcome: 'USD/JPY trended 80 pips higher. Blew 60% of account balance in 45 minutes.',
          keyTakeaway: 'Accept the loss immediately. A loss is simply the cost of doing business, like paying rent for a shop.'
        },
        actionableChecklist: [
          'Close your trading software for a minimum of 15 minutes after any stopped-out trade.',
          'Remind yourself that losses are statistically mandatory in any profitable trading system.',
          'Engage the 1-Hour Kill Switch button below whenever you feel the urge to revenge trade.'
        ]
      },
      {
        id: 'psy-04',
        number: '04',
        title: 'The "One Setup" Discipline: Waiting Like a Sniper',
        levelTag: 'Advanced',
        duration: '20 mins',
        summary: 'Why master traders master only ONE setup and ignore 95% of market noise to achieve extraordinary returns.',
        concept: 'Amateur traders suffer from "Strategy Hopping"—trying to trade scalps, breakouts, swings, harmonics, and news spikes all at once. Elite traders operate like military snipers. A sniper does not shoot at every bird that flies past; they lie in wait for hours for their single, high-value target. By mastering only ONE setup (such as the 20/50 EMA bounce or Tower Top reversal), your pattern recognition becomes flawless.',
        bulletPoints: [
          'Bruce Lee Principle: "I fear not the man who has practiced 10,000 kicks once, but I fear the man who has practiced one kick 10,000 times."',
          'Specialization Advantage: Knowing every nuance, failure mode, and fakeout of a single strategy.',
          'Filtering Noise: If your chosen setup is not present on the chart, THERE IS NO REASON TO TRADE.',
          'High Win-Rate Simplicity: Doing one simple thing repeatedly generates institutional wealth.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Machine Gunner vs The Sniper',
          caption: 'Overtrading vs Extreme Execution Discipline',
          content: `THE MACHINE GUNNER (Amateur Trader):
   • Trades 15 different pairs on 1-minute, 5-minute, and 15-minute charts.
   • Takes 25 trades a day. Pays massive broker spread fees.
   • Stressed, exhausted, confused. Account steadily declines.
   ────────────────────────────────────────────────────────────────────────
THE SNIPER (Professional Trader):
   • Trades only GBP/USD and EUR/USD on the M15 timeframe.
   • Trades only ONE setup: The 11:00 AM London Open Range Sweep.
   • Takes 1 to 2 trades per week. Zero emotional stress.
   • Banks 1:3 winners consistently. Passes funded challenges with ease!`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader decided to stop trading breakouts, news, and indicators; committed solely to 20/50 EMA bounces.',
          setup: 'Took only 4 trades all week; 3 were clean 1:2.5 winners, 1 was a loss.',
          outcome: 'Finished the week +6.5R profit with only 45 minutes of total screen time.',
          keyTakeaway: 'Ruthlessly eliminate every setup that is not your core flagship edge. Quality over quantity.'
        },
        actionableChecklist: [
          'Choose ONE flagship setup from Pillar 3 (e.g. Tower Reversal or 20/50 EMA Bounce).',
          'Commit to trading ONLY that setup for the next 30 days.',
          'If your chosen setup does not appear today, shut down your computer with pride.'
        ]
      },
      {
        id: 'psy-05',
        number: '05',
        title: 'Trading Hours Control & Screen Addiction Defense',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Why sitting in front of charts for 8 hours destroys trading performance and how to restrict execution to peak hours.',
        concept: 'Financial trading is an intellectual and psychological performance discipline, similar to playing grandmaster chess. Cognitive decision-making power deteriorates rapidly after 90 to 120 minutes of continuous chart monitoring. When you sit in front of charts all day, your brain becomes bored and begins "hallucinating" setups that do not exist, leading to overtrading and catastrophic losses.',
        bulletPoints: [
          'Decision Fatigue: The quality of your trading decisions degrades with every hour spent staring at charts.',
          'The 2-Hour Window: Institutional traders execute primarily during the first 2 hours of London and New York opens.',
          'Strict Trading Schedule: 10:45 AM - 13:00 PM EAT (London), and 15:15 PM - 18:00 PM EAT (New York).',
          'Life Beyond Charts: Spend your remaining time studying, exercising, working, and living.'
        ],
        illustration: {
          type: 'table',
          title: 'The High-Performance Trader Daily Schedule',
          caption: 'Optimizing Cognitive Bandwidth in Nairobi Time (EAT)',
          content: `Time (EAT)       │ Activity                       │ Status
─────────────────┼────────────────────────────────┼─────────────────────────
08:00 - 09:00    │ Exercise, breakfast, mental prep│ Screen OFF
10:30 - 10:50    │ Daily Bias check & Asian Range │ Prep mode
11:00 - 13:00    │ LONDON OPEN EXECUTION WINDOW   │ HIGH FOCUS TRADING
13:00 - 15:15    │ Lunch, errands, day job, walk  │ SCREEN OFF (No trading!)
15:30 - 17:30    │ NY OVERLAP EXECUTION WINDOW    │ HIGH FOCUS TRADING
18:00 onwards    │ Journal trades, close terminal │ 100% OFF (Rest & Family)`
        },
        realWorldExample: {
          pair: 'All Pairs',
          context: 'Trader used to trade from 8:00 AM to 11:00 PM on their phone while working.',
          setup: 'Restricted trading strictly to 11:00 AM - 1:00 PM EAT.',
          outcome: 'Win rate jumped from 38% to 62% in 3 weeks. Anxiety evaporated.',
          keyTakeaway: 'The market is not paying you for overtime. Trade peak hours and step away.'
        },
        actionableChecklist: [
          'Set a strict calendar alarm: Trading allowed ONLY from 11:00 AM to 1:00 PM and 3:30 PM to 5:30 PM EAT.',
          'Delete trading apps from your phone if you cannot stop checking them during family dinners.',
          'Measure your performance based on adherence to your schedule.'
        ]
      },
      {
        id: 'psy-06',
        number: '06',
        title: 'Cognitive Biases: Anchoring, Recency & Sunk Cost Fallacy',
        levelTag: 'Advanced',
        duration: '18 mins',
        summary: 'Deconstruct the 3 primary mental blind spots that prevent retail traders from cutting losses and flipping bias.',
        concept: 'Cognitive biases are systematic errors in human thinking that distort objective reality. In forex, three biases are particularly lethal: 1) Anchoring Bias (fixating on an outdated price or opinion and refusing to acknowledge new market facts); 2) Recency Bias (believing that because your last 3 trades were winners or losers, the next trade will be the same); and 3) Sunk Cost Fallacy (holding a losing trade because you have already lost so much capital in it).',
        bulletPoints: [
          'Anchoring Bias: "EUR/USD was at 1.1400 last week, so 1.1267 is cheap!" (Price can easily drop lower if structure breaks).',
          'Recency Bias: Feeling invincible after 3 consecutive wins and increasing lot size right before a loss.',
          'Sunk Cost Fallacy: Refusing to close a -$40 loss because "it might come back," turning it into a -$100 blowout.',
          'Neutral Mindset: Every new trade has zero connection to the trade that preceded it.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Sunk Cost Fallacy Trap',
          caption: 'Why Retail Traders Refuse to Cut Losses',
          content: `Trade Enters: Long at 1.1267 (Planned Stop Loss was 1.1247)
   │
   ▼ Price drops to 1.1247 (-20 Pips = -$2.00 planned loss)
   │
   ├──► PROFESSIONAL ACTION: Cut trade immediately at 1.1247. Loss is -$2.00. Done!
   │
   └──► SUNK COST TRAP: "I'm already down -$2.00, if I close now it's real! Let me hold!"
        │
        ▼ Price drops to 1.1207 (-60 Pips = -$6.00 loss)
        "I can't close now, I've lost too much! I will wait for breakeven!"
        │
        ▼ Price collapses to 1.1137 (-130 Pips) -> ACCOUNT LIQUIDATED!`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader held a short position through 3 bullish market structure breaks because they were "anchored" to a bearish bias.',
          setup: 'Ignored the clear H4 CHOCH reversal.',
          outcome: 'Suffered a 90-pip loss instead of cutting at the original 20-pip invalidation.',
          keyTakeaway: 'When the facts change, change your mind. Never marry a directional bias.'
        },
        actionableChecklist: [
          'Ask yourself: "If I had no open position right now, would I buy or sell at this current price?"',
          'If the answer contradicts your open trade, close the trade immediately.',
          'Treat each trade as an independent event with zero memory of past outcomes.'
        ]
      },
      {
        id: 'psy-07',
        number: '07',
        title: 'Probabilistic Thinking: Mark Douglas’s 5 Fundamental Truths',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'Internalize the core principles of "Trading in the Zone": Trading as an exercise in probability, not prediction.',
        concept: 'In his landmark work "Trading in the Zone", Mark Douglas demonstrated that consistency in trading is not achieved by analyzing the market better, but by thinking in probabilities. You do not need to know what is going to happen next in order to make money. Anything can happen. Every moment in the market is unique. Once you accept this completely, fear disappears.',
        bulletPoints: [
          'Truth 1: Anything can happen at any moment.',
          'Truth 2: You do not need to know what is going to happen next in order to make money.',
          'Truth 3: There is a random distribution between wins and losses for any given set of variables that define an edge.',
          'Truth 4: An edge is nothing more than an indication of a higher probability of one thing happening over another.',
          'Truth 5: Every moment in the market is unique.'
        ],
        illustration: {
          type: 'steplist',
          title: 'Mark Douglas’s 5 Fundamental Truths',
          caption: 'The Cornerstone of Institutional Mindset',
          content: `1. ANYTHING CAN HAPPEN: A rogue headline or institutional block order can hit at any microsecond.
2. YOU DON'T NEED TO KNOW THE FUTURE: A casino owner doesn't know who will win next; they know over 10,000 spins, the house edge wins.
3. RANDOM DISTRIBUTION: You can have a 60% edge, but your next 4 trades might all be losses.
4. AN EDGE IS ONLY HIGHER PROBABILITY: It is not a certainty or guarantee.
5. EVERY MOMENT IS UNIQUE: No two market situations have the exact same participants.`
        },
        realWorldExample: {
          pair: 'All Markets',
          context: 'Trader executed 20 trades with a 50% edge. First 4 trades were consecutive losses.',
          setup: 'Because they understood probabilistic distribution, they did not alter their strategy or lot size.',
          outcome: 'The next 6 trades yielded 5 wins (+$15.00 net gain). Concluded the 20 trades in solid profit.',
          keyTakeaway: 'Think in batches of 20 to 50 trades, never judge your edge by the outcome of a single trade.'
        },
        actionableChecklist: [
          'Print Mark Douglas’s 5 Fundamental Truths and tape them beside your computer monitor.',
          'Commit to evaluating your trading system only in batches of 25 trades.',
          'Never change your trading rules in the middle of a sample series.'
        ]
      },
      {
        id: 'psy-08',
        number: '08',
        title: 'Navigating Inevitable Losing Streaks Without Panic',
        levelTag: 'Advanced',
        duration: '18 mins',
        summary: 'How to survive the psychological test of 5 to 7 consecutive losses without self-doubt or strategy switching.',
        concept: 'Even with a pristine 60% win-rate strategy, probability math dictates that you have a 99% chance of experiencing a 5-trade losing streak and a 60% chance of experiencing a 7-trade losing streak over any 200-trade period. When amateurs hit a losing streak, they abandon their strategy and search for a new indicator. Professionals recognize losing streaks as standard statistical variance and continue executing flawlessly.',
        bulletPoints: [
          'Statistical Clustering: Wins and losses do not alternate evenly (Win, Loss, Win, Loss); they cluster in streaks.',
          'The Strategy-Hopping Trap: Abandoning a verified edge during a temporary variance drawdown resets your learning curve to zero.',
          'Halving Risk: During an active 3-trade losing streak, cut your lot size in half (0.5% risk) until you score a winner.',
          'Review Execution Quality: Did you lose because the market was random, or because you broke your checklist?'
        ],
        illustration: {
          type: 'diagram',
          title: 'Statistical Variance & Winning/Losing Clusters',
          caption: '20 Trades with a 60% Win Rate',
          content: `Actual Real-World Sequence of 20 Trades (12 Wins, 8 Losses = 60% Win Rate):
   
   [ L ] [ L ] [ L ] [ L ] [ L ] ──► 5 CONSECUTIVE LOSSES!
   Amateurs panic, change indicators, switch strategies, and blow accounts!
   
   [ W ] [ W ] [ W ] ─────────────► 3 Consecutive Wins!
   [ L ] [ W ] [ L ] [ W ] [ W ] ──► Normal variance
   [ W ] [ W ] [ W ] [ W ] ───────► 4 Consecutive Wins!
   [ L ]
   
   TOTAL OUTCOME: 12 Wins, 8 Losses. Account grew +16R!
   The amateur quit during the 5-loss cluster and missed the 16R profit!`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader suffered 4 consecutive losses on Tuesday and Wednesday.',
          setup: 'Maintained $2 risk rule, audited checklist, found execution was 100% compliant with rules.',
          outcome: 'On Thursday and Friday, caught three 1:3 winners, ending the week +$10.00 in net profit.',
          keyTakeaway: 'Do not fear losing streaks. Manage risk so losing streaks cannot harm you.'
        },
        actionableChecklist: [
          'If you lose 3 trades in a row, reduce your risk to 0.5% for the next 2 trades.',
          'Audit your journal to confirm whether the losses were market variance or rule violations.',
          'Never alter your strategy parameters during an active drawdown.'
        ]
      },
      {
        id: 'psy-09',
        number: '09',
        title: 'Emotional Journaling & Pre-Trade State Scoring',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Log your emotional state (1-10 Calmness Scale) before every trade to discover your personal psychological patterns.',
        concept: 'Most traders only journal price numbers: Entry, Stop Loss, and Exit. But trading performance is primarily governed by emotional state. By logging your "Pre-Trade Mental State" on a scale from 1 (Distracted/Agitated) to 10 (Completely Calm/Focused), you will discover an undeniable pattern: 90% of your losing trades occur when your emotional score is below 6.',
        bulletPoints: [
          'Pre-Trade Mental State Rating: Rate your calmness and focus from 1 to 10 before clicking Buy or Sell.',
          'The Emotional Threshold Rule: If your mental state is below 7, YOU ARE PROHIBITED FROM TRADING.',
          'Logging External Triggers: Record arguments, poor sleep, hunger, financial stress, or social media distractions.',
          'Self-Awareness Calibration: The master trader knows their psychological blind spots as well as their charts.'
        ],
        illustration: {
          type: 'table',
          title: 'The Emotional Pre-Trade Diagnostic Scale',
          caption: 'Log This in Your Trade Journal Before Entry',
          content: `Score │ Emotional Description            │ Operational Permission
──────┼──────────────────────────────────┼────────────────────────────────────
1 - 4 │ Angry, Tired, Rushing, Distracted│ PROHIBITED! Close terminal immediately!
5 - 6 │ Anxious, Hesitant, Needing Money │ PROHIBITED! Go for a walk outside.
7 - 8 │ Calm, Patient, Neutral           │ PERMITTED to trade standard $2 risk.
9 - 10│ Completely Focused, Detached     │ OPTIMAL EXECUTION STATE!`
        },
        realWorldExample: {
          pair: 'Personal Journal',
          context: 'Trader analyzed 50 historical trades logged with emotional state ratings.',
          setup: 'Trades taken at score 8-10 had a 68% win rate. Trades taken at score 4-6 had an 18% win rate.',
          outcome: 'Instituted a rule: Never trade with emotional score below 7. Profitability surged immediately.',
          keyTakeaway: 'You cannot trade well if you are not feeling well. Manage your state before your capital.'
        },
        actionableChecklist: [
          'Rate your calmness and focus from 1 to 10 before every trade.',
          'If your rating is 6 or below, do not open MetaTrader.',
          'Log your emotional state in the Pillar 8 Trade Logger component below.'
        ]
      },
      {
        id: 'psy-10',
        number: '10',
        title: 'Working Tool: Interactive Mindset Quiz & 1-Hour Kill Switch',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Diagnose your psychological leaks with the built-in Mindset Quiz and test the 1-Hour Anti-Tilt Kill Switch.',
        concept: 'This pillar concludes with two working software tools built into the page: 1) The Interactive Mindset Self-Assessment Quiz, which scores your vulnerability to FOMO, revenge trading, and risk discipline; and 2) The 1-Hour Anti-Tilt Kill Switch. Engaging the Kill Switch locks your platform state for 60 minutes, displaying a countdown timer and enforcing a mandatory cool-off period.',
        bulletPoints: [
          'Mindset Assessment Quiz: 10 diagnostic questions with instant scoring and tailored corrective advice.',
          '1-Hour Kill Switch: Engages an active browser lockout timer to prevent revenge trading.',
          'Cool-Down Protocol: Step away from the screen, drink water, take a walk at the desk, and breathe.',
          'Psychological Shield: The ultimate line of defense between an emotional impulse and your capital.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The Anti-Tilt Kill Switch Protocol',
          caption: 'Enforcing Mandatory Cool-Downs',
          content: `Step 1: You experience an emotional trigger (bad loss, platform slip, anger)
Step 2: Click the red 'Engage 1-Hour Kill Switch' button below
Step 3: Platform activates a 60-minute countdown timer locked in localStorage
Step 4: High-risk trading actions are locked until the timer expires
Step 5: Return after 60 minutes with a restored, calm prefrontal cortex!`
        },
        realWorldExample: {
          pair: 'Live Trading',
          context: 'Trader lost $4 on a frustrating news slippage. Felt intense urge to double lot size.',
          setup: 'Hit the 1-Hour Kill Switch button below.',
          outcome: 'Timer locked them out. By the time 60 minutes elapsed, emotional anger had faded. Account was saved.',
          keyTakeaway: 'Technology can protect you from yourself when discipline temporarily wavers.'
        },
        actionableChecklist: [
          'Take the 10-question Mindset Quiz below to identify your primary emotional leaks.',
          'Test the 1-Hour Kill Switch button to understand how the lockout timer works.',
          'Use the Kill Switch whenever you experience 2 consecutive losing trades.'
        ]
      }
    ]
  },

  // ==========================================
  // PILLAR 7: /live-pulse — Live Market Pulse Masterclass
  // ==========================================
  {
    id: '/live-pulse',
    route: '/live-pulse',
    number: '07',
    title: 'Live Market Pulse Masterclass',
    subtitle: 'Intermarket Macro Flows, DXY Correlation & Daily Bias Architecture',
    oneLineHook: 'Construct institutional daily directional bias, decode US Dollar Index flows, and prepare for high-impact news.',
    badge: 'Macro Pulse',
    category: 'Institutional',
    overview: 'Trading without a macro daily directional bias is like sailing without a compass. This masterclass teaches you how institutional desks build their daily bias every morning using the US Dollar Index (DXY), 10-Year US Treasury Yields, and economic calendars. Includes interactive working tools: The Daily Bias Builder Generator and the Weekly Outlook Planner.',
    learningOutcomes: [
      'Build a rock-solid Daily Directional Bias before the London open every morning',
      'Analyze the US Dollar Index (DXY) as the primary macro compass for all currency pairs',
      'Correlate US 10-Year Treasury Yields with USD/JPY and Gold (XAU/USD)',
      'Navigate high-impact economic news (NFP, CPI, FOMC) without gambling',
      'Generate professional daily bias reports using the built-in generator tool'
    ],
    lessons: [
      {
        id: 'lp-01',
        number: '01',
        title: 'Developing a Daily Directional Bias',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'How to determine whether today is a Buy Day, a Sell Day, or a Sit-on-Hands Day before 10:00 AM EAT.',
        concept: 'Daily Directional Bias is your overarching hypothesis regarding which side of the market holds the highest probability of institutional expansion today. You do not wake up and decide whether to buy or sell on the 5-minute chart. You determine your bias on the Daily and H4 charts by asking three core questions: 1) What is the Daily market structure? 2) Where is the nearest uncollected liquidity pool? 3) Is price currently in a Premium or Discount zone?',
        bulletPoints: [
          'The Daily Candle Narrative: Where is the Daily candle’s wick likely to form, and where will its body expand?',
          'The Draw on Liquidity (DOL): Every market is constantly reaching for the next resting liquidity pool (previous highs/lows).',
          'Single-Direction Discipline: If your Daily Bias is Bullish, YOU ONLY TAKE BUY TRADES. Completely ignore sell signals.',
          'Invalidation Check: If the market breaks the previous day’s low, your bullish bias is canceled for the day.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Daily Candle Formation Lifecycle',
          caption: 'How a Daily Bullish Candle Expands',
          content: `A Typical Bullish Daily Candle Forms in 3 Stages:
   
   1. The Open (Asian Session / 00:00 - 08:00 EAT):
      Opens at 1.1255.
      
   2. The Manipulation Wick Low (London Open / 11:00 EAT):
      Price dips DOWN to 1.1235 to sweep sell liquidity and create the daily LOW wick!
      *THIS IS WHERE WE BUY AT WHOLESALE DISCOUNT!*
      
   3. The Real Expansion (London / NY Overlap / 15:30 EAT):
      Price expands aggressively higher to 1.1310!
      
   4. The Close (NY Close / 23:00 EAT):
      Slight pullback to close at 1.1295, leaving a solid green daily body!`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Daily chart was trending up; previous day high was 1.1292 (the Draw on Liquidity).',
          setup: 'Established Bullish Daily Bias at 08:00 EAT. Refused to take any short scalps.',
          outcome: 'Bought the London open dip at 1.1245; price expanded 65 pips to target the 1.1310 daily high.',
          keyTakeaway: 'When your daily bias is correct, lower timeframe execution becomes effortless.'
        },
        actionableChecklist: [
          'Answer: "Where is the Draw on Liquidity on the Daily chart today?"',
          'Commit to only ONE trading direction (Long OR Short) for the entire day.',
          'Use the Daily Bias Builder tool below to generate your morning briefing.'
        ]
      },
      {
        id: 'lp-02',
        number: '02',
        title: 'The US Dollar Index (DXY): The Anchor of All FX',
        levelTag: 'Intermediate',
        duration: '20 mins',
        summary: 'Why tracking DXY on TradingView is mandatory: The inverse mirror of EUR/USD, GBP/USD, and Gold.',
        concept: 'The US Dollar Index (DXY) measures the value of the USD against a basket of 6 major global currencies, with the Euro carrying a dominant 57.6% weighting. Because the USD is on the quote side of EUR/USD and GBP/USD, the relationship is inversely correlated. If DXY is breaking down below a key support level, EUR/USD and GBP/USD are mathematically primed for bullish expansion.',
        bulletPoints: [
          'DXY Basket Weightings: Euro (57.6%), Japanese Yen (13.6%), British Pound (11.9%), Canadian Dollar (9.1%).',
          'Inverse Mirror: DXY rallying = EUR/USD falling; DXY falling = EUR/USD rallying.',
          'DXY Divergence (SMT): When DXY makes a new High but EUR/USD fails to make a new Low, an institutional reversal is imminent.',
          'TradingView Ticker: Keep "DXY" pinned at the very top of your watchlist.'
        ],
        illustration: {
          type: 'chart',
          title: 'DXY vs EUR/USD Inverse Mirror Architecture',
          caption: 'How the US Dollar Index Guides Forex Trades',
          content: `US DOLLAR INDEX (DXY):
   105.50 ──► Reaches Major Resistance -> Rejects and Crashes Down!
              \
               \  DXY DUMPING AGGRESSIVELY!
                \
   104.80 ───────▼
  ═══════════════════════════════════════════════════════════════════
EUR/USD CURRENCY PAIR (INVERSE REACTION):
   1.1310 ───────▲
                /  EUR/USD ROCKETS HIGHER! (+65 Pips)
               /
   1.1245 ──► Reaches Major Support -> Bounces and Expands Upward!`
        },
        realWorldExample: {
          pair: 'EUR/USD & DXY',
          context: 'EUR/USD was hovering near 1.1250 support. Trader checked DXY chart.',
          setup: 'DXY was testing 105.80 major H4 resistance with bearish RSI divergence.',
          outcome: 'DXY dumped 40 points; EUR/USD simultaneously exploded +55 pips higher.',
          keyTakeaway: 'Always consult DXY before entering any USD-paired currency trade.'
        },
        actionableChecklist: [
          'Add "DXY" to your TradingView favorites watchlist.',
          'Check DXY market structure before finalizing your EUR/USD or GBP/USD daily bias.',
          'If DXY is consolidating in a tight chop range, expect major currency pairs to chop similarly.'
        ]
      },
      {
        id: 'lp-03',
        number: '03',
        title: 'US 10-Year Treasury Yields (US10Y) & USD/JPY & Gold',
        levelTag: 'Advanced',
        duration: '18 mins',
        summary: 'How bond market yields drive interest rate differentials, powering moves in USD/JPY and Gold (XAU/USD).',
        concept: 'Government bond yields represent the return investors demand to lend money to the US government. When US 10-Year Treasury Yields (ticker: US10Y) rise, institutional capital flows aggressively into the US Dollar to capture higher yield returns. This causes USD/JPY to rally strongly (due to Japan’s low interest rates) and causes Gold (XAU/USD) to drop (because Gold yields zero interest).',
        bulletPoints: [
          'US10Y and USD/JPY: Positive correlation (+80%). Rising yields = Rising USD/JPY.',
          'US10Y and Gold (XAU/USD): Strong negative correlation (-75%). Rising yields = Falling Gold.',
          'Yield Spreads: The difference in yield between US Treasuries and foreign bonds drives macro currency flows.',
          'TradingView Ticker: Watch "US10Y" on the H4 chart to anticipate multi-day Gold swings.'
        ],
        illustration: {
          type: 'table',
          title: 'US 10-Year Treasury Yield Intermarket Matrix',
          caption: 'Predicting USD/JPY & Gold Direction via Yields',
          content: `Yield Movement │ USD/JPY Reaction │ Gold (XAU/USD) Reaction │ Institutional Driver
───────────────┼──────────────────┼────────────────────────┼───────────────────────────
US10Y Surging  │ Aggressive RALLY │ Aggressive DROP        │ Capital seeks high USD yield
US10Y Dumping  │ Aggressive DROP  │ Aggressive RALLY       │ Capital flees USD into Gold
US10Y Flat     │ Range / Chop     │ Range / Chop           │ Market waiting for Fed policy`
        },
        realWorldExample: {
          pair: 'USD/JPY & US10Y',
          context: 'US 10-Year Yield broke above 4.50% resistance on strong US labor data.',
          setup: 'Trader bought USD/JPY at 158.250 with SL at 157.850.',
          outcome: 'Yields climbed to 4.58%; USD/JPY surged to 159.850 (+160 pips).',
          keyTakeaway: 'Bond yields are the smart money compass of global currency markets.'
        },
        actionableChecklist: [
          'Add "US10Y" to your TradingView chart layout when trading USD/JPY or Gold.',
          'Check if 10-Year yields are breaking key technical levels before shorting USD/JPY.',
          'Never buy Gold when US10Y is in an aggressive vertical breakout.'
        ]
      },
      {
        id: 'lp-04',
        number: '04',
        title: 'High-Impact Economic News: CPI, NFP & Interest Rates',
        levelTag: 'Intermediate',
        duration: '20 mins',
        summary: 'Deconstruct the ForexFactory economic calendar: Trading the aftermath of Red Folder news events without gambling.',
        concept: 'High-impact economic reports (labeled Red Folders on ForexFactory) inject massive volatility into the market. The big three releases are: 1) Consumer Price Index (CPI / Inflation); 2) Non-Farm Payrolls (NFP / US Employment); and 3) FOMC Federal Reserve Interest Rate Decisions. Amateur traders gamble on the release number; professional traders wait 10 to 15 minutes for the initial volatility spike to sweep liquidity, and then trade the confirmed technical aftermath.',
        bulletPoints: [
          'The 3 Red Folder Kings: US CPI (Inflation), NFP (1st Friday of month), FOMC (Fed rates).',
          'The Slippage Hazard: During the exact second of a news release, broker spreads widen from 1 pip to 25+ pips.',
          'The Aftermath Protocol: Do NOT trade at 15:30:00 EAT. Wait until 15:45 EAT for liquidity to stabilize.',
          'Deviation Rule: If actual data deviates significantly from consensus forecast, a sustained trend ensues.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The News Aftermath Trading Protocol',
          caption: 'How Professionals Trade High-Impact News Safely',
          content: `15:25 EAT: Check ForexFactory.com -> US CPI releasing at 15:30 EAT (Red Folder)
15:28 EAT: CANCEL ALL PENDING ORDERS! Do not gamble on the release!
15:30 EAT: CPI RELEASED!
   └── Giant 60-pip spike in both directions. Spreads widen to 18 pips.
   └── Amateurs who guessed get stopped out or slippage-liquidated!
15:42 EAT (12 Mins Later): Spreads return to normal 1.2 pips.
   └── Price has swept the Daily High and closed with a massive H1 Bearish Pinbar.
   └── ENTER SHORT WITH MINIMAL SPREAD & CONFIRMED DIRECTION!
   └── Ride the post-news trend for +70 pips with ZERO GAMBLING RISK!`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'US CPI released higher than expected (4.1% vs 3.8% forecast).',
          setup: 'Initial spike wicked up 20 pips, then collapsed 110 pips over the next 3 hours.',
          outcome: 'Trader who waited 15 minutes caught 65 pips on the clean downward continuation.',
          keyTakeaway: 'Let the gamblers provide the initial liquidity spike. Trade the institutional trend that follows.'
        },
        actionableChecklist: [
          'Visit ForexFactory.com every Monday morning and record all Red Folder news events.',
          'Never open a new position within 10 minutes before a high-impact US release.',
          'Wait for the M15 candle following the news to close before executing.'
        ]
      },
      {
        id: 'lp-05',
        number: '05',
        title: 'Building a Professional Weekly Market Preparation Routine',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'The Sunday evening blueprint: Mapping macro key levels, news catalysts, and watchlist pairs for the week ahead.',
        concept: 'The week is won or lost before Monday morning. Professional traders dedicate 60 to 90 minutes every Sunday evening to conduct a thorough Weekly Market Preparation. They review the economic calendar, mark weekly and daily key levels on their core 3 pairs, identify where liquidity pools are resting, and write out their "If/Then" execution scenarios.',
        bulletPoints: [
          'The Sunday Ritual: 60 minutes of uninterrupted analysis before markets open in Sydney.',
          'Weekly Highs & Lows: Mark last week’s high and low on EUR/USD, GBP/USD, and Gold.',
          'Economic Catalyst Mapping: Note which days hold Red Folder news events to plan your high-risk days.',
          'If/Then Scenarios: "IF price sweeps 1.3545 and rejects, THEN I look for shorts. IF price closes above, I wait."'
        ],
        illustration: {
          type: 'steplist',
          title: 'The 5-Step Sunday Preparation Workflow',
          caption: 'Institutional Weekly Setup Checklist',
          content: `Step 1 (ForexFactory): Identify all Red Folder events for the upcoming week.
Step 2 (DXY Weekly Chart): Determine whether the US Dollar Index is bullish or bearish.
Step 3 (Mark Key Levels): Draw Horizontal Rays on Last Week's High and Last Week's Low.
Step 4 (Pair Selection): Choose the 2 cleanest pairs to focus on (e.g. EUR/USD and GBP/USD).
Step 5 (Write Scenarios): Draft written If/Then trade plans in your Weekly Outlook template.`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Sunday prep identified Last Week High at 1.3530 as key liquidity target, with UK CPI on Wednesday.',
          setup: 'Planned: Wait for Wednesday CPI to sweep 1.3530, then look for London reversal.',
          outcome: 'Plan played out to the pip on Wednesday. Trader made +85 pips with zero stress or guesswork.',
          keyTakeaway: 'Failing to prepare is preparing to fail. A written weekly plan eliminates emotional improvisation.'
        },
        actionableChecklist: [
          'Set a calendar recurring event every Sunday at 18:00 EAT for Weekly Prep.',
          'Mark Last Week High (LWH) and Last Week Low (LWL) on your charts.',
          'Use the Weekly Outlook Planner component embedded below to log your plans.'
        ]
      },
      {
        id: 'lp-06',
        number: '06',
        title: 'Daily Bias Builder Generator & Template',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Operational guide for the built-in Daily Bias Builder tool: synthesizing HTF structure and generating actionable trade cards.',
        concept: 'To ensure you never trade without a written plan, this pillar features a built-in Daily Bias Builder Generator. By selecting your primary pair, HTF trend direction, DXY status, news folder presence, and target liquidity pool, the component automatically generates a structured, printable Daily Briefing Card with invalidation levels.',
        bulletPoints: [
          'Interactive Input Fields: Select Pair, Timeframe, Trend, DXY State, and Key News.',
          'Automated Bias Verdict: Outputs BULLISH EXPANSION, BEARISH RETRACEMENT, or RANGE WAIT.',
          'Invalidation Parameters: Automatically highlights where your bias is proven wrong.',
          'Export & Save: Copy or download the generated briefing directly into your morning notes.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Daily Bias Builder Output Card',
          caption: 'Generated Morning Briefing Component',
          content: `=====================================================
PIVOTFX LAB — DAILY DIRECTIONAL BRIEFING
Date: Monday Session  │  Time: 08:30 EAT
Pair: EUR/USD         │  Operational Bias: BULLISH EXPANSION
=====================================================
• DXY Alignment: Bearish (Testing 105.80 H4 Resistance)
• Macro Target (DOL): Yesterday's High at 1.1292
• Planned Execution: Wait for London Open (11:00 EAT) dip into 20 EMA
• Invalidation Floor: 1.1245 (If broken, bias turns neutral)
• Maximum Risk: $2.00 (The Survival Rule)
=====================================================`
        },
        realWorldExample: {
          pair: 'EUR/USD',
          context: 'Trader generated the daily briefing card above at 08:30 EAT.',
          setup: 'Kept the card open beside TradingView throughout the morning.',
          outcome: 'Followed the exact plan; bought the London dip at 1.1255 and exited at the 1.1295 target.',
          keyTakeaway: 'A written pre-trade briefing acts as an institutional contract between you and your discipline.'
        },
        actionableChecklist: [
          'Scroll down to the Daily Bias Builder tool below.',
          'Generate your daily briefing card before 10:00 AM EAT every morning.',
          'Review your invalidation level before placing any orders.'
        ]
      },
      {
        id: 'lp-07',
        number: '07',
        title: 'Session Characteristics: Asian Range vs London Open vs NY Overlap',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'Deep-dive behavioral anatomy of each 4-hour trading session and how volatility shifts throughout the day.',
        concept: 'Each trading session has its own unique institutional personality. The Asian Session (Tokyo) is characterized by mean-reverting algorithms and low volatility, creating liquidity boundaries. The London Session is aggressive, manipulative, and explosive, accounting for the highest frequency of trend reversals. The New York Overlap provides the heavy volume continuation that carries prices to their daily targets.',
        bulletPoints: [
          'Asian Session (03:00 - 10:00 EAT): Range accumulation; average range only 20-30 pips.',
          'London Open (11:00 - 14:00 EAT): Aggressive expansion; sweeps Asian highs/lows; sets daily high or low in 70% of days.',
          'New York Overlap (15:30 - 19:30 EAT): Massive interbank volume; ideal for taking quick profits on London continuation.',
          'New York Close (21:00 - 23:00 EAT): Momentum dies; profit-taking causes minor retracements.'
        ],
        illustration: {
          type: 'table',
          title: 'Trading Session Playbook Matrix',
          caption: 'Strategy Selection by Operational Session',
          content: `Session       │ Nairobi Time (EAT)│ Best Strategy Model      │ Pairs to Trade
──────────────┼───────────────────┼──────────────────────────┼─────────────────────
Asian         │ 03:00 - 10:00 EAT │ Range Boundary Mapping   │ USD/JPY, AUD/USD
London Open   │ 11:00 - 14:00 EAT │ Judas Sweeps, EMA Bounce │ GBP/USD, EUR/USD
London/NY     │ 15:30 - 19:30 EAT │ Trend Continuation, News │ All Majors + Gold
Asian Rollover│ 23:00 - 01:00 EAT │ DO NOT TRADE (Spread tax)│ None`
        },
        realWorldExample: {
          pair: 'GBP/USD',
          context: 'Trader wanted to trade a breakout at 22:00 EAT (New York late afternoon).',
          setup: 'Entered trade; volume evaporated, spread widened by 2 pips, price remained frozen.',
          outcome: 'Paid overnight swap fee and took a frustrating scratch loss. Learned to trade only peak hours.',
          keyTakeaway: 'Trade when the big money is at their desks. Rest when the market goes to sleep.'
        },
        actionableChecklist: [
          'Align your trading execution strictly with the London (11:00) and NY (15:30) openings.',
          'Never execute new day trades after 19:30 EAT.',
          'Observe how the 11:00 AM London open creates the high or low of the day.'
        ]
      },
      {
        id: 'lp-08',
        number: '08',
        title: 'Intermarket Confluence: S&P 500, Crude Oil & Sentiment',
        levelTag: 'Advanced',
        duration: '18 mins',
        summary: 'Risk-On vs Risk-Off market regimes: How equity markets (S&P 500) and commodities drive foreign exchange flows.',
        concept: 'Currencies are deeply influenced by broader global risk sentiment. In a "Risk-On" environment (equities and commodities rallying), investors sell safe-haven currencies (USD, JPY, CHF) and buy higher-yielding growth currencies (AUD, NZD, GBP). In a "Risk-Off" environment (equities plunging or geopolitical conflict), capital rushes into the safe-haven US Dollar and Swiss Franc.',
        bulletPoints: [
          'Risk-On Currencies: Australian Dollar (AUD), New Zealand Dollar (NZD), British Pound (GBP).',
          'Safe-Haven Currencies: US Dollar (USD), Swiss Franc (CHF), Japanese Yen (JPY).',
          'S&P 500 (US500) Barometer: S&P rallying = Risk-On (Bullish for EUR, GBP, AUD against USD).',
          'Crude Oil & Canadian Dollar: Strong positive correlation (+80%) between WTI Crude Oil and CAD.'
        ],
        illustration: {
          type: 'table',
          title: 'Risk-On vs Risk-Off Market Regimes',
          caption: 'Global Sentiment Directional Blueprint',
          content: `Market Regime │ S&P 500 (Equities) │ Safe-Havens (USD/CHF) │ High-Beta FX (AUD/GBP)
──────────────┼────────────────────┼───────────────────────┼────────────────────────
RISK-ON       │ Surging Higher     │ Dumping / Weak        │ Surging Higher
RISK-OFF      │ Plunging Lower     │ RUSH TO SAFETY (BUY)  │ Dumping / Weak
NEUTRAL       │ Sideways / Choppy  │ Mixed                 │ Mixed`
        },
        realWorldExample: {
          pair: 'AUD/USD & S&P 500',
          context: 'S&P 500 futures opened +1.5% higher on strong tech earnings during pre-market.',
          setup: 'Trader bought AUD/USD at 0.70150 anticipating strong Risk-On sentiment.',
          outcome: 'AUD/USD rallied 55 pips in tandem with global equities to 0.70700.',
          keyTakeaway: 'Understanding global sentiment confirms whether your currency pair has macro wind at its back.'
        },
        actionableChecklist: [
          'Check S&P 500 futures (ES1!) every morning before London open.',
          'Identify whether the day is starting in a Risk-On or Risk-Off environment.',
          'Never buy commodity currencies (AUD, NZD, CAD) during an aggressive global stock market crash.'
        ]
      },
      {
        id: 'lp-09',
        number: '09',
        title: 'The End-of-Day Market Debrief Protocol',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'How professional traders conduct a 15-minute daily debrief to grade execution and extract market lessons.',
        concept: 'Your trading day does not end when your last position closes. Elite performance in any domain requires deliberate reflection. An End-of-Day Market Debrief takes only 15 minutes: 1) Did the market expand toward my predicted Draw on Liquidity? 2) Did I follow my risk management rules? 3) What could I have done better? 4) Grade your execution discipline from A to F.',
        bulletPoints: [
          'Execution Grade vs PnL: Grade yourself on RULE ADHERENCE, never on whether you won or lost money.',
          'An "A" Loss: You followed every rule, took your $2 stop loss calmly. An "A" execution grade!',
          'An "F" Win: You gambled 5x lot size, broke your rules, and got lucky. An "F" execution grade!',
          'Continuous Calibration: Small daily improvements compound into world-class trading competence.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The 15-Minute Daily Debrief Checklist',
          caption: 'End-of-Day Review Protocol',
          content: `18:30 EAT: Open your Trade Journal
[ ] 1. Screenshot the final Daily candle of your primary pair
[ ] 2. Compare the real market outcome with your morning Daily Bias card
[ ] 3. Log your trades in the Pillar 8 Trade Logger with final PnL and notes
[ ] 4. Assign your daily Execution Grade:
       • Grade A: 100% rule compliance (Took verified setups, respected $2 rule)
       • Grade B: Minor hesitation or late entry, but risk was respected
       • Grade C: Broke a minor rule (overtraded or traded during chop)
       • Grade F: Revenge traded, moved stop loss, or over-leveraged!
[ ] 5. Close all charts and disengage from markets for the evening.`
        },
        realWorldExample: {
          pair: 'Journal Review',
          context: 'Trader took 1 trade, lost $2.00, but followed every single rule flawlessly.',
          setup: 'Assigned himself an "A" Grade for the day.',
          outcome: 'Felt proud and confident instead of depressed. Maintained positive psychological momentum.',
          keyTakeaway: 'Focus on the quality of your process, and the profits will inevitably take care of themselves.'
        },
        actionableChecklist: [
          'Perform your 15-minute debrief before 19:00 EAT every trading day.',
          'Record an Execution Grade (A, B, C, F) for every single trading session.',
          'Aim for 20 consecutive "Grade A" trading days.'
        ]
      },
      {
        id: 'lp-10',
        number: '10',
        title: 'Working Tool: Weekly Outlook Planner & Session Clock',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Explore the live session clock, London/NY volume indicators, and interactive weekly market outlook planner below.',
        concept: 'This pillar concludes with an interactive suite of real-time market pulse tools: 1) The Real-Time Nairobi Session Clock (EAT) displaying live volume indicators; 2) The High-Impact News Calendar integration; and 3) The Weekly Outlook Planner form, allowing you to document your macro thesis, target pairs, and invalidation boundaries directly in the app.',
        bulletPoints: [
          'Live EAT Clock: Automatically highlights peak London and NY liquidity windows.',
          'Session Volume Status: Real-time badges indicating High Volume, Asian Range, or Rollover warnings.',
          'Weekly Planner Form: Interactive template for mapping weekly key levels and targets.',
          'Persistent Notes: Saves your weekly outlook to your browser’s localStorage.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Live Market Pulse Tool Suite',
          caption: 'Components Embedded Directly in this Page',
          content: `[ LIVE EAT MARKET CLOCK ]
Current Time: 12:45:10 EAT  │  Session: LONDON PEAK (HIGH VOLUME)
Volume Indicator: [ ████████████████████ ] 88% Institutional Activity
───────────────────────────────────────────────────────────────────────
[ DAILY BIAS GENERATOR ]
Pair: GBP/USD  │  Bias: BULLISH  │  Target: 1.3565  │  Invalidation: 1.3472
───────────────────────────────────────────────────────────────────────
[ WEEKLY OUTLOOK FORM ]
Save your weekly notes directly into the application below!`
        },
        realWorldExample: {
          pair: 'Live Tool Usage',
          context: 'Trader utilized the Live Session Clock below before entering an afternoon position.',
          setup: 'Saw that session had shifted to "Rollover Warning" at 23:15 EAT with low liquidity.',
          outcome: 'Aborted the trade; avoided a 7-pip spread spike. Preserved capital.',
          keyTakeaway: 'Use live market timing tools to trade only when institutional liquidity is actively supporting your edge.'
        },
        actionableChecklist: [
          'Check the Live Session Clock below before opening any trade.',
          'Fill out your Weekly Outlook notes using the interactive planner form.',
          'Ensure you never open trades when the session indicator reads "Rollover Warning".'
        ]
      }
    ]
  },

  // ==========================================
  // PILLAR 8: /growth-lab — Growth Lab & Funded Path Masterclass
  // ==========================================
  {
    id: '/growth-lab',
    route: '/growth-lab',
    number: '08',
    title: 'Growth Lab & Funded Path Masterclass',
    subtitle: 'Auditing, Mistake Banks, Prop Firm Scaling & Working Trade Logger',
    oneLineHook: 'Log trades in real-time, conduct weekly performance audits, and scale from a $50 account to $200K prop funding.',
    badge: 'Funded Path',
    category: 'Institutional',
    overview: 'The final masterclass where theory transforms into professional career scaling. Learn how institutional prop firms audit performance, build a structured Mistake Bank to eliminate recurring errors, and follow the exact 90-day roadmap from small capital to six-figure funding. Includes a fully functional React Trade Logger table with localStorage persistence.',
    learningOutcomes: [
      'Maintain an institutional trade ledger with win rates, RRR, and error tags',
      'Conduct weekly statistical performance audits (Profit Factor, Expectancy, Sharpe)',
      'Construct a "Mistake Bank" to categorize and eliminate repetitive behavioral leaks',
      'Navigate the 2-phase evaluation process for FTMO, FundedNext, and top prop firms',
      'Use the built-in Trade Logger table to add, filter, and review live trades'
    ],
    lessons: [
      {
        id: 'gl-01',
        number: '01',
        title: 'The Professional Trader’s Ledger: Logging Every Metric',
        levelTag: 'Beginner',
        duration: '18 mins',
        summary: 'Why an unjournaled trading career is an unexamined failure: The mandatory metrics of professional trade tracking.',
        concept: 'If you do not track your trading data, you are not running a business—you are merely gambling. Every professional trading desk maintains an exhaustive ledger. For every single trade, you must record: Date & Time (EAT), Currency Pair, Direction (Buy/Sell), Lot Size, Entry Price, Stop Loss, Exit Price, Net PnL ($), Setup Strategy Name, and Mistake Tags. Over 100 trades, this data reveals your exact strengths and eliminates unprofitable habits.',
        bulletPoints: [
          'Data Over Emotion: Your trade ledger reveals the cold, unvarnished mathematical truth of your trading edge.',
          'Core Metrics: Win Rate %, Average Win ($), Average Loss ($), Profit Factor, Max Drawdown.',
          'Strategy Tagging: Compare which of your setups (e.g. Tower Reversal vs EMA Bounce) is actually generating profit.',
          'Built-in Trade Logger: Use the working trade logging tool embedded directly at the bottom of this page.'
        ],
        illustration: {
          type: 'table',
          title: 'The Professional Trade Ledger Structure',
          caption: 'Essential Data Points Tracked by Institutional Traders',
          content: `ID   │ Timestamp │ Pair    │ Type │ Lots │ Entry   │ SL      │ PnL ($) │ Setup Strategy │ Mistake Tag
─────┼───────────┼─────────┼──────┼──────┼─────────┼─────────┼─────────┼────────────────┼────────────
#101 │ Oct 12 11h│ EUR/USD │ BUY  │ 0.01 │ 1.12520 │ 1.12320 │ +$5.20  │ 20/50 EMA Bounc│ Clean Exec
#102 │ Oct 13 15h│ GBP/USD │ SELL │ 0.01 │ 1.35100 │ 1.35300 │ +$6.60  │ Tower Top Rev  │ Clean Exec
#103 │ Oct 14 12h│ USD/JPY │ BUY  │ 0.02 │ 158.250 │ 158.050 │ -$4.00  │ News Chase     │ FOMO Trap!
#104 │ Oct 15 16h│ EUR/USD │ BUY  │ 0.01 │ 1.12670 │ 1.12490 │ +$6.00  │ FVG Mitigation │ Clean Exec`
        },
        realWorldExample: {
          pair: 'Ledger Audit',
          context: 'Trader reviewed 40 logged trades in their journal.',
          setup: 'Discovered that 20/50 EMA bounce trades had a 72% win rate, while breakout trades had a 25% win rate.',
          outcome: 'Immediately stopped trading breakouts; focused 100% on EMA bounces. Profitability soared.',
          keyTakeaway: 'Your journal is your personal trading coach. It tells you exactly what to stop doing.'
        },
        actionableChecklist: [
          'Log every single trade you take within 10 minutes of closing it.',
          'Never delete a losing trade from your journal; losing trades contain the most valuable lessons.',
          'Use the interactive Trade Logger component at the bottom of this page.'
        ]
      },
      {
        id: 'gl-02',
        number: '02',
        title: 'The Weekly Performance Audit: Calculating Profit Factor',
        levelTag: 'Intermediate',
        duration: '20 mins',
        summary: 'How to conduct a statistical Sunday audit: Computing Profit Factor, Sharpe Ratio, and Expectancy.',
        concept: 'At the end of every trading week, professional traders calculate their core statistical ratios. The most critical metric is Profit Factor: Gross Profits divided by Gross Losses. A Profit Factor of 1.0 means you broke even. Between 1.2 and 1.5 is decent. Between 1.75 and 2.5 is exceptional institutional performance. If your Profit Factor is below 1.2, you must reduce risk and refine your entries before adding more capital.',
        bulletPoints: [
          'Profit Factor Formula: Total Gross Winning Dollars divided by Total Gross Losing Dollars.',
          'Win Rate vs Profit Factor: A 40% win rate with a 2.5 Profit Factor beats an 80% win rate with a 1.1 Profit Factor.',
          'Average Risk-to-Reward: Total Profits / Total Losses across all closed trades.',
          'Weekly Summary Report: Document total pips, net dollar return, and rule compliance score.'
        ],
        illustration: {
          type: 'formula',
          title: 'Profit Factor & Mathematical Edge Formulas',
          caption: 'How to Grade Your Weekly Performance',
          content: `1. Profit Factor Formula:
   Profit Factor = Total Gross Profits ($) / Total Gross Losses ($)
   Example: 
   • Gross Winning Trades: +$24.50
   • Gross Losing Trades: -$10.00
   • PROFIT FACTOR = $24.50 / $10.00 = 2.45 (INSTITUTIONAL GRADE!)

2. Win/Loss Ratio:
   Win Rate % = (Winning Trades / Total Trades) * 100
   
3. Net Edge Expectancy:
   Expectancy = (Win% * Average Win) - (Loss% * Average Loss)`
        },
        realWorldExample: {
          pair: 'Weekly Audit',
          context: 'Trader had 4 wins (+$24 total) and 5 losses (-$10 total).',
          setup: 'Calculated Profit Factor: $24 / $10 = 2.40.',
          outcome: 'Understood that despite having more losses than wins, their mathematical edge generated strong net profit.',
          keyTakeaway: 'Profit Factor is the definitive proof of trading edge. Master the math of asymmetry.'
        },
        actionableChecklist: [
          'Calculate your Profit Factor every Sunday evening.',
          'Aim for a consistent Profit Factor above 1.75 over any 20-trade sample.',
          'If Profit Factor drops below 1.2, switch back to demo or 0.01 micro lots immediately.'
        ]
      },
      {
        id: 'gl-03',
        number: '03',
        title: 'The "Mistake Bank": Categorizing & Eliminating Leaks',
        levelTag: 'Advanced',
        duration: '18 mins',
        summary: 'Build an archive of your trading errors: Execution mistakes, sizing mistakes, and impatience leaks.',
        concept: 'In aviation and surgery, disasters are studied obsessively so they are never repeated. Trading requires the same rigor. The "Mistake Bank" is a dedicated section of your trading journal where every loss is categorized into: 1) System Loss (You followed all rules; market was simply random—acceptable loss); 2) Execution Mistake (Late entry, incorrect lot size); or 3) Psychological Mistake (FOMO, revenge, moving stop loss).',
        bulletPoints: [
          'The 3 Loss Categories: Good Losses (rule-compliant), Execution Slips, and Psychological Violations.',
          'Cost of Mistakes: Calculate the exact dollar amount lost purely to emotional mistakes each month.',
          'The Recurring Culprit: Most traders discover that 80% of their total losses stem from just ONE recurring mistake.',
          'Elimination Focus: Pick your #1 worst mistake and commit 100% of your energy to eliminating it this week.'
        ],
        illustration: {
          type: 'table',
          title: 'The Mistake Bank Taxonomy',
          caption: 'Categorizing Errors to Eliminate Account Drain',
          content: `Error Code │ Error Name              │ Description                          │ Financial Cost
───────────┼─────────────────────────┼──────────────────────────────────────┼───────────────
ERR-01     │ FOMO Chase              │ Entering after a 30-pip candle moved │ -$14.00
ERR-02     │ Oversized Lot           │ Using 0.05 instead of 0.01 lot       │ -$25.00
ERR-03     │ Moving Stop Loss        │ Dragging SL further away during loss │ -$35.00 (FATAL)
ERR-04     │ Revenge Re-entry        │ Entering within 5 mins of a loss     │ -$18.00
ERR-05     │ Chop Zone Trading       │ Trading during overlapping EMAs      │ -$12.00
───────────┴─────────────────────────┴──────────────────────────────────────┴───────────────
TOTAL MONTHLY COST OF PSYCHOLOGICAL MISTAKES: -$104.00 (MORE THAN 1 ACCOUNT BLOWN!)`
        },
        realWorldExample: {
          pair: 'Mistake Bank Review',
          context: 'Trader realized that over 3 months, "Moving Stop Loss" cost them $120.00 in unnecessary losses.',
          setup: 'Set an ironclad rule: "I will never touch a stop loss once entered."',
          outcome: 'Over the next 3 months, account went from breakeven to consistently profitable.',
          keyTakeaway: 'You do not need a better strategy to make money. You just need to stop making your #1 mistake.'
        },
        actionableChecklist: [
          'Assign an Error Code to every losing trade in your journal.',
          'Calculate how much money your emotional mistakes cost you at the end of each month.',
          'Focus exclusively on eliminating your single most expensive recurring mistake.'
        ]
      },
      {
        id: 'gl-04',
        number: '04',
        title: 'The Prop Firm Landscape: FTMO, FundedNext & Evaluation Models',
        levelTag: 'Intermediate',
        duration: '22 mins',
        summary: 'How proprietary trading firms work: Profit splits, evaluation rules, simulated accounts, and real payout mechanics.',
        concept: 'Proprietary trading firms (prop firms) provide talented traders with substantial capital ($10,000 to $200,000+) in exchange for an 80% to 90% profit split. Instead of risking your own life savings, you pay a small evaluation fee ($100 to $500). If you demonstrate risk discipline and pass their 2-phase evaluation, you receive a funded trading account and receive monthly payouts.',
        bulletPoints: [
          'The Economic Model: Prop firms look for consistent, disciplined risk managers, not high-leverage gamblers.',
          'Profit Splits: You keep 80% to 90% of all generated trading profits; the firm keeps 10% to 20%.',
          'Refundable Evaluation Fee: Top prop firms refund your initial evaluation fee with your first profit payout.',
          'Reputable Firms: Focus on established firms with multi-year payout track records (FTMO, FundedNext).'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Prop Firm Funding Model',
          caption: 'How Retail Traders Access Six-Figure Capital',
          content: `Trader Pays Evaluation Fee ($155 for $25,000 Account)
    │
    ▼ Phase 1 Evaluation: 8% Profit Target ($2,000) with 5% Max Daily Loss
    │ (Passes with disciplined 0.5% risk over 18 trading days)
    │
    ▼ Phase 2 Verification: 5% Profit Target ($1,250) with 5% Max Daily Loss
    │ (Passes with disciplined 0.5% risk over 12 trading days)
    │
    ▼ [ FUNDED TRADER STATUS GRANTED! ]
    Trader receives $25,000 Simulated Master Account + Fee Refund!
    │
    ▼ Trader generates modest 4% profit in Month 1 (+$1,000 USD)
    └── 80% PROFIT SPLIT = $800.00 USD (approx 104,000 KES) PAID TO M-PESA/BANK!`
        },
        realWorldExample: {
          pair: 'Prop Funding',
          context: 'Trader in Global Desk had only $150 in personal savings. Bought an FTMO $10,000 challenge.',
          setup: 'Traded strictly 0.05 lots with $25 risk per trade over 2 months.',
          outcome: 'Passed Phase 1 and Phase 2. First monthly payout was $640 USD (approx 83,000 KES).',
          keyTakeaway: 'Prop firms are the greatest meritocracy in modern finance. Your skill dictates your income.'
        },
        actionableChecklist: [
          'Never buy a prop firm challenge until you have proven 60 days of profitable demo/live journaling.',
          'Read the exact rules regarding news trading, weekend holding, and maximum daily drawdown.',
          'Treat the evaluation account with the same respect as a live $100,000 account.'
        ]
      },
      {
        id: 'gl-05',
        number: '05',
        title: 'Prop Firm Challenge Phase 1: 8% Target & 5% Daily Loss Rule',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'The exact mathematical playbook to pass Phase 1 without breaching the 5% daily drawdown limit.',
        concept: 'Phase 1 of most prop firm challenges requires an 8% to 10% profit target while respecting a hard 5% maximum daily loss and a 10% maximum total loss. Most traders fail Phase 1 because they feel rushed and risk 2% per trade, blowing out after 2 or 3 bad trades. With no time limits on modern prop firms, the winning formula is to risk only 0.5% per trade, requiring 16 net R units to pass.',
        bulletPoints: [
          'No Time Limit Advantage: Modern challenges do not expire in 30 days. Take 60 or 90 days if necessary.',
          'The 0.5% Risk Formula: By risking 0.5% ($50 on a $10K account), you have 10 consecutive losses before hitting daily limit.',
          'The 16-R Target: Reaching an 8% profit target with 0.5% risk requires exactly 16 units of R profit.',
          'Asymmetric Pacing: With 1:2.5 RRR setups, you only need 6 to 7 clean winning trades to pass Phase 1!'
        ],
        illustration: {
          type: 'steplist',
          title: 'The 16-R Phase 1 Passing Roadmap',
          caption: 'Mathematics of Passing an 8% Target with 0.5% Risk',
          content: `Account: $10,000 USD  │  Risk Per Trade: 0.50% ($50.00)  │  Target: 8.0% ($800.00)
Every 1:2.5 RRR Winner = +$125.00 (+1.25% Account Gain)

Trade Series Simulation:
   • 4 Losses: -$50 x 4 = -$200.00 (-2.0%)
   • 8 Wins (1:2.5): +$125 x 8 = +$1,000.00 (+10.0%)
   
   NET PROFIT: +$800.00 USD (+8.0% TARGET ACHIEVED!)
   TOTAL TRADES TAKEN: 12 Trades across 20 trading days!
   
*You only needed an 8-win, 4-loss record (66% win rate) to pass cleanly!*`
        },
        realWorldExample: {
          pair: '$10K Challenge',
          context: 'Trader took 25 days to complete Phase 1, never taking more than 1 trade per day.',
          setup: 'Max drawdown experienced during the entire month was only 1.5% ($150).',
          outcome: 'Passed Phase 1 with zero stress or near-miss drawdown warnings.',
          keyTakeaway: 'Patience is your greatest trading weapon. Slow and steady wins the funded challenge.'
        },
        actionableChecklist: [
          'Set your risk to exactly 0.5% of account balance per trade during Phase 1.',
          'Calculate your target in R-units (8% target at 0.5% risk = 16 R units).',
          'If you hit 4% profit, never allow your account to retrace back into negative equity.'
        ]
      },
      {
        id: 'gl-06',
        number: '06',
        title: 'Prop Firm Challenge Phase 2: 5% Target & Verification Consistency',
        levelTag: 'Advanced',
        duration: '20 mins',
        summary: 'How to lock in your funded account: Navigating the 5% verification target with reduced risk.',
        concept: 'Phase 2 (Verification) is mathematically easier than Phase 1: the target drops from 8% down to 5%, while the drawdown buffer remains identical (5% daily, 10% overall). However, many traders fail Phase 2 because of psychological euphoria—they feel confident after passing Phase 1, become sloppy, increase their risk, and blow out. Phase 2 requires reducing your risk to 0.35% - 0.5% and executing with surgical precision.',
        bulletPoints: [
          'Reduced Profit Target: Only 5% ($500 on $10K account, $5,000 on $100K account).',
          'Consistency Rules: Some firms require a minimum of 4 or 5 active trading days.',
          'Beware Euphoria: The psychological danger in Phase 2 is overconfidence and taking subpar setups.',
          'The Final Gate: Once Phase 2 is passed, your funded master account is issued with real profit sharing.'
        ],
        illustration: {
          type: 'steplist',
          title: 'Phase 2 Verification Pacing Protocol',
          caption: 'Securing the Final Funded Contract',
          content: `Account: $10,000 USD  │  Risk Per Trade: 0.35% ($35.00)  │  Target: 5.0% ($500.00)
Target in R Units: Exactly 14 R Units (or just 5 clean 1:2.8 RRR trades!)

Execution Protocol:
   • Trade only high-confluence scanner setups (Score 80+)
   • Minimum trading days: 5 Days (Take 0.01 lot micro trades if target reached early)
   • Do NOT trade high-impact news events (CPI / NFP) during Phase 2
   • Cross the 5% finish line calmly and wait for your KYC contract verification!`
        },
        realWorldExample: {
          pair: '$50K Phase 2',
          context: 'Trader needed $2,500 (5%) to pass Phase 2.',
          setup: 'Took 8 trades over 14 days, risking $200 per trade (0.4%). Won 5, lost 3.',
          outcome: 'Reached +$2,580 profit cleanly. Received funded credentials within 24 hours.',
          keyTakeaway: 'Phase 2 is about consistency and defense. Protect the lead and cross the finish line.'
        },
        actionableChecklist: [
          'Reduce your risk per trade by 20% compared to Phase 1.',
          'Check the prop firm dashboard daily to ensure minimum trading day requirements are met.',
          'Submit your government KYC documents promptly upon passing.'
        ]
      },
      {
        id: 'gl-07',
        number: '07',
        title: 'The Funded Trader Phase: Managing Risk When Payouts Are Live',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'The psychological shift from challenge mode to live payouts: Capital preservation and monthly income harvesting.',
        concept: 'Congratulations—you are now a funded prop trader. But the psychological battlefield changes completely on a funded account. During challenges, you were pushing for targets (8% and 5%). On a funded account, THERE IS NO PROFIT TARGET. You do not need to make 10% a month. If you make a modest 3% to 4%, you receive a massive monthly paycheck. Your sole operational directive is to STAY FUNDED.',
        bulletPoints: [
          'No Targets, Only Limits: The only rule that matters is avoiding the 5% daily and 10% overall drawdown limits.',
          'Payout Sizing: A 3% gain on a $100K account = $3,000 USD (approx 390,000 KES) monthly income.',
          'Withdraw Immediately: Request your profit payout the very minute you are eligible; never leave profits in the account.',
          'Account Longevity: The most successful funded traders have kept their accounts active for 2+ years by risking only 0.25%.'
        ],
        illustration: {
          type: 'table',
          title: 'Funded Trader Monthly Payout Reality',
          caption: 'Real Income Projections on Modest 3-5% Monthly Returns',
          content: `Funded Account Size │ Monthly Return │ Gross Profit │ 80% Trader Payout (USD) │ Kenyan Shillings (KES)
───────────────────┼────────────────┼──────────────┼────────────────────────┼───────────────────────
$10,000 Account    │ 4.0%           │ $400.00      │ $320.00 USD            │ ~ 41,600 KES
$25,000 Account    │ 4.0%           │ $1,000.00    │ $800.00 USD            │ ~ 104,000 KES
$50,000 Account    │ 3.5%           │ $1,750.00    │ $1,400.00 USD          │ ~ 182,000 KES
$100,000 Account   │ 3.0%           │ $3,000.00    │ $2,400.00 USD          │ ~ 312,000 KES
$200,000 Account   │ 3.0%           │ $6,000.00    │ $4,800.00 USD          │ ~ 624,000 KES!`
        },
        realWorldExample: {
          pair: 'Live Funded Account',
          context: 'Trader with $50K funded account targeted only 3.5% per month instead of trying to double it.',
          setup: 'Took 10 trades all month risking $150 (0.3%). Made +$1,850 profit.',
          outcome: 'Received $1,480 payout directly to bank account. Transformed family financial stability at the desk.',
          keyTakeaway: 'Small percentage returns on large capital generate life-changing income.'
        },
        actionableChecklist: [
          'Drop your risk to 0.25% - 0.40% on your live funded account.',
          'Set a target of just 2% to 4% per month.',
          'Transfer all profit payouts out of trading immediately into tangible real-world assets.'
        ]
      },
      {
        id: 'gl-08',
        number: '08',
        title: 'Scaling Plan: From $10,000 to $200,000 Capital Architecture',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'The strategic scaling roadmap: Utilizing prop firm scaling plans and compounding payout allocations.',
        concept: 'Most top-tier prop firms feature an automatic Scaling Plan. If a trader generates a cumulative 10% profit over a 4-month period and remains profitable in at least 2 of those months, the firm automatically increases their account balance by 25%, up to a maximum cap of $1 Million to $2 Million. Additionally, by allocating 20% of your payouts toward buying additional challenge accounts across different firms, you build a diversified $200K+ capital empire.',
        bulletPoints: [
          'Automatic Scaling Rules: Generating 10% over 4 months scales a $100K account to $125K, then $150K, then $200K.',
          'Multi-Firm Diversification: Hold accounts across 2 or 3 distinct prop firms (e.g. FTMO + FundedNext) to eliminate counterparty risk.',
          'Trade Copying: Use low-latency Trade Copiers to duplicate your master trades across all your funded accounts simultaneously.',
          'Capital Fortress: Managing $200,000 across multiple firms while risking only 0.25% per trade.'
        ],
        illustration: {
          type: 'steplist',
          title: 'The Multi-Account Scaling Matrix',
          caption: 'Building a $200,000 Capital Portfolio',
          content: `Phase 1: Pass first $25,000 Account (FTMO)
   └── Receive first payout of $1,000 USD
   
Phase 2: Reinvest $300 of payout into a second $50,000 Challenge (FundedNext)
   └── Pass challenge -> Total Capital: $75,000 USD!
   
Phase 3: Connect MT4 Trade Copier (Master trade on $25K executes automatically on $50K)
   └── Receive combined monthly payouts of $2,500+ USD!
   
Phase 4: Qualify for automatic scaling on both accounts
   └── Total Capital grows to $200,000+ USD!
   └── Monthly earnings exceed $6,000 USD (approx 780,000 KES)!`
        },
        realWorldExample: {
          pair: 'Scaling Portfolio',
          context: 'Trader started with a single $10K account; used payouts to purchase $50K and $100K accounts.',
          setup: 'Deployed identical 20/50 EMA bounce strategy via trade copier across all 3 accounts.',
          outcome: 'Managed $160,000 total capital. Monthly payouts consistently exceeded $4,500.',
          keyTakeaway: 'Scale capital, not risk. A 2% gain on $200K is vastly more profitable and safer than a 50% gain on $500.'
        },
        actionableChecklist: [
          'Review the scaling plan criteria in your prop firm client portal.',
          'Save 25% of every funded payout into a dedicated "Challenge Reserve Fund".',
          'Never manage more than $300,000 with a single prop firm—always diversify across firms.'
        ]
      },
      {
        id: 'gl-09',
        number: '09',
        title: 'The 90-Day Funded Trader Roadmap: From Student to Payout',
        levelTag: 'Advanced',
        duration: '22 mins',
        summary: 'The exact calendar blueprint: Month 1 Foundation, Month 2 Backtesting & Demo Discipline, Month 3 Funded Challenge.',
        concept: 'Becoming a consistently profitable, funded forex trader is not a multi-year mystery; it is a structured 90-day engineering curriculum. Month 1 is dedicated to mastering the 9 Pillars of PivotFx and internalizing the $2 survival rule. Month 2 is dedicated to 100 documented demo trades to prove positive expectancy. Month 3 is dedicated to taking your first $10K or $25K prop firm challenge and securing your first payout.',
        bulletPoints: [
          'Month 1 (Days 1 - 30): Complete all 9 Pillars, configure TradingView and MT4, master the $2 rule.',
          'Month 2 (Days 31 - 60): Execute 50 documented trades on demo; achieve a Profit Factor > 1.75.',
          'Month 3 (Days 61 - 90): Purchase and execute Phase 1 and Phase 2 of a $10K/25K challenge risking 0.5%.',
          'Month 4 (Day 90+): Receive your first verified profit payout into your Kenyan bank account or M-Pesa!'
        ],
        illustration: {
          type: 'steplist',
          title: 'The 90-Day Funded Trader Calendar',
          caption: 'Your Step-by-Step Path from Zero to Funded',
          content: `DAYS 1 - 30: THE ACADEMY & FOUNDATION PHASE
   • Complete all 88 lessons across the 9 PivotFx Pillars
   • Set up TradingView workspace & MT4/MT5 terminal with FXPesa demo
   • Pass all lesson quizzes with 100% score

DAYS 31 - 60: THE STATISTICAL PROOF PHASE
   • Take 50 trades on demo executing ONLY Flagship 1 or Flagship 2
   • Log every single trade in the Trade Logger below
   • Achieve a verified Profit Factor > 1.75 across the 50 trades

DAYS 61 - 90: THE FUNDED CHALLENGE EXECUTION PHASE
   • Purchase a $10,000 or $25,000 Prop Firm Challenge
   • Execute Phase 1 risking strictly 0.5% ($50 on $10K)
   • Execute Phase 2 with 0.35% risk -> PASS VERIFICATION!

DAY 90+: FUNDED TRADER PAYOUT MILESTONE!
   • Request first profit withdrawal -> Banked in your hands!`
        },
        realWorldExample: {
          pair: 'Student Roadmap',
          context: 'Kenyan student followed the exact 90-day roadmap without skipping a single phase.',
          setup: 'Did not spend money on prop challenges until Month 2 demo profit factor reached 1.92.',
          outcome: 'Passed the $10,000 challenge on Day 84 on their very first attempt.',
          keyTakeaway: 'Discipline in preparation creates inevitability in execution.'
        },
        actionableChecklist: [
          'Print out the 90-day roadmap and mark off each week as you complete it.',
          'Do not purchase a prop firm challenge until Month 2 demo targets are met.',
          'Start Day 1 today by mastering your trade logging tools below.'
        ]
      },
      {
        id: 'gl-10',
        number: '10',
        title: 'Working Tool: The Live Trade Logger & Performance Engine',
        levelTag: 'Intermediate',
        duration: '18 mins',
        summary: 'Explore the built-in Trade Logger table below: log trades, track win rates, calculate PnL, and persist to localStorage.',
        concept: 'This masterclass concludes with the most critical tool in the entire PivotFx ecosystem: The Interactive Trade Logger. Built directly into the page with persistent browser storage (localStorage), this component allows you to log new trades in real-time, record your setup strategy, track win/loss outcomes, calculate your win rate percentage, compute net dollar profit, and filter trades by setup.',
        bulletPoints: [
          'Full CRUD Logging: Add trades, input entry/SL/TP, set outcome (WON, LOST, OPEN), and delete logs.',
          'Automated Win-Rate Calculation: Automatically calculates your win rate % and total net PnL in real time.',
          'Persistent LocalStorage: Your trade data is permanently saved in your browser and survives page reloads.',
          'Strategy Analytics: View which setups are generating the highest profit for your account.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Interactive Trade Logger Component Architecture',
          caption: 'Built-in Tool Embedded Directly Below',
          content: `[ ADD NEW TRADE FORM ]
  • Pair: EUR/USD  │  Type: BUY  │  Lots: 0.01  │  Entry: 1.12670
  • Stop Loss: 1.12490  │  Take Profit: 1.13210  │  PnL ($): +$5.40
  • Setup: Tower Top Reversal  │  Mistake: None (Clean Exec)
  └── [ + Add Trade to Ledger ] Button
────────────────────────────────────────────────────────────────────────
[ REAL-TIME METRICS BAR ]
  • Total Trades: 12  │  Win Rate: 58.3%  │  Net PnL: +$28.40 USD
────────────────────────────────────────────────────────────────────────
[ INTERACTIVE DATA TABLE ]
  • Displays all logged trades with status badges, timestamps, and delete buttons!`
        },
        realWorldExample: {
          pair: 'Logger Usage',
          context: 'Trader logged 15 trades over 2 weeks using the component below.',
          setup: 'Saw real-time metrics showing 60% win rate and +$18.50 profit.',
          outcome: 'Presented the exported log as proof of discipline to qualify for funded challenge sponsorship.',
          keyTakeaway: 'What gets measured gets improved. Make logging second nature.'
        },
        actionableChecklist: [
          'Scroll down to the Trade Logger component below.',
          'Log your last 3 live or demo trades to familiarize yourself with the interface.',
          'Commit to logging every single trade you execute throughout your trading career.'
        ]
      }
    ]
  },

  // =========================================================================
  // PILLAR 09: DAILY TRADE SAFETY & GLOBAL MACRO FACTORS
  // =========================================================================
  {
    id: '/macro-safety',
    route: '/macro-safety',
    number: '09',
    title: 'Daily Trade Safety & Global Macro Factors',
    subtitle: 'Is It Safe to Buy or Sell Today? Global Factors, DXY & Macro Shield',
    oneLineHook: 'Check today’s global USD drivers, risk sentiment, news traps, and real-time Buy/Sell safety before opening any trade.',
    badge: 'Macro & Safety Shield',
    category: 'Institutional',
    overview: 'Before entering any BUY or SELL order on MT4/MT5, institutional desks check global macro factors affecting the day: US Dollar (DXY) basket direction, central bank rate differentials, risk-on vs risk-off capital rotation, high-impact economic releases, and East Africa Time (EAT) session liquidity windows. This pillar protects your hard-earned capital by filtering out unsafe days, chop zones, and counter-trend news traps across all major FX pairs, Gold, and Crypto.',
    learningOutcomes: [
      'Determine in 60 seconds whether it is safe to BUY, safe to SELL, or stay FLAT today',
      'Read US Dollar Index (DXY) correlation across EUR/USD, GBP/USD, USD/CAD, USD/JPY, and Gold',
      'Distinguish Risk-On expansion days from Risk-Off safe-haven days (Gold & Yen spikes)',
      'Avoid red-folder economic slippage traps and midnight rollover spread widening in EAT time'
    ],
    lessons: [
      {
        id: 'ms-01',
        number: '01',
        title: 'The Daily Pre-Trade Safety Protocol: Should You Trade Today?',
        levelTag: 'Beginner & Intermediate',
        duration: '14 mins',
        summary: 'Not every day deserves your risk. Learn the 4-filter institutional check that tells you when markets are favourable vs when to protect your capital.',
        concept: 'Amateur traders wake up and immediately ask "Where can I click Buy or Sell?" Institutional risk managers first ask "What global factors are moving liquidity today, and is today’s environment clean or treacherous?" Even the best 20/50 EMA or liquidity sweep pattern can get stopped out on a central bank speech day, a London/US bank holiday, or a midnight rollover spread spike. Running a 60-second daily safety audit preserves your account for the highest-probability days.',
        bulletPoints: [
          'Filter 1 — Macro Event Check: Are US NFP, Core CPI, or FOMC / BoE / ECB rate decisions scheduled within 2 hours?',
          'Filter 2 — US Dollar (DXY) Basket Alignment: Is the USD showing clear directional pressure or sideways choppy range?',
          'Filter 3 — Nairobi EAT Session Window: Are we inside London Open (10:00 EAT) or NY Overlap (15:30–18:59 EAT), or trapped in the Asian/Rollover dead zone?',
          'Filter 4 — Live Candle vs 20 EMA Structure: Is price offering a disciplined pullback or overextended beyond RSI 70 / below RSI 30?'
        ],
        illustration: {
          type: 'steplist',
          title: 'Daily 4-Step Trade Safety Filter',
          caption: 'Run before placing any MT4 order',
          content: `STEP 1: CHECK TODAY'S MACRO CALENDAR & DXY BASKET
   ├── Clear Calendar + Directional DXY -> GREEN LIGHT (+35 pts)
   └── Major Red-Folder News in < 30 mins -> HOLD ORDERS (Slippage Guard)

STEP 2: CHECK RISK REGIME (GOLD XAU/USD + BTC + USD/JPY)
   ├── Risk-On Expansion -> Favor GBP/USD, EUR/USD, GBP/JPY long pullbacks
   └── Risk-Off Safe-Haven -> Favor Gold (XAU/USD) or JPY defense; cut risk crosses

STEP 3: VERIFY EAST AFRICA TIME (EAT) LIQUIDITY WINDOW
   ├── 10:00 - 13:00 EAT (London Open) -> HIGH LIQUIDITY / SAFE
   ├── 15:30 - 18:59 EAT (London/NY Overlap) -> PEAK OPTIMAL WINDOW
   └── 22:00 - 02:59 EAT (Rollover Dead Zone) -> UNSAFE (DO NOT TRADE)

STEP 4: APPLY $2.00 (260 KES) MICRO-LOT SHIELD
   └── Fixed 0.01 Lot · Valid SL/TP strictly outside spread noise`
        },
        realWorldExample: {
          pair: 'GBP/USD & USD/CAD',
          context: 'Trader checked Pillar 09 before opening an M15 trade at 15:45 EAT during London/NY overlap.',
          setup: 'DXY basket showed -0.28% softening while GBP/USD bounced off its 20 EMA with RSI at 56.4 (no red news within 4 hours).',
          outcome: 'Confirmed SAFE TO BUY TODAY (84/100 score). Executed 0.01 lot with 16-pip SL ($1.60 risk) and captured +44 pips (+$4.40).',
          keyTakeaway: 'Combining global macro alignment with real-time candlestick execution multiplies win rate and eliminates random chop losses.'
        },
        actionableChecklist: [
          'Inspect the live Global Macro Banner above before placing your first trade of the day.',
          'Check whether any high-impact economic news or holiday toggles apply today.',
          'Verify your chosen pair shows at least 58/100 on the Daily Safety Matrix.'
        ]
      },
      {
        id: 'ms-02',
        number: '02',
        title: 'US Dollar (DXY) Basket Correlation Across Majors & Gold',
        levelTag: 'Intermediate',
        duration: '16 mins',
        summary: 'Because the US Dollar is on one side of 88% of global forex volume, knowing DXY direction tells you which pairs are safe to BUY vs SELL today.',
        concept: 'EUR/USD, GBP/USD, AUD/USD, and XAU/USD (Gold) quote the US Dollar as the counter currency—when the US Dollar surges globally, these pairs face heavy downward headwinds. Conversely, USD/CAD and USD/JPY quote the US Dollar as the base currency—so a strong USD pushes them upward. Checking the live USD Basket percentage change stops you from accidentally buying EUR/USD at the exact moment institutions are aggressively buying US Dollars across all desks.',
        bulletPoints: [
          'Inverse USD Pairs (EUR/USD, GBP/USD, AUD/USD, XAU/USD): Safe to BUY when USD Basket is weakening or flat; Safe to SELL when USD Basket surges.',
          'Direct USD Pairs (USD/CAD, USD/JPY): Safe to BUY when USD Basket surges +0.15% or higher; Safe to SELL when USD Basket weakens.',
          'Divergence Trap Alert: If EUR/USD is rising (+0.40%) while GBP/USD is falling (-0.30%), USD is neutral and local European/UK news is driving cross volatility.'
        ],
        illustration: {
          type: 'table',
          title: 'Global USD Basket vs FX Pair Safety Matrix',
          caption: 'Instant direction alignment guide',
          content: `USD BASKET STATE │ EUR/USD, GBP/USD, AUD/USD, XAU │ USD/CAD, USD/JPY
─────────────────┼────────────────────────────────┼────────────────────────────────
USD SURGING (+%) │ CAUTION/UNSAFE BUY · FAVOR SELL│ SAFE TO BUY ON 20 EMA PULLBACK
USD FALLING (-%) │ SAFE TO BUY ON 20 EMA PULLBACK │ CAUTION/UNSAFE BUY · FAVOR SELL
USD FLAT (~0.0%) │ RANGE SWEEP / LOCAL NEWS ONLY  │ RANGE SWEEP / LOCAL NEWS ONLY`
        },
        realWorldExample: {
          pair: 'EUR/USD vs USD/CAD',
          context: 'New York Open 15:30 EAT after hotter-than-expected US Treasury yield move.',
          setup: 'USD Basket spiked +0.34%. Traders who tried buying EUR/USD got stopped out, while USD/CAD cleanly held above its 20 EMA and expanded higher.',
          outcome: 'Pillar 09 marked EUR/USD BUY as CAUTION and USD/CAD BUY as SAFE_OPTIMAL.',
          keyTakeaway: 'Never fight a surging US Dollar basket with counter-trend buys.'
        },
        actionableChecklist: [
          'Read the US Dollar Basket (DXY) card at the top of the Macro Dashboard.',
          'Ensure your BUY or SELL direction has a DXY tailwind or neutral equilibrium.',
          'Use live candlestick values so Stop Losses sit outside intraday volatility.'
        ]
      },
      {
        id: 'ms-03',
        number: '03',
        title: 'Risk-On vs Risk-Off Sentiment: How Global Fear & Greed Moves FX & Gold',
        levelTag: 'Intermediate',
        duration: '15 mins',
        summary: 'Learn when global institutions pile into Safe-Haven Gold (XAU/USD) and Japanese Yen (JPY) versus growth currencies like GBP and AUD.',
        concept: 'Global financial markets oscillate between two dominant macro moods: Risk-On (investors feel confident, buying equities, Bitcoin, GBP/JPY, GBP/USD, and AUD/USD) and Risk-Off (geopolitical tension, banking stress, or recession fears cause funds to dump risky crosses and rush into Gold XAU/USD, Swiss Franc, and Japanese Yen).',
        bulletPoints: [
          'Risk-On Signature: Gold steady or soft, BTC/USD green (+%), USD/JPY climbing -> High-beta pairs like GBP/JPY and GBP/USD trend smoothly.',
          'Risk-Off Signature: Sudden spike in XAU/USD Gold (+1.0%+) combined with sharp drop in USD/JPY & GBP/JPY -> Safe-haven panic mode.',
          'Capital Protection Rule on Risk-Off Days: Avoid buying GBP/JPY or AUD/USD; focus on Gold safe-haven structure or wait for volatility to cool.'
        ],
        illustration: {
          type: 'diagram',
          title: 'Global Risk Appetite Flow Map',
          caption: 'Where institutional money rotates on Risk-On vs Risk-Off days',
          content: `[ RISK-ON EXPANSION ] ──> Capital exits Yen ──> GBP/USD ↑  GBP/JPY ↑  AUD/USD ↑
[ RISK-OFF FLIGHT   ] ──> Capital seeks safety ──> XAU/USD (Gold) ↑  JPY ↑ (USD/JPY ↓)`
        },
        realWorldExample: {
          pair: 'GBP/JPY & XAU/USD',
          context: 'Overnight geopolitical headline caused a sudden Risk-Off wave during Asian/London transition.',
          setup: 'XAU/USD jumped +1.4% while GBP/JPY dropped -110 pips straight through intraday support.',
          outcome: 'Traders checking Risk Sentiment avoided catching falling knives on GBP/JPY and waited for structured Gold pullbacks.',
          keyTakeaway: 'When Gold and Yen spike together in fear, tighten exposure on volatile JPY crosses.'
        },
        actionableChecklist: [
          'Check the Global Risk Appetite telemetry card above (Risk-On vs Risk-Off).',
          'Avoid aggressive longs on GBP/JPY during Risk-Off safe-haven spikes.',
          'Keep position size capped at 0.01 micro lot ($2.00 / 260 KES risk).'
        ]
      },
      {
        id: 'ms-04',
        number: '04',
        title: 'RSI Exhaustion & Liquidity Traps: When Buying or Selling Becomes Unsafe',
        levelTag: 'Intermediate',
        duration: '14 mins',
        summary: 'Why a bullish trend can still be UNSAFE to buy right now if price has already stretched parabolic above RSI 70.',
        concept: 'A common beginner mistake is seeing a market up +1.5% on the day and clicking BUY right at the top—only for price to snap back 35 pips in 15 minutes. Even if a currency’s macro story is bullish, buying when RSI(14) exceeds 68–70 means institutions are already taking profits and preparing a liquidity sweep.',
        bulletPoints: [
          'Overbought Warning (RSI >= 68): Buying becomes UNSAFE / CAUTION; wait for a healthy pullback back to the dynamic 20 EMA.',
          'Oversold Warning (RSI <= 34): Selling becomes UNSAFE / CAUTION; do not chase short orders into major support.',
          'Sweet-Spot Execution Zone: Best trend buys happen when RSI cools to 45–62 near 20 EMA support; best trend sells happen when RSI rallies to 38–55 near 20 EMA resistance.'
        ],
        illustration: {
          type: 'formula',
          title: 'Intraday RSI Safety Boundaries',
          caption: 'Separating healthy trend entries from FOMO liquidity traps',
          content: `RSI 14 > 70  ──> OVERBOUGHT PARABOLIC EXTENDED (UNSAFE TO BUY — WATCH TOWER TOP SWEEP)
RSI 46 - 64  ──> HEALTHY BULLISH VALUE ZONE     (SAFE TO BUY ON 20 EMA BOUNCE)
RSI 36 - 54  ──> HEALTHY BEARISH VALUE ZONE     (SAFE TO SELL ON 20 EMA REJECTION)
RSI 14 < 30  ──> OVERSOLD EXHAUSTION DUMP       (UNSAFE TO SELL — HIGH SNAPBACK RISK)`
        },
        realWorldExample: {
          pair: 'GBP/USD M15',
          context: 'GBP/USD rallied rapidly after UK session open, pushing RSI(14) to 75.8.',
          setup: 'Pillar 09 flagged BUY TODAY as UNSAFE (score 32/100) due to parabolic overextension above 20 EMA.',
          outcome: 'Price swept buy stops and pulled back 42 pips to retest the 20 EMA before stabilizing.',
          keyTakeaway: 'Never buy into RSI >= 70; wait for the pullback into fair value.'
        },
        actionableChecklist: [
          'Verify RSI(14) on each asset scorecard before clicking BUY or SELL.',
          'If RSI is >= 68, wait for price to pull back toward 20 EMA before buying.',
          'Keep your Stop Loss strictly protected beyond recent swing structure.'
        ]
      },
      {
        id: 'ms-05',
        number: '05',
        title: 'East Africa Time (EAT) Session Clock: The 4 Trading Windows of the Day',
        levelTag: 'Beginner',
        duration: '12 mins',
        summary: 'Master when Kenyan traders enjoy tight 0.6–1.2 pip spreads and clean moves versus when brokers widen spreads at midnight rollover.',
        concept: 'Liquidity in global forex is not uniform 24 hours a day. In Nairobi (UTC+3 / EAT), institutional order flow concentrates heavily between 10:00 EAT (London Open) and 19:00 EAT (London/New York Overlap close). Conversely, between 22:00 EAT and 02:59 EAT, New York closes and Sydney/Tokyo opens—causing daily swap rollover where spreads temporarily balloon from 1.1 pips to 6–12 pips.',
        bulletPoints: [
          '10:00 – 13:00 EAT (London Killzone): Highest probability breakout & Asian-sweep reversal window.',
          '15:30 – 18:59 EAT (London / New York Overlap): Maximum global volume, fastest fills, tightest spreads.',
          '22:00 – 02:59 EAT (Midnight Swap Rollover): UNSAFE window — DO NOT open new trades due to spread widening.',
          '03:00 – 09:00 EAT (Tokyo Asian Session): Range-bound; use only for marking Asian High & Asian Low liquidity pools.'
        ],
        illustration: {
          type: 'table',
          title: 'Nairobi EAT 24-Hour Safety Schedule',
          caption: 'Align your execution with institutional desk hours',
          content: `NAIROBI TIME (EAT) │ SESSION NAME           │ SAFETY STATUS  │ RECOMMENDED ACTION
───────────────────┼────────────────────────┼────────────────┼──────────────────────────────────
03:00 – 09:30 EAT  │ Tokyo / Asian Range    │ SELECTIVE      │ Mark Asian High & Low boundaries
10:00 – 13:00 EAT  │ London Killzone Open   │ SAFE OPTIMAL ✓ │ Execute Judas Sweep & EMA setups
15:30 – 18:59 EAT  │ London / NY Overlap    │ PEAK OPTIMAL ✓ │ Best daily liquidity & momentum
22:00 – 02:59 EAT  │ Swap Rollover Hazard   │ UNSAFE / FLAT✕ │ Stay out — spreads widen 3x–8x`
        },
        realWorldExample: {
          pair: 'USD/CAD & EUR/USD',
          context: 'Beginner placed a tight 10-pip SL order at 23:55 EAT (midnight rollover).',
          setup: 'Market price barely moved 3 pips, but midnight spread widened to 8.5 pips, triggering Stop Loss instantly.',
          outcome: 'Switching execution to 10:15 EAT & 15:45 EAT eliminated rollover stop-outs completely.',
          keyTakeaway: 'Clock discipline saves more money than almost any indicator.'
        },
        actionableChecklist: [
          'Check the Nairobi EAT Session Guard card above before opening MT4/MT5.',
          'Never place new trades between 22:00 EAT and 02:59 EAT.',
          'Focus 80% of your trading inside 10:00–13:00 EAT and 15:30–18:30 EAT.'
        ]
      },
      {
        id: 'ms-06',
        number: '06',
        title: 'Navigating Central Bank Rate Decisions, CPI Inflation & US NFP Days',
        levelTag: 'Advanced',
        duration: '17 mins',
        summary: 'How to protect your $100–$500 capital when Powell, the Bank of England, ECB, or US Non-Farm Payrolls hit the tape.',
        concept: 'High-impact economic releases reprice bond yields and currency values in milliseconds. Because liquidity providers pull resting orders seconds before NFP or CPI drops, both Buy Stops and Sell Stops frequently suffer severe slippage or whipsaw both directions inside 120 seconds. Institutions do not gamble on the announcement second—they wait 15–30 minutes for the true post-news Fair Value Gap to form.',
        bulletPoints: [
          'Pre-Release Rule (T-15 mins): Close or secure open intraday trades before major Red-Folder USD/GBP/EUR news.',
          'No Straddle Gambling: Placing simultaneous Buy/Sell stops before news fails because spread expansion triggers both and stops out both.',
          'Post-News Displacement Play (T+20 mins): Once spreads normalize below 2.0 pips, trade the clean continuation or liquidity sweep retest.'
        ],
        illustration: {
          type: 'steplist',
          title: 'Red-Folder Macro Event Survival Protocol',
          caption: 'How pros trade NFP & CPI without getting slipped',
          content: `T - 15 MINUTES: Toggle "US NFP / CPI / FOMC Today = ON" in Pillar 09 -> Flatten risky scalps
T = 0 SECONDS:  Algorithmic news spike & spread widening (8 - 15 pips) -> HANDS OFF KEYBOARD
T + 15 MINS:    Initial fakeout wick finishes; broker spreads return to ~1.1 - 1.5 pips
T + 20 MINS:    Enter confirmed post-news pullback with 0.01 micro lot ($2.00 max risk)`
        },
        realWorldExample: {
          pair: 'XAU/USD (Gold) & GBP/USD',
          context: 'US CPI inflation report released at 15:30 EAT.',
          setup: 'Gold spiked +$14 up then dumped -$22 within 4 minutes. At 15:52 EAT, Gold stabilized and formed a clean M15 structure retest.',
          outcome: 'Traders who waited 20 minutes avoided the whipsaw and captured a clean 1:2.8 R:R move with tight 1.5 pip spread.',
          keyTakeaway: 'Let the news dust settle; trade the aftermath, never the explosion.'
        },
        actionableChecklist: [
          'Toggle Red-Folder US News or Central Bank Rate Day ON in Pillar 09 when scheduled.',
          'Wait 15–20 minutes after major economic announcements before entering.',
          'Confirm broker spread has returned to normal (< 2.0 pips on majors) before clicking Buy/Sell.'
        ]
      },
      {
        id: 'ms-07',
        number: '07',
        title: 'Multi-Timeframe Candle Sync: Matching Chart Price with MT4 Execution',
        levelTag: 'Core Execution',
        duration: '13 mins',
        summary: 'Why stale static numbers fail in real trading and how live candlestick syncing guarantees valid Stop Loss and Take Profit placement.',
        concept: 'Markets tick every second. If an analysis tool shows an outdated entry price (for example, 1.39672 when the live 15-minute candle on your chart has moved to 1.39463), entering a Stop Loss calculated from the old price can sit on the wrong side of current price—causing MT4/MT5 to reject the order with [Invalid S/L or T/P] or give you a broken Risk-to-Reward ratio. Always anchor every calculation to the latest quoted candlestick.',
        bulletPoints: [
          'Live Feed vs Futures Offset: Spot Gold (XAU/USD) and Gold Futures (GC1!) trade at slightly different premiums—always verify your exact broker candle price.',
          'Micro-Tick Strategy Sensitivity: Even a 10–25 pip move across M10/M15 candles shifts price across the 20 EMA and changes RSI momentum.',
          'MT4 Mathematical Invariant: For BUY orders, SL MUST strictly be < Entry < TP. For SELL orders, TP MUST strictly be < Entry < SL.'
        ],
        illustration: {
          type: 'formula',
          title: 'Zero-Rejection MT4/MT5 Price Invariant',
          caption: 'Mathematical check enforced across PivotFx engines',
          content: `LIVE CANDLE QUOTE = C_live (Fetched live or typed directly from your chart)

BUY BY MARKET:   StopLoss (C_live - SL_pips) < Entry (C_live) < TP1 < TP2
SELL BY MARKET:  TP2 < TP1 < Entry (C_live) < StopLoss (C_live + SL_pips)`
        },
        realWorldExample: {
          pair: 'USD/CAD M15',
          context: 'Live chart candle quoted at 1.39463 while an unrefreshed daily cache showed 1.39672 (21 pips away).',
          setup: 'Clicked Reanalyse / Sync Live Candle -> Engine pulled live quote @ 1.39463 and recalculated EMA20, EMA50, RSI, SL, TP1, TP2, and EA inputs.',
          outcome: 'MT4 accepted the order instantaneously with exact 16-pip Stop Loss ($1.60 risk) and +48 pip final target.',
          keyTakeaway: 'Never input stale numbers—always re-sync your live candlestick right before execution.'
        },
        actionableChecklist: [
          'Verify the live candlestick quote on your chart matches the Entry Price shown on your ticket.',
          'Click Refresh / Reanalyse right before executing if candles have moved.',
          'Confirm SL < Entry < TP for BUY or TP < Entry < SL for SELL.'
        ]
      },
      {
        id: 'ms-08',
        number: '08',
        title: 'Synthesizing Global Macro Safety + 0.01 Micro-Lot Risk for Consistent Growth',
        levelTag: 'Pro / Institutional',
        duration: '15 mins',
        summary: 'Combine macro directional filters with strict $2.00 (260 KES) maximum loss discipline to survive any global market cycle.',
        concept: 'Global macro awareness is your shield against bad environments, and the $2.00 Risk Rule (strict 0.01 micro lot) is your shield against unexpected market shocks. Even when global factors look 90% favorable, an unscheduled geopolitical headline can reverse any currency pair in seconds. Because your risk is permanently capped at 0.01 micro lot (~$1.50 to $2.00 per trade), no single global shock can ever damage your account.',
        bulletPoints: [
          'Two-Layer Armor: Layer 1 (Pillar 09 Macro Check) keeps you out of low-probability chop and news whipsaws; Layer 2 (0.01 Micro Lot) caps every loss at <= $2.00.',
          'Selective Daily Quota: You only need 1 to 2 clean macro-aligned setups per day during London or NY sessions.',
          'Monthly Compounding Math: Winning 60% of 30 monthly setups at 1:2.5 R:R on 0.01 lot grows a small Kenyan account steadily with minimal stress.'
        ],
        illustration: {
          type: 'diagram',
          title: 'The Dual-Shield Institutional Architecture',
          caption: 'Macro Environment Filter + Mathematical Position Sizing',
          content: `[ LAYER 1: PILLAR 09 MACRO & SAFETY SHIELD ]
   ├── Checks DXY Basket + Risk-On/Off + EAT Session + Macro News
   └── Filters out unsafe sessions & low-probability counter-USD trades
             │
             ▼ (Only A+ Safe Setups Pass Through)
[ LAYER 2: $2.00 (260 KES) EXECUTION ENGINE ]
   ├── Auto-syncs live chart candlestick & valid MT4 SL / TP1 / TP2
   └── Enforces strict 0.01 Micro Lot so max downside is capped at $2.00`
        },
        realWorldExample: {
          pair: 'All 8 Major Pairs',
          context: 'Trader followed Pillar 09 daily safety checks across 20 consecutive trading days.',
          setup: 'Skipped trading on 3 red-folder CPI/FOMC days and never opened orders after 22:00 EAT; traded only green-lit setups at 0.01 lot.',
          outcome: 'Avoided all major spread/news drawdowns and finished the month +18.4% net positive.',
          keyTakeaway: 'Knowing when NOT to trade is half of institutional profitability.'
        },
        actionableChecklist: [
          'Make checking Pillar 09 your mandatory first step every morning before opening MT4.',
          'Trade only pairs marked SAFE TO BUY or SAFE TO SELL in your active session.',
          'Never exceed 0.01 micro lot until your verified account balance crosses $500+.'
        ]
      }
    ]
  },
  {
    id: '/news-radar',
    route: '/news-radar',
    number: '10',
    title: 'Trading News & Macro Calendar',
    subtitle: 'Day-by-Day Releases, Projections & Buy/Sell Action Notes',
    oneLineHook: 'Know which day holds which news, compare forecasts vs previous prints, and follow conditional Buy/Sell/Wait notes.',
    badge: 'Live Calendar',
    category: 'Institutional',
    overview: 'A structured macro workstation organized into sub-pillars by Day (Monday–Friday), Session Desk (New York, London, Tokyo, Global), and Event Category (Inflation, Employment, Central Banks, Growth). Each event expands into clear conditional Buy/Sell/Wait execution notes synced with live EAT countdowns.',
    learningOutcomes: [
      'Identify which weekday and session desk drives each high-impact release',
      'Read Forecast vs Previous values to anticipate directional pressure',
      'Apply the 15-minute blackout rule and execute only confirmed post-news setups'
    ],
    lessons: [
      {
        id: 'news-01',
        number: '01',
        title: 'Weekly News Rhythm: Mapping Every Day in EAT',
        levelTag: 'Beginner',
        duration: '6 min',
        summary: 'Understand how institutional volatility builds from Monday PMIs through Wednesday CPI/GDP and Friday NFP.',
        concept: 'Macro releases cluster on predictable days and session overlaps. Checking Pillar 10 at the start of the week prevents blind entries into sudden USD, EUR, GBP, or JPY volatility windows.',
        bulletPoints: [
          'Monday: PMI surveys and weekly opening range positioning.',
          'Tuesday: Inflation precursors (PPI) and consumer confidence.',
          'Wednesday: CPI, PCE, GDP, Crude Oil inventories, and central bank minutes.',
          'Thursday: Policy rate decisions (ECB/BOE) and US Jobless Claims.',
          'Friday: US Non-Farm Payrolls (NFP) and weekly close settlement.'
        ],
        illustration: {
          type: 'table',
          title: 'Key Weekly Volatility Windows (EAT)',
          caption: 'Primary institutional news hours in Kenyan Time',
          content: 'Day        | Typical Desk  | EAT Slot   | Primary Drivers\nMonday     | London / NY   | 11:30–17:00| PMI & Range Open\nTuesday    | London / NY   | 10:00–17:00| UK Jobs & Confidence\nWednesday  | New York      | 15:30–17:30| CPI / GDP / Crude Oil\nThursday   | London / NY   | 15:15–15:30| ECB / BOE & Claims\nFriday     | Tokyo / NY    | 06:00–15:30| BOJ & US NFP'
        },
        realWorldExample: {
          pair: 'EUR/USD & XAU/USD',
          context: 'A trader checks Wednesday on Pillar 10 and sees US GDP & Core PCE scheduled at 16:30 EAT.',
          setup: 'Avoided placing market orders at 16:22 EAT and waited for spreads to normalize at 16:45 EAT.',
          outcome: 'Missed the initial whipsaw stop hunt and captured the confirmed continuation move.',
          keyTakeaway: 'Knowing the day and exact EAT release time is your first layer of risk defense.'
        },
        actionableChecklist: [
          'Open Pillar 10 every Monday morning to map the week ahead.',
          'Arm release alerts for high-impact events affecting your watchlist.',
          'Align trades with the active session desk (NY, London, or Tokyo).'
        ]
      },
      {
        id: 'news-02',
        number: '02',
        title: 'Forecast vs Previous: Reading Release Projections',
        levelTag: 'Intermediate',
        duration: '7 min',
        summary: 'Learn why surprise deviation against the forecast moves markets more than the headline number alone.',
        concept: 'Institutional desks price in the consensus Forecast ahead of release. Sustained directional trends emerge when the Actual print beats or misses that Forecast by a meaningful margin.',
        bulletPoints: [
          'Actual above Forecast typically strengthens the releasing currency.',
          'Actual below Forecast typically softens the releasing currency.',
          'In-line prints often trigger short-lived fakeouts followed by prior-trend continuation.',
          'Compare Forecast against Previous to gauge existing market expectations.'
        ],
        illustration: {
          type: 'steplist',
          title: '3-Step Projection Read',
          caption: 'How to frame bias before the news candle closes',
          content: '1. Check Consensus: Note the Forecast vs Previous figure.\n2. Map Pairs: USD strong pushes EUR/USD & Gold down, USD/JPY up.\n3. Confirm Reaction: Wait for the 15m close before committing risk.'
        },
        realWorldExample: {
          pair: 'USD/CAD & USOIL',
          context: 'CAD GDP m/m forecasted at 0.2% vs previous -0.3%.',
          setup: 'Upside surprise favored CAD strength (SELL USD/CAD) only after H1 closed below support.',
          outcome: 'Clean follow-through without fighting the initial 2-minute spread spike.',
          keyTakeaway: 'Always prepare both upside and downside scenarios instead of guessing.'
        },
        actionableChecklist: [
          'Read both upside and downside scenarios inside each expanded news card.',
          'Never place tight stops inside the 15-minute blackout window.',
          'Cross-check affected pairs on Pillar 04 before entering.'
        ]
      },
      {
        id: 'news-03',
        number: '03',
        title: 'Execution Playbook: Wait, Confirm, Then Execute',
        levelTag: 'Core Execution',
        duration: '6 min',
        summary: 'Turn macro events into disciplined post-news opportunities with strict risk caps.',
        concept: 'Retail traders lose money guessing the first tick of a release. Institutional desks wait for liquidity sweeps to clear, spreads to tighten, and structure to confirm before entering.',
        bulletPoints: [
          'Pause fresh market orders from 15 minutes before to 15 minutes after release.',
          'Let the first impulse candle establish the post-news direction.',
          'Enter on a controlled pullback retest rather than chasing an extended spike.',
          'Enforce your standard risk cap regardless of how strong the news looks.'
        ],
        illustration: {
          type: 'formula',
          title: 'Post-News Execution Rule',
          caption: 'Capital protection first, reaction second',
          content: 'Blackout (-15m to +15m) -> Wait 15m Close -> Verify H1 Alignment -> Enter on Pullback Retest'
        },
        realWorldExample: {
          pair: 'XAU/USD',
          context: 'High-impact US release whipsawed Gold $18 up and down in 4 minutes.',
          setup: 'Trader waited for the 15-minute close, confirmed normal spreads, and took a pullback aligned with H1 bias.',
          outcome: 'Protected capital during slippage and entered with defined invalidation.',
          keyTakeaway: 'Trading the reaction beats predicting the headline every time.'
        },
        actionableChecklist: [
          'Check live spread normalization before clicking execute.',
          'Verify entry matches your H1 trend anchor inside Pillar 04.',
          'Log post-news trades and lessons inside Pillar 08.'
        ]
      }
    ]
  }
];

export const PILLARS_LIST_META = PILLARS_MASTERCLASS_DATA.map((p) => ({
  id: p.id,
  route: p.route,
  number: p.number,
  title: p.title,
  subtitle: p.subtitle,
  oneLineHook: p.oneLineHook,
  badge: p.badge,
  category: p.category,
  lessonCount: p.lessons.length,
}));
