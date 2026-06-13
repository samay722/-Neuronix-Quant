"""
PDF Research Report Generator
Uses reportlab to generate institutional-grade PDF research reports.
"""
import io
import asyncio
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from datetime import datetime
import yfinance as yf
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm, cm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, KeepTogether
)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

from app.core.groq_client import client
from app.core.config import settings

router = APIRouter(prefix="/reports", tags=["PDF Reports"])

# ── Color Palette ─────────────────────────────────────────────────────────────
NQ_DARK    = colors.HexColor('#0a1628')
NQ_BLUE    = colors.HexColor('#0EA5E9')
NQ_PURPLE  = colors.HexColor('#8B5CF6')
NQ_GREEN   = colors.HexColor('#10B981')
NQ_WARN    = colors.HexColor('#F59E0B')
NQ_RED     = colors.HexColor('#EF4444')
NQ_GRAY    = colors.HexColor('#94A3B8')
NQ_BORDER  = colors.HexColor('#1E293B')
NQ_WHITE   = colors.white


def _fetch_stock_data(symbol: str) -> dict:
    try:
        ticker = yf.Ticker(symbol.upper())
        info = ticker.info
        fast = ticker.fast_info
        hist = ticker.history(period="1y", interval="1d")

        price = getattr(fast, "last_price", None)
        prev_close = getattr(fast, "previous_close", None)
        change_pct = round((price - prev_close) / prev_close * 100, 2) if price and prev_close else None

        # 52w range
        high_52w = info.get("fiftyTwoWeekHigh")
        low_52w  = info.get("fiftyTwoWeekLow")

        return {
            "symbol": symbol.upper(),
            "name": info.get("longName", symbol.upper()),
            "sector": info.get("sector", "N/A"),
            "industry": info.get("industry", "N/A"),
            "exchange": info.get("exchange", "N/A"),
            "price": round(price, 2) if price else None,
            "change_pct": change_pct,
            "market_cap": info.get("marketCap"),
            "pe_ratio": info.get("trailingPE"),
            "forward_pe": info.get("forwardPE"),
            "ps_ratio": info.get("priceToSalesTrailing12Months"),
            "pb_ratio": info.get("priceToBook"),
            "ev_ebitda": info.get("enterpriseToEbitda"),
            "revenue": info.get("totalRevenue"),
            "gross_margin": info.get("grossMargins"),
            "profit_margin": info.get("profitMargins"),
            "revenue_growth": info.get("revenueGrowth"),
            "earnings_growth": info.get("earningsGrowth"),
            "free_cashflow": info.get("freeCashflow"),
            "dividend_yield": info.get("dividendYield"),
            "beta": info.get("beta"),
            "high_52w": high_52w,
            "low_52w": low_52w,
            "target_price": info.get("targetMeanPrice"),
            "analyst_rating": info.get("recommendationMean"),
            "analyst_count": info.get("numberOfAnalystOpinions"),
            "description": info.get("longBusinessSummary", "N/A"),
        }
    except Exception as e:
        return {"symbol": symbol.upper(), "error": str(e)}


def _generate_ai_report(data: dict) -> dict:
    prompt = f"""You are a senior equity research analyst at a top investment bank.
Generate a comprehensive institutional research report for {data.get('name', data['symbol'])}.

Financial Data:
- Price: ${data.get('price')} ({data.get('change_pct')}% today)
- Market Cap: ${data.get('market_cap', 0) / 1e9:.1f}B
- P/E: {data.get('pe_ratio')} | Forward P/E: {data.get('forward_pe')}
- Revenue Growth: {round((data.get('revenue_growth') or 0) * 100, 1)}%
- Profit Margin: {round((data.get('profit_margin') or 0) * 100, 1)}%
- Beta: {data.get('beta')}
- 52W Range: ${data.get('low_52w')} - ${data.get('high_52w')}
- Analyst Target: ${data.get('target_price')}
- Sector: {data.get('sector')} | Industry: {data.get('industry')}

Business Description: {data.get('description', '')[:400]}

Provide a detailed research report as a JSON object ONLY (no markdown):
{{
  "rating": "BUY" or "HOLD" or "SELL",
  "price_target": <number>,
  "upside_pct": <number>,
  "investment_thesis": "3-4 sentence core thesis",
  "bull_case": "2-3 sentences on upside scenario",
  "bear_case": "2-3 sentences on downside risks",
  "catalysts": ["catalyst 1", "catalyst 2", "catalyst 3"],
  "risks": ["risk 1", "risk 2", "risk 3"],
  "valuation_summary": "2 sentences on valuation",
  "technical_outlook": "2 sentences on technical setup",
  "conclusion": "2-3 sentence final recommendation"
}}"""

    try:
        resp = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=800,
            temperature=0.3,
        )
        import json
        return json.loads(resp.choices[0].message.content.strip())
    except Exception:
        return {
            "rating": "HOLD",
            "price_target": data.get("target_price") or data.get("price"),
            "upside_pct": 0,
            "investment_thesis": "AI analysis temporarily unavailable.",
            "bull_case": "See financial data above.",
            "bear_case": "Review market conditions.",
            "catalysts": ["Earnings results", "Market expansion", "Product launches"],
            "risks": ["Market volatility", "Competitive pressure", "Macro headwinds"],
            "valuation_summary": "Analysis pending.",
            "technical_outlook": "Monitor price action.",
            "conclusion": "Consult a financial advisor for personalized advice.",
        }


def _build_pdf(symbol: str, stock_data: dict, ai: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=20*mm,
        leftMargin=20*mm,
        topMargin=20*mm,
        bottomMargin=20*mm,
    )

    styles = getSampleStyleSheet()
    story = []

    # ── Custom Styles ─────────────────────────────────────────────
    def style(name, **kw):
        return ParagraphStyle(name, parent=styles['Normal'], **kw)

    header_style  = style('Header',  fontName='Helvetica-Bold', fontSize=22, textColor=NQ_WHITE, spaceAfter=4)
    sub_style     = style('Sub',     fontName='Helvetica',      fontSize=10, textColor=NQ_GRAY,  spaceAfter=2)
    rating_style  = style('Rating',  fontName='Helvetica-Bold', fontSize=28, textColor=NQ_GREEN if ai['rating'] == 'BUY' else (NQ_RED if ai['rating'] == 'SELL' else NQ_WARN))
    section_style = style('Section', fontName='Helvetica-Bold', fontSize=12, textColor=NQ_BLUE,  spaceBefore=12, spaceAfter=4)
    body_style    = style('Body',    fontName='Helvetica',      fontSize=9,  textColor=colors.HexColor('#CBD5E1'), leading=14, spaceAfter=6)
    label_style   = style('Label',   fontName='Helvetica-Bold', fontSize=8,  textColor=NQ_GRAY, spaceAfter=1)

    # ── Dark Header Banner ────────────────────────────────────────
    header_table = Table(
        [[
            Paragraph(f"NEURONIX QUANT", style('BrandTop', fontName='Helvetica-Bold', fontSize=8, textColor=NQ_BLUE, spaceAfter=0)),
            Paragraph(f"EQUITY RESEARCH", style('BrandRight', fontName='Helvetica-Bold', fontSize=8, textColor=NQ_GRAY, spaceAfter=0, alignment=TA_RIGHT)),
        ]],
        colWidths=['50%', '50%'],
    )
    header_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), NQ_DARK),
        ('TOPPADDING',    (0,0),(-1,-1), 8),
        ('BOTTOMPADDING', (0,0),(-1,-1), 8),
        ('LEFTPADDING',   (0,0),(-1,-1), 10),
        ('RIGHTPADDING',  (0,0),(-1,-1), 10),
        ('ROUNDEDCORNERS', [6]),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 6))
    story.append(HRFlowable(width="100%", thickness=1, color=NQ_BORDER, spaceAfter=8))

    # ── Stock Name + Rating ───────────────────────────────────────
    name_rating = Table(
        [[
            [
                Paragraph(f"{stock_data.get('name', symbol)}", style('SN', fontName='Helvetica-Bold', fontSize=18, textColor=colors.white)),
                Paragraph(f"{symbol} · {stock_data.get('exchange','')}", style('ST', fontName='Helvetica', fontSize=9, textColor=NQ_GRAY)),
                Paragraph(f"{stock_data.get('sector','')} | {stock_data.get('industry','')}", style('SI', fontName='Helvetica', fontSize=8, textColor=NQ_GRAY)),
            ],
            [
                Paragraph(ai['rating'], rating_style),
                Paragraph(f"PT: ${ai.get('price_target','—')}  |  Upside: {ai.get('upside_pct','—')}%",
                    style('RA', fontName='Helvetica', fontSize=9, textColor=NQ_GRAY, alignment=TA_RIGHT)),
            ]
        ]],
        colWidths=['60%', '40%'],
    )
    name_rating.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('ALIGN', (1,0), (1,-1), 'RIGHT'),
    ]))
    story.append(name_rating)
    story.append(Spacer(1, 6))
    story.append(HRFlowable(width="100%", thickness=0.5, color=NQ_BORDER, spaceAfter=10))

    # ── Key Metrics Grid ──────────────────────────────────────────
    def fmt_num(val, prefix='', suffix='', divisor=1, decimals=1):
        if val is None: return 'N/A'
        return f"{prefix}{val/divisor:.{decimals}f}{suffix}"

    metrics = [
        ['Price', fmt_num(stock_data.get('price'), '$', '', 1, 2),
         'Market Cap', fmt_num(stock_data.get('market_cap'), '$', 'B', 1e9)],
        ['P/E Ratio', fmt_num(stock_data.get('pe_ratio'), '', 'x', 1, 1),
         'Fwd P/E', fmt_num(stock_data.get('forward_pe'), '', 'x', 1, 1)],
        ['Revenue Growth', fmt_num((stock_data.get('revenue_growth') or 0)*100, '', '%', 1, 1),
         'Profit Margin', fmt_num((stock_data.get('profit_margin') or 0)*100, '', '%', 1, 1)],
        ['Beta', fmt_num(stock_data.get('beta'), '', 'x', 1, 2),
         'Div Yield', fmt_num((stock_data.get('dividend_yield') or 0)*100, '', '%', 1, 2)],
        ['52W High', fmt_num(stock_data.get('high_52w'), '$', '', 1, 2),
         '52W Low', fmt_num(stock_data.get('low_52w'), '$', '', 1, 2)],
        ['Analyst Target', fmt_num(stock_data.get('target_price'), '$', '', 1, 2),
         'Today', fmt_num(stock_data.get('change_pct'), '', '%', 1, 2)],
    ]

    styled_metrics = []
    for row in metrics:
        styled_metrics.append([
            Paragraph(str(row[0]), label_style),
            Paragraph(str(row[1]), style('MV', fontName='Helvetica-Bold', fontSize=10, textColor=colors.white)),
            Paragraph(str(row[2]), label_style),
            Paragraph(str(row[3]), style('MV', fontName='Helvetica-Bold', fontSize=10, textColor=colors.white)),
        ])

    metrics_table = Table(styled_metrics, colWidths=['25%','25%','25%','25%'])
    metrics_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), NQ_BORDER),
        ('ROWBACKGROUNDS', (0,0), (-1,-1), [colors.HexColor('#1E293B'), colors.HexColor('#162032')]),
        ('TOPPADDING',    (0,0),(-1,-1), 5),
        ('BOTTOMPADDING', (0,0),(-1,-1), 5),
        ('LEFTPADDING',   (0,0),(-1,-1), 8),
        ('RIGHTPADDING',  (0,0),(-1,-1), 8),
        ('LINEBELOW', (0,0),(-1,-2), 0.3, colors.HexColor('#2D3748')),
    ]))
    story.append(metrics_table)
    story.append(Spacer(1, 12))

    # ── Sections ─────────────────────────────────────────────────
    def add_section(title, content):
        story.append(Paragraph(title, section_style))
        story.append(HRFlowable(width="100%", thickness=0.3, color=NQ_BLUE, spaceAfter=4))
        if isinstance(content, list):
            for item in content:
                story.append(Paragraph(f"• {item}", body_style))
        else:
            story.append(Paragraph(content, body_style))
        story.append(Spacer(1, 6))

    add_section("Investment Thesis", ai.get('investment_thesis', ''))
    add_section("Bull Case", ai.get('bull_case', ''))
    add_section("Bear Case / Key Risks", ai.get('bear_case', ''))
    add_section("Catalysts", ai.get('catalysts', []))
    add_section("Risk Factors", ai.get('risks', []))
    add_section("Valuation", ai.get('valuation_summary', ''))
    add_section("Technical Outlook", ai.get('technical_outlook', ''))
    add_section("Conclusion & Recommendation", ai.get('conclusion', ''))

    # ── Business Description ──────────────────────────────────────
    desc = stock_data.get('description', '')
    if desc and desc != 'N/A':
        story.append(Paragraph("Business Overview", section_style))
        story.append(HRFlowable(width="100%", thickness=0.3, color=NQ_BLUE, spaceAfter=4))
        story.append(Paragraph(desc[:800] + ("..." if len(desc) > 800 else ""), body_style))
        story.append(Spacer(1, 6))

    # ── Disclaimer ───────────────────────────────────────────────
    story.append(HRFlowable(width="100%", thickness=0.5, color=NQ_BORDER, spaceBefore=12, spaceAfter=4))
    story.append(Paragraph(
        f"Generated by Neuronix Quant AI · {datetime.utcnow().strftime('%B %d, %Y at %H:%M UTC')} · "
        "This report is for informational purposes only and does not constitute financial advice. "
        "Past performance is not indicative of future results. All investments carry risk.",
        style('Disclaimer', fontName='Helvetica', fontSize=7, textColor=NQ_GRAY)
    ))

    # ── Build ─────────────────────────────────────────────────────
    def on_page(canvas, doc):
        canvas.saveState()
        canvas.setFillColor(NQ_DARK)
        canvas.rect(0, 0, A4[0], A4[1], fill=1, stroke=0)
        canvas.restoreState()

    doc.build(story, onFirstPage=on_page, onLaterPages=on_page)
    buffer.seek(0)
    return buffer.read()


def _generate_full_report(symbol: str) -> bytes:
    stock_data = _fetch_stock_data(symbol)
    ai = _generate_ai_report(stock_data)
    return _build_pdf(symbol, stock_data, ai)


@router.get("/{symbol}/pdf")
async def download_stock_report(symbol: str):
    """
    Generate and download a full institutional PDF research report for a stock.
    Dark-themed, AI-powered, with financials, ratings, catalysts, and risks.
    """
    pdf_bytes = await asyncio.to_thread(_generate_full_report, symbol.upper())

    filename = f"Neuronix_Research_{symbol.upper()}_{datetime.utcnow().strftime('%Y%m%d')}.pdf"
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
