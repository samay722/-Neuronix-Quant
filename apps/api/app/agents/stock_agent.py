from app.services.research_report import (
    generate_report
)


def run(symbol):
    return generate_report(symbol)