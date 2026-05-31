from sqlalchemy.orm import Session
from app.models.trade import Trade
from collections import defaultdict


def add_trade(
    db: Session,
    user_id: int,
    symbol: str,
    action: str,
    quantity: float,
    price: float,
    fees: float = 0.0,
    notes: str = None,
    sector: str = None,
    strategy: str = None
) -> Trade:
    
    trade = Trade(
        user_id=user_id,
        symbol=symbol.upper(),
        action=action.lower(),
        quantity=quantity,
        price=price,
        fees=fees,
        notes=notes,
        sector=sector,
        strategy=strategy
    )
    db.add(trade)
    db.commit()
    db.refresh(trade)
    return trade


def get_trades(db: Session, user_id: int, symbol: str = None) -> list:

    query = db.query(Trade).filter(Trade.user_id == user_id)
    if symbol:
        query = query.filter(Trade.symbol == symbol.upper())
    return query.order_by(Trade.created_at.desc()).all()


def delete_trade(db: Session, trade_id: int, user_id: int) -> bool:
    """Delete a specific trade"""
    trade = db.query(Trade).filter(
        Trade.id == trade_id,
        Trade.user_id == user_id
    ).first()
    if trade:
        db.delete(trade)
        db.commit()
        return True
    return False


def get_trade_analytics(db: Session, user_id: int) -> dict:
    
    trades = db.query(Trade).filter(Trade.user_id == user_id).all()

    if not trades:
        return {
            "total_trades": 0,
            "buy_trades": 0,
            "sell_trades": 0,
            "total_invested": 0.0,
            "total_realized_pnl": 0.0,
            "win_rate": 0.0,
            "avg_trade_size": 0.0,
            "most_traded_symbol": None,
            "strategy_breakdown": {},
            "symbol_pnl": []
        }

    buy_trades = [t for t in trades if t.action == "buy"]
    sell_trades = [t for t in trades if t.action == "sell"]

    total_invested = sum(t.quantity * t.price + t.fees for t in buy_trades)
    avg_trade_size = total_invested / len(buy_trades) if buy_trades else 0.0

    symbol_trades = defaultdict(lambda: {"buys": [], "sells": [], "realized_pnl": 0.0})

    for t in trades:
        if t.action == "buy":
            symbol_trades[t.symbol]["buys"].append({
                "quantity": t.quantity, "price": t.price, "fees": t.fees
            })
        else:
            symbol_trades[t.symbol]["sells"].append({
                "quantity": t.quantity, "price": t.price, "fees": t.fees
            })

    total_realized_pnl = 0.0
    winning_trades = 0
    symbol_pnl = []

    for symbol, data in symbol_trades.items():
        buy_queue = list(data["buys"])  # FIFO queue
        symbol_pnl_total = 0.0

        for sell in data["sells"]:
            sell_qty = sell["quantity"]
            sell_revenue = sell_qty * sell["price"] - sell["fees"]
            cost_basis = 0.0

            remaining_sell = sell_qty
            for buy in buy_queue:
                if remaining_sell <= 0:
                    break
                match_qty = min(remaining_sell, buy["quantity"])
                cost_basis += match_qty * buy["price"] + (buy["fees"] * match_qty / buy["quantity"])
                buy["quantity"] -= match_qty
                remaining_sell -= match_qty

            trade_pnl = sell_revenue - cost_basis
            symbol_pnl_total += trade_pnl
            total_realized_pnl += trade_pnl
            if trade_pnl > 0:
                winning_trades += 1

        symbol_pnl.append({"symbol": symbol, "realized_pnl": round(symbol_pnl_total, 2)})

    win_rate = (winning_trades / len(sell_trades) * 100) if sell_trades else 0.0

    # Most traded symbol
    symbol_count = defaultdict(int)
    for t in trades:
        symbol_count[t.symbol] += 1
    most_traded = max(symbol_count, key=symbol_count.get) if symbol_count else None

    # Strategy breakdown
    strategy_count = defaultdict(int)
    for t in buy_trades:
        if t.strategy:
            strategy_count[t.strategy] += 1

    # Sort symbol PnL by absolute value
    symbol_pnl.sort(key=lambda x: abs(x["realized_pnl"]), reverse=True)

    return {
        "total_trades": len(trades),
        "buy_trades": len(buy_trades),
        "sell_trades": len(sell_trades),
        "total_invested": round(total_invested, 2),
        "total_realized_pnl": round(total_realized_pnl, 2),
        "win_rate": round(win_rate, 1),
        "avg_trade_size": round(avg_trade_size, 2),
        "most_traded_symbol": most_traded,
        "strategy_breakdown": dict(strategy_count),
        "symbol_pnl": symbol_pnl[:10]
    }
