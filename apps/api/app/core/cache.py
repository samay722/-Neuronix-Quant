"""
Simple in-memory TTL cache for API response memoization.
Avoids hammering Groq/yfinance on every request.
"""
import time
import functools
from typing import Any, Callable

_cache: dict[str, tuple[Any, float]] = {}


def get_cached(key: str, ttl: int = 60) -> Any:
    """Return cached value if not expired, else None."""
    entry = _cache.get(key)
    if entry and (time.time() - entry[1]) < ttl:
        return entry[0]
    return None


def set_cached(key: str, value: Any) -> None:
    """Store a value in the cache with current timestamp."""
    _cache[key] = (value, time.time())


def clear_cache(key: str | None = None) -> None:
    """Clear a specific key or the whole cache."""
    if key:
        _cache.pop(key, None)
    else:
        _cache.clear()


def cached(key_prefix: str, ttl: int = 60):
    """
    Decorator for caching async endpoint results.

    Usage:
        @cached("market_summary", ttl=300)
        async def get_market_summary():
            ...
    """
    def decorator(fn: Callable):
        @functools.wraps(fn)
        async def wrapper(*args, **kwargs):
            # Build a unique cache key from prefix + stringified args
            key = key_prefix
            if args:
                key += "_" + "_".join(str(a) for a in args if isinstance(a, (str, int, float)))
            if kwargs:
                key += "_" + "_".join(f"{k}={v}" for k, v in kwargs.items()
                                       if isinstance(v, (str, int, float)))

            result = get_cached(key, ttl)
            if result is not None:
                return result

            result = await fn(*args, **kwargs)
            set_cached(key, result)
            return result
        return wrapper
    return decorator
