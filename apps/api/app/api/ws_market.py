"""
WebSocket Real-Time Market Feed
Supports multi-symbol subscriptions and live price streaming using yfinance.
"""
import asyncio
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import yfinance as yf
from datetime import datetime

router = APIRouter()


class ConnectionManager:
    """Manages active WebSocket connections and their symbol subscriptions."""

    def __init__(self):
        self.active_connections: dict[WebSocket, set[str]] = {}

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections[websocket] = set()

    def disconnect(self, websocket: WebSocket):
        self.active_connections.pop(websocket, None)

    def subscribe(self, websocket: WebSocket, symbols: list[str]):
        if websocket in self.active_connections:
            self.active_connections[websocket].update(
                [s.upper() for s in symbols]
            )

    def unsubscribe(self, websocket: WebSocket, symbols: list[str]):
        if websocket in self.active_connections:
            self.active_connections[websocket].difference_update(
                [s.upper() for s in symbols]
            )

    def get_subscriptions(self, websocket: WebSocket) -> set[str]:
        return self.active_connections.get(websocket, set())


manager = ConnectionManager()


def fetch_live_quotes(symbols: list[str]) -> list[dict]:
    """Fetch live quotes for given symbols using yfinance."""
    if not symbols:
        return []

    results = []
    for symbol in symbols:
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.fast_info
            price = getattr(info, "last_price", None)
            prev_close = getattr(info, "previous_close", None)

            change = None
            change_pct = None
            if price and prev_close and prev_close > 0:
                change = round(price - prev_close, 4)
                change_pct = round((change / prev_close) * 100, 4)

            results.append({
                "symbol": symbol,
                "price": round(price, 4) if price else None,
                "change": change,
                "change_pct": change_pct,
                "timestamp": datetime.utcnow().isoformat(),
            })
        except Exception as e:
            results.append({
                "symbol": symbol,
                "error": str(e),
                "timestamp": datetime.utcnow().isoformat(),
            })

    return results


@router.websocket("/ws/market")
async def market_feed(websocket: WebSocket):
    """
    WebSocket endpoint for real-time market data.

    Protocol:
        Client → Server:
            {"action": "subscribe",   "symbols": ["AAPL", "NVDA"]}
            {"action": "unsubscribe", "symbols": ["AAPL"]}
            {"action": "ping"}

        Server → Client (every 5 seconds):
            {"type": "quotes", "data": [...], "timestamp": "..."}
    """
    await manager.connect(websocket)

    try:
        # Send connection confirmation
        await websocket.send_json({
            "type": "connected",
            "message": "Neuronix Quant Real-Time Feed",
            "timestamp": datetime.utcnow().isoformat(),
        })

        # Start background streaming task
        stream_task = asyncio.create_task(_stream_quotes(websocket))

        # Listen for client commands
        while True:
            try:
                raw = await asyncio.wait_for(websocket.receive_text(), timeout=1.0)
                message = json.loads(raw)
                action = message.get("action")

                if action == "subscribe":
                    symbols = message.get("symbols", [])
                    manager.subscribe(websocket, symbols)
                    await websocket.send_json({
                        "type": "subscribed",
                        "symbols": list(manager.get_subscriptions(websocket)),
                    })

                elif action == "unsubscribe":
                    symbols = message.get("symbols", [])
                    manager.unsubscribe(websocket, symbols)
                    await websocket.send_json({
                        "type": "unsubscribed",
                        "symbols": list(manager.get_subscriptions(websocket)),
                    })

                elif action == "ping":
                    await websocket.send_json({"type": "pong"})

            except asyncio.TimeoutError:
                pass  # No message received, continue loop

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    finally:
        stream_task.cancel()
        manager.disconnect(websocket)


async def _stream_quotes(websocket: WebSocket):
    """Background task that pushes live quotes every 5 seconds."""
    while True:
        await asyncio.sleep(5)
        symbols = list(manager.get_subscriptions(websocket))
        if not symbols:
            continue
        try:
            quotes = await asyncio.to_thread(fetch_live_quotes, symbols)
            await websocket.send_json({
                "type": "quotes",
                "data": quotes,
                "timestamp": datetime.utcnow().isoformat(),
            })
        except Exception:
            break