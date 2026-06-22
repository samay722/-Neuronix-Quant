from vaderSentiment.vaderSentiment import (
    SentimentIntensityAnalyzer
)

analyzer = SentimentIntensityAnalyzer()


def analyze_news_sentiment(news):
    sentiments = []

    scores = []

    for article in news:
        score = analyzer.polarity_scores(
            article["title"]
        )["compound"]

        scores.append(score)

        sentiments.append({
            "title": article["title"],
            "score": score
        })

    average = (
        sum(scores) / len(scores)
        if scores
        else 0
    )

    if average > 0.2:
        label = "Bullish"
    elif average < -0.2:
        label = "Bearish"
    else:
        label = "Neutral"

    return {
        "overall_sentiment": label,
        "sentiment_score": average,
        "articles": sentiments
    }