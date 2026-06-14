import random
from datetime import datetime, timedelta

def get_simulated_insider_trades(trade_type="congress", limit=50):
    """
    Generates simulated insider trading data (Congress or Corporate).
    Real data requires a paid API like Quiver Quantitative or Benzinga.
    """
    symbols = ['AAPL', 'MSFT', 'NVDA', 'TSLA', 'META', 'AMZN', 'GOOGL', 'PLTR', 'AMD', 'JPM']
    
    congress_names = ['Nancy Pelosi', 'Tommy Tuberville', 'Ro Khanna', 'Dan Crenshaw', 'Mitch McConnell', 'Mark Kelly']
    corporate_names = ['Tim Cook', 'Jensen Huang', 'Elon Musk', 'Mark Zuckerberg', 'Satya Nadella', 'Andy Jassy']
    
    names = congress_names if trade_type == "congress" else corporate_names
    
    trades = []
    now = datetime.now()
    
    for i in range(limit):
        symbol = random.choice(symbols)
        name = random.choice(names)
        is_buy = random.choice([True, True, False])  # Slightly more buys
        amount_min = random.choice([10000, 50000, 100000, 500000])
        amount_max = amount_min * random.choice([2, 5])
        
        days_ago = random.randint(1, 30)
        trade_date = (now - timedelta(days=days_ago)).strftime('%Y-%m-%d')
        report_date = (now - timedelta(days=days_ago - random.randint(1, 5))).strftime('%Y-%m-%d')
        
        trades.append({
            "id": f"{trade_type}-{i}",
            "symbol": symbol,
            "name": name,
            "party": random.choice(["Democrat", "Republican"]) if trade_type == "congress" else "Corporate Insider",
            "position": "Senator" if trade_type == "congress" else "CEO / Director",
            "type": "BUY" if is_buy else "SELL",
            "amount_range": f"${amount_min:,.0f} - ${amount_max:,.0f}",
            "trade_date": trade_date,
            "report_date": report_date,
            "price": round(random.uniform(50, 500), 2),
            "shares": random.randint(100, 10000)
        })
        
    # Sort by recent trade date
    trades.sort(key=lambda x: x['trade_date'], reverse=True)
    return trades
