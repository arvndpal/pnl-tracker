// sampleFullYearData.js
// Ready-to-drop dataset for full-year PnL Heatmap

export const fullYearData = [
    {
        date: "2025-01-02",
        trades: [
            { pnl: 420, symbol: "RELIANCE", time: "09:21", type: "intraday", note: "Opening scalp" },
            { pnl: 420, symbol: "RELIANCE", time: "10:21", type: "intraday", note: "Opening scalp" },
            { pnl: 420, symbol: "RELIANCE", time: "10:27", type: "intraday", note: "Opening scalp" },
            { pnl: 420, symbol: "RELIANCE", time: "10:30", type: "intraday", note: "Opening scalp" },
            { pnl: 420, symbol: "RELIANCE", time: "10:46", type: "intraday", note: "Opening scalp" },
            { pnl: -180, symbol: "RELIANCE", time: "10:51", type: "positional", note: "Stop hunt" },
        ],
    },
    {
        date: "2025-01-03",
        trades: [{ pnl: 1600, symbol: "INFY", time: "14:30", type: "positional", note: "Swing exit" }],
    },
    {
        date: "2025-01-06",
        trades: [
            { pnl: -350, symbol: "TCS", time: "09:45", type: "intraday", note: "Failed breakout" },
            { pnl: 900, symbol: "TCS", time: "15:05", type: "positional", note: "Swing recovery" },
        ],
    },

    // February
    {
        date: "2025-02-04",
        trades: [
            { pnl: 620, symbol: "ICICIBANK", time: "09:19", type: "intraday", note: "Gap play" },
            { pnl: 4300, symbol: "ICICIBANK", time: "14:50", type: "positional", note: "Breakout continuation" },
        ],
    },
    {
        date: "2025-02-05",
        trades: [{ pnl: -680, symbol: "HDFCBANK", time: "11:32", type: "intraday", note: "News volatility" }],
    },

    // March
    {
        date: "2025-03-10",
        trades: [{ pnl: -1400, symbol: "NIFTY", time: "12:35", type: "intraday", note: "Budget whipsaw" }],
    },
    {
        date: "2025-03-11",
        trades: [
            { pnl: 880, symbol: "SBIN", time: "09:23", type: "intraday", note: "Morning momentum" },
            { pnl: 700, symbol: "SBIN", time: "15:40", type: "positional", note: "Swing entry continuation" },
        ],
    },
    {
        date: "2025-03-12",
        trades: [{ pnl: 3900, symbol: "ADANIPORTS", time: "14:12", type: "positional", note: "Budget follow-through" }],
    },

    // April
    {
        date: "2025-04-01",
        trades: [{ pnl: 320, symbol: "HCLTECH", time: "09:37", type: "intraday", note: "Opening range" }],
    },
    {
        date: "2025-04-02",
        trades: [
            { pnl: -2900, symbol: "BANKNIFTY", time: "10:50", type: "intraday", note: "Election fear spike" },
            { pnl: 1100, symbol: "BANKNIFTY", time: "13:58", type: "intraday", note: "Reversal scalp" },
            { pnl: 1100, symbol: "BANKNIFTY", time: "13:58", type: "intraday", note: "Reversal scalp" },
            { pnl: 1100, symbol: "BANKNIFTY", time: "13:58", type: "intraday", note: "Reversal scalp" },
            { pnl: 1100, symbol: "BANKNIFTY", time: "13:58", type: "intraday", note: "Reversal scalp" },
        ],
    },
    {
        date: "2025-04-03",
        trades: [{ pnl: 1700, symbol: "ITC", time: "15:22", type: "positional", note: "Range breakout" }],
    },

    // May
    {
        date: "2025-05-06",
        trades: [
            { pnl: -450, symbol: "MARUTI", time: "10:18", type: "intraday", note: "False breakout" },
            { pnl: 380, symbol: "MARUTI", time: "14:48", type: "intraday", note: "Reversal scalp" },
        ],
    },
    {
        date: "2025-05-07",
        trades: [{ pnl: 2400, symbol: "ONGC", time: "15:10", type: "positional", note: "Election rally swing" }],
    },

    // June
    {
        date: "2025-06-10",
        trades: [{ pnl: 3000, symbol: "AXISBANK", time: "11:20", type: "positional", note: "Breakout" }],
    },
    {
        date: "2025-06-11",
        trades: [{ pnl: -1600, symbol: "TATASTEEL", time: "13:25", type: "intraday", note: "Failed trend continuation" }],
    },

    // July
    {
        date: "2025-07-02",
        trades: [{ pnl: 200, symbol: "BHARTIARTL", time: "09:55", type: "intraday", note: "Small scalp" }],
    },
    {
        date: "2025-07-04",
        trades: [{ pnl: 1400, symbol: "TITAN", time: "14:22", type: "positional", note: "Swing breakout" }],
    },

    // August
    {
        date: "2025-08-05",
        trades: [
            { pnl: 600, symbol: "LT", time: "10:12", type: "intraday", note: "Momentum play" },
            { pnl: 900, symbol: "LT", time: "15:12", type: "positional", note: "Add on strength" },
        ],
    },

    // September
    {
        date: "2025-09-09",
        trades: [{ pnl: -500, symbol: "HDFC", time: "11:05", type: "intraday", note: "Low volume trap" }],
    },

    // October
    {
        date: "2025-10-21",
        trades: [{ pnl: 1800, symbol: "ASIANPAINT", time: "18:17", type: "intraday", note: "Muhurat trading" }],
    },

    // November
    {
        date: "2025-11-11",
        trades: [{ pnl: 2400, symbol: "ULTRACEMCO", time: "15:45", type: "positional", note: "Breakout continuation" }],
    },

    // December
    {
        date: "2025-12-05",
        trades: [{ pnl: 3500, symbol: "HDFCLIFE", time: "14:20", type: "positional", note: "Year-end trend" }],
    },
    {
        date: "2025-12-12",
        trades: [{ pnl: -800, symbol: "NIFTY", time: "12:40", type: "intraday", note: "Mid-day volatility" }],
    },
];

export const holidays2025 = [
    // "2025-01-26",
    // "2025-03-08",
    // "2025-03-29",
    // "2025-04-14",
    // "2025-05-01",
    // "2025-08-15",
    // "2025-10-02",
    // "2025-11-01",
    // "2025-12-25",
];
