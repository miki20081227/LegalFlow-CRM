---
name: webcrawl-anything
description: Crawl, search, and extract structured evidence from any website, SPA, PDF, Office file, YouTube video, GitHub repo, ArXiv paper, shopping offer, travel fare, or CVE advisory.
---

# Webcrawl Anything — Agent Investigation Workflow

Use **Webcrawl Anything** (`webcrawl` CLI or `webcrawl` MCP tools) whenever you need live web search, anti-bot page scraping, document/video parsing, or structured vertical extraction with provenance.

## 1. Choose the Right Tool or Target

1. **Structured Search (`web_search` / `webcrawl search`)**:
   - Pass `category` when the query belongs to a vertical:
     - `shopping`: Multi-retailer product prices, stock availability, ratings, shipping.
     - `flights`: IATA routes, fares, airlines, stops, cabin class.
     - `hotels`: Nightly rates, star ratings, guest reviews, amenities.
     - `real-estate`: Property listings (`subcategory: "buy" | "rent" | "sold"`).
     - `business`: Local businesses, clinics, phone numbers, hours, ratings.
     - `security`: CVE / GHSA records with CVSS scores, CWEs, affected/fixed versions, and CISA KEV status.
     - `academic`: ArXiv and research papers.
     - `tech` / `news` / `general`: General and developer search.
2. **Page & Developer Target Inspection (`web_read` / `webcrawl scrape <url>`)**:
   - Works on any website, client-rendered SPA, GitHub repository/issue/release, ArXiv abstract page, or `llms.txt` manifest.
3. **Binary Documents & Media (`web_parse` / `webcrawl scrape <pdf-or-youtube-url>`)**:
   - Reads PDFs (native text + automatic OCR on scanned pages), Word (`.docx`), Excel (`.xlsx`), PowerPoint (`.pptx`), and YouTube URLs (timestamped transcripts).
4. **Site Discovery & Multi-Page Crawl (`web_map` & `web_crawl`)**:
   - Always run `web_map` first on unfamiliar domains to inspect available URLs before running `web_crawl` (capped at 25 pages).
5. **Scheduled Web Monitors (`web_monitor` / `webcrawl monitor`)**:
   - Watch a single page (`page`), a list of URLs (`urls`), or a whole website section (`site`) on a schedule with natural-language `watch_for` goals, trigger `condition` rules (e.g. `price < 50`, `content contains "In Stock"`, `added_urls_count > 0`), and email or webhook alerts.

## 2. Verify Evidence & Provenance

- Check the returned `evidence` block (`targetId`, `tier`, `contentHash`, `matchedSignals`, `limitations`) before stating claims as fact.
- If `limitations` notes that a page was a client-rendered shell or blocked by a challenge in static mode, escalate to stealth browser or `webcrawl.app` cloud (`webcrawl login`).
