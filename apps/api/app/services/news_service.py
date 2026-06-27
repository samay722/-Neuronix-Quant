import feedparser


def get_stock_news(symbol: str):
    url = f"https://finance.yahoo.com/rss/headline?s={symbol}"

    feed = feedparser.parse(url)

    news = []

    for entry in feed.entries[:10]:
        news.append({
            "title": entry.title,
            "link": entry.link,
            "published": entry.published
        })

    return news