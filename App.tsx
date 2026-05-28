import React, { useState, useEffect } from 'react';
import './style.css';

// Mock API Data
const HOLDINGS_DATA = [
  { coin: 'USDC', coinName: 'USDC', logo: 'https://coin-images.coingecko.com/coins/images/6319/large/usdc.png?1696506694', currentPrice: 85.41, totalHolding: 0.00153, averageBuyPrice: 1.586, stcg: { balance: 0.00153, gain: 0.128 }, ltcg: { balance: 0, gain: 0 } },
  { coin: 'WETH', coinName: 'Wrapped Ether', logo: 'https://coin-images.coingecko.com/coins/images/2518/large/weth.png?1696503332', currentPrice: 211756, totalHolding: 0.00024, averageBuyPrice: 3599.85, stcg: { balance: 0.00024, gain: 49.96 }, ltcg: { balance: 0, gain: 0 } },
  { coin: 'SOL', coinName: 'SOL (Wormhole)', logo: 'https://coin-images.coingecko.com/coins/images/22876/large/SOL_wh_small.png?1696522175', currentPrice: 14758.01, totalHolding: 0.00000000000000003469, averageBuyPrice: 221.43, stcg: { balance: 0.00000000000000003469, gain: 0.0000000000000005043 }, ltcg: { balance: 0, gain: 0 } },
  { coin: 'WPOL', coinName: 'Wrapped POL', logo: 'https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg', currentPrice: 22.08, totalHolding: 2.317, averageBuyPrice: 0.523, stcg: { balance: 1.317, gain: 49.95 }, ltcg: { balance: 1, gain: 20 } },
  { coin: 'MATIC', coinName: 'Polygon', logo: 'https://coin-images.coingecko.com/coins/images/4713/large/polygon.png?1698233745', currentPrice: 22.22, totalHolding: 2.751, averageBuyPrice: 0.688, stcg: { balance: 2.751, gain: 59.24 }, ltcg: { balance: 0, gain: 0 } },
  { coin: 'GONE', coinName: 'Gone', logo: 'https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg', currentPrice: 0.0001462, totalHolding: 696324.3, averageBuyPrice: 0.0000163, stcg: { balance: 696324.3, gain: 90.4 }, ltcg: { balance: 0, gain: 0 } },
  { coin: 'USDT', coinName: 'Tether', logo: 'https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661', currentPrice: 85.42, totalHolding: 0.000158, averageBuyPrice: 1.498, stcg: { balance: 0.000158, gain: 0.0132 }, ltcg: { balance: 0, gain: 0 } },
  { coin: 'ETH', coinName: 'Ethereum', logo: 'https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628', currentPrice: 216182, totalHolding: 0.000421, averageBuyPrice: 3909.79, stcg: { balance: 0.000421, gain: 89.41 }, ltcg: { balance: 0, gain: 0 } },
  { coin: 'LINK', coinName: 'Chainlink', logo: 'https://coin-images.coingecko.com/coins/images/877/large/chainlink-new-logo.png?1696502009', currentPrice: 1450.14, totalHolding: 0.0000472, averageBuyPrice: 9.17, stcg: { balance: 0.0000472, gain: 0.068 }, ltcg: { balance: 0, gain: 0 } },
  { coin: 'FTM', coinName: 'Fantom', logo: 'https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg', currentPrice: 52.99, totalHolding: 0.04265, averageBuyPrice: 1.704, stcg: { balance: 0.04265, gain: 2.187 }, ltcg: { balance: 0, gain: 0 } },
  { coin: 'EZ', coinName: 'EasyFi V2', logo: 'https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg', currentPrice: 0.885074, totalHolding: 0.000542, averageBuyPrice: 6.539, stcg: { balance: 0.000542, gain: -0.00306 }, ltcg: { balance: 0, gain: 0 } },
  { coin: 'FRM', coinName: 'Ferrum Network', logo: 'https://coin-images.coingecko.com/coins/images/8251/large/FRM.png?1696508455', currentPrice: 0.093794, totalHolding: 0.000000644, averageBuyPrice: 0.453, stcg: { balance: 0.000000644, gain: -0.000000232 }, ltcg: { balance: 0, gain: 0 } },
];

const CAPITAL_GAINS_DATA = {
  capitalGains: {
    stcg: { profits: 70200.88, losses: 1548.53 },
    ltcg: { profits: 5020, losses: 3050 },
  },
};

// Mock API functions
const fetchHoldings = () => new Promise<typeof HOLDINGS_DATA>((resolve) => setTimeout(() => resolve(HOLDINGS_DATA), 800));
const fetchCapitalGains = () => new Promise<typeof CAPITAL_GAINS_DATA>((resolve) => setTimeout(() => resolve(CAPITAL_GAINS_DATA), 600));

const fmt = (n: number) => {
  const abs = Math.abs(n);
  const formatted = abs.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n < 0 ? `- $${formatted}` : `$${formatted}`;
};

const fmtHolding = (n: number) => {
  if (n < 0.0001 && n > 0) return n.toExponential(2);
  return n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 6 });
};

export default function App() {
  const [holdings, setHoldings] = useState<typeof HOLDINGS_DATA>([]);
  const [capitalGains, setCapitalGains] = useState(CAPITAL_GAINS_DATA.capitalGains);
  const [selectedCoins, setSelectedCoins] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);

  useEffect(() => {
    Promise.all([fetchHoldings(), fetchCapitalGains()]).then(([h, cg]) => {
      setHoldings(h);
      setCapitalGains(cg.capitalGains);
      setLoading(false);
    });
  }, []);

  // Compute After Harvesting gains
  const afterGains = React.useMemo(() => {
    let stcgProfits = capitalGains.stcg.profits;
    let stcgLosses = capitalGains.stcg.losses;
    let ltcgProfits = capitalGains.ltcg.profits;
    let ltcgLosses = capitalGains.ltcg.losses;
    holdings.forEach((h) => {
      if (selectedCoins.has(h.coin + h.coinName)) {
        if (h.stcg.gain > 0) stcgProfits += h.stcg.gain;
        else stcgLosses += Math.abs(h.stcg.gain);
        if (h.ltcg.gain > 0) ltcgProfits += h.ltcg.gain;
        else ltcgLosses += Math.abs(h.ltcg.gain);
      }
    });
    const netStcg = stcgProfits - stcgLosses;
    const netLtcg = ltcgProfits - ltcgLosses;
    return { stcg: { profits: stcgProfits, losses: stcgLosses, net: netStcg }, ltcg: { profits: ltcgProfits, losses: ltcgLosses, net: netLtcg }, realised: netStcg + netLtcg };
  }, [selectedCoins, capitalGains, holdings]);

  const preNetStcg = capitalGains.stcg.profits - capitalGains.stcg.losses;
  const preNetLtcg = capitalGains.ltcg.profits - capitalGains.ltcg.losses;
  const preRealised = preNetStcg + preNetLtcg;
  const savings = preRealised - afterGains.realised;

  const toggleCoin = (key: string) => {
    setSelectedCoins((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedCoins.size === holdings.length) {
      setSelectedCoins(new Set());
    } else {
      setSelectedCoins(new Set(holdings.map((h) => h.coin + h.coinName)));
    }
  };

  const visibleHoldings = showAll ? holdings : holdings.slice(0, 6);

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">Koin<span className="logo-x">X</span></div>
          <button className="menu-btn">&#9776;</button>
        </div>
      </header>

      <div className="main-content">
        {/* Page Title */}
        <div className="page-title-row">
          <h1 className="page-title">Tax Harvesting</h1>
          <a href="#" className="how-link">How it works?</a>
        </div>

        {/* Disclaimer Banner */}
        <div className="disclaimer-banner">
          <div className="disclaimer-header" onClick={() => setDisclaimerOpen(!disclaimerOpen)}>
            <span className="disc-icon">&#9432;</span>
            <span className="disc-title">Important Notes &amp; Disclaimers</span>
            <span className="disc-arrow">{disclaimerOpen ? '\u2303' : '\u2304'}</span>
          </div>
          {disclaimerOpen && (
            <div className="disclaimer-body">
              <ul>
                <li>Tax-loss harvesting is currently not allowed under Indian tax regulations. Please consult your tax advisor before making any decisions.</li>
                <li>Tax harvesting does not apply to derivatives or futures. These are handled separately as business income under tax rules.</li>
                <li>Price and market value data is fetched from Coingecko, not from individual exchanges. As a result, values may slightly differ from the ones on your exchange.</li>
                <li>Some countries do not have a short-term / long-term bifurcation. For now, we are calculating everything as long-term.</li>
                <li>Only realized losses are considered for harvesting. Unrealized losses in held assets are not counted.</li>
              </ul>
            </div>
          )}
        </div>

        {loading ? (
          <div className="loader-wrap"><div className="loader"></div></div>
        ) : (
          <>
            {/* Capital Gains Cards */}
            <div className="cards-row">
              {/* Pre Harvesting */}
              <div className="card card-dark">
                <h2 className="card-title">Pre Harvesting</h2>
                <div className="card-table">
                  <div className="card-table-row card-table-header">
                    <span></span>
                    <span>Short-term</span>
                    <span>Long-term</span>
                  </div>
                  <div className="card-table-row">
                    <span>Profits</span>
                    <span>{fmt(capitalGains.stcg.profits)}</span>
                    <span>{fmt(capitalGains.ltcg.profits)}</span>
                  </div>
                  <div className="card-table-row">
                    <span>Losses</span>
                    <span className="loss-val">{fmt(-capitalGains.stcg.losses)}</span>
                    <span className="loss-val">{fmt(-capitalGains.ltcg.losses)}</span>
                  </div>
                  <div className="card-table-row bold-row">
                    <span>Net Capital<br/>Gains</span>
                    <span>{fmt(preNetStcg)}</span>
                    <span>{fmt(preNetLtcg)}</span>
                  </div>
                </div>
                <div className="realised-row">
                  <span>Realised Capital Gains: </span>
                  <span className="realised-val">{fmt(preRealised)}</span>
                </div>
              </div>

              {/* After Harvesting */}
              <div className="card card-blue">
                <h2 className="card-title">After Harvesting</h2>
                <div className="card-table">
                  <div className="card-table-row card-table-header">
                    <span></span>
                    <span>Short-term</span>
                    <span>Long-term</span>
                  </div>
                  <div className="card-table-row">
                    <span>Profits</span>
                    <span>{fmt(afterGains.stcg.profits)}</span>
                    <span>{fmt(afterGains.ltcg.profits)}</span>
                  </div>
                  <div className="card-table-row">
                    <span>Losses</span>
                    <span className="loss-val">{fmt(-afterGains.stcg.losses)}</span>
                    <span className="loss-val">{fmt(-afterGains.ltcg.losses)}</span>
                  </div>
                  <div className="card-table-row bold-row">
                    <span>Net Capital<br/>Gains</span>
                    <span>{fmt(afterGains.stcg.net)}</span>
                    <span>{fmt(afterGains.ltcg.net)}</span>
                  </div>
                </div>
                <div className="realised-row">
                  <span>Effective Capital Gains: </span>
                  <span className="realised-val">{fmt(afterGains.realised)}</span>
                </div>
                {savings > 0 && (
                  <div className="savings-row">
                    <span className="savings-emoji">&#127881;</span>
                    <span>You are going to save upto <strong>{fmt(savings)}</strong></span>
                  </div>
                )}
              </div>
            </div>

            {/* Holdings Table */}
            <div className="holdings-section">
              <h2 className="holdings-title">Holdings</h2>
              <div className="table-wrap">
                <table className="holdings-table">
                  <thead>
                    <tr>
                      <th>
                        <input
                          type="checkbox"
                          checked={selectedCoins.size === holdings.length && holdings.length > 0}
                          onChange={toggleAll}
                          className="checkbox"
                        />
                      </th>
                      <th>Asset</th>
                      <th>Holdings</th>
                      <th>Avg Buy Price</th>
                      <th>Current Price</th>
                      <th>Short-Term Gain</th>
                      <th>Long-Term Gain</th>
                      <th>Amount to Sell</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleHoldings.map((h) => {
                      const key = h.coin + h.coinName;
                      const selected = selectedCoins.has(key);
                      return (
                        <tr key={key} className={selected ? 'row-selected' : ''} onClick={() => toggleCoin(key)}>
                          <td>
                            <input type="checkbox" checked={selected} onChange={() => toggleCoin(key)} onClick={(e) => e.stopPropagation()} className="checkbox" />
                          </td>
                          <td>
                            <div className="asset-cell">
                              <img src={h.logo} alt={h.coin} className="coin-logo" onError={(e) => { (e.target as HTMLImageElement).src = 'https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg'; }} />
                              <div>
                                <div className="coin-name">{h.coinName}</div>
                                <div className="coin-sym">{h.coin}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="coin-name">{fmtHolding(h.totalHolding)} {h.coin}</div>
                            <div className="coin-sym">{fmt(h.totalHolding * h.currentPrice)}</div>
                          </td>
                          <td>{fmt(h.averageBuyPrice)}</td>
                          <td>{fmt(h.currentPrice)}</td>
                          <td>
                            <div className={h.stcg.gain >= 0 ? 'gain-pos' : 'gain-neg'}>{fmt(h.stcg.gain)}</div>
                            <div className="coin-sym">{fmtHolding(h.stcg.balance)} {h.coin}</div>
                          </td>
                          <td>
                            <div className={h.ltcg.gain >= 0 ? 'gain-pos' : 'gain-neg'}>{fmt(h.ltcg.gain)}</div>
                            <div className="coin-sym">{fmtHolding(h.ltcg.balance)} {h.coin}</div>
                          </td>
                          <td>{selected ? <span className="amount-sell">{fmtHolding(h.totalHolding)} {h.coin}</span> : <span className="amount-dash">-</span>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {holdings.length > 6 && (
                <button className="view-all-btn" onClick={() => setShowAll(!showAll)}>
                  {showAll ? 'View Less' : `View All ${holdings.length} Assets`}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
