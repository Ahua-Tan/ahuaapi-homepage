"""Build an assistant index from the published Ahua API documentation."""

import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

BASE = "https://api.ahua.live/ahuaapi-doc/"
SITE = urlsplit(BASE)
BLOCKS = {"p", "div", "ul", "ol", "li", "tr", "pre", "br", "blockquote", "table"}
HEADINGS = {"h1", "h2", "h3", "h4"}


def page_url(page, value):
    url = urlsplit(urljoin(page, value))
    if url.scheme == SITE.scheme and url.netloc == SITE.netloc and url.path.startswith(SITE.path) and url.path.endswith(".html"):
        return url._replace(query="", fragment="").geturl()
    return None


class DocPage(HTMLParser):
    def __init__(self, url):
        super().__init__()
        self.url = url
        self.links = set()
        self.title = []
        self.in_title = False
        self.in_main = False
        self.heading = False
        self.hidden = 0
        self.sections = []
        self.current = {"anchor": "", "heading": [], "body": []}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a" and (link := page_url(self.url, attrs.get("href", ""))):
            self.links.add(link)
        if tag == "title":
            self.in_title = True
        if tag == "main":
            self.in_main = True
        if not self.in_main:
            return
        if tag in {"script", "style", "button"}:
            self.hidden += 1
        if self.hidden:
            return
        if tag in HEADINGS:
            self.sections.append(self.current)
            self.current = {"anchor": attrs.get("id", ""), "heading": [], "body": []}
            self.heading = True
        if tag in BLOCKS:
            self.current["body"].append("\n")
        if tag in {"td", "th"}:
            self.current["body"].append(" | ")

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "main":
            self.in_main = False
        if self.hidden and tag in {"script", "style", "button"}:
            self.hidden -= 1
        if tag in HEADINGS:
            self.heading = False
        if self.in_main and not self.hidden and tag in BLOCKS:
            self.current["body"].append("\n")

    def handle_data(self, data):
        if self.in_title:
            self.title.append(data)
        if self.in_main and not self.hidden and not (self.heading and data.strip() in {"#", "​"}):
            self.current["heading" if self.heading else "body"].append(data)

    def records(self, url):
        title = "".join(self.title).split(" | ")[0].strip()
        for section in [*self.sections, self.current]:
            text = "".join(section["body"])
            text = "\n".join(line.strip() for line in text.splitlines() if line.strip())
            if not text:
                continue
            heading = "".join(section["heading"]).strip(" ​")
            href = url + ("#" + section["anchor"] if section["anchor"] else "")
            for offset in range(0, len(text), 1500):
                start = max(0, offset - 150) if offset else 0
                yield {"title": " · ".join(dict.fromkeys(filter(None, (title, heading)))), "url": href, "text": text[start:offset + 1500]}


def load(url):
    request = Request(url, headers={"User-Agent": "AhuaHomepageDocs/1.0"})
    with urlopen(request, timeout=20) as response:
        if response.geturl() != url:
            raise ValueError(f"Unexpected redirect for {url}")
        raw = response.read(1_000_001)
        if len(raw) > 1_000_000:
            raise ValueError(f"Document too large: {url}")
    doc = DocPage(url)
    doc.feed(raw.decode("utf-8"))
    doc.close()
    return doc


def main():
    pending = load(BASE).links
    visited = set()
    indexed = set()
    records = []
    while pending:
        url = min(pending)
        pending.remove(url)
        if url in visited:
            continue
        if len(visited) >= 40:
            raise ValueError("Documentation crawl exceeded 40 pages")
        visited.add(url)
        try:
            page = load(url)
        except HTTPError as error:
            if error.code != 404:
                raise
            print(f"Skipping missing documentation page: {url}")
            continue
        sections = list(page.records(url))
        if not sections:
            raise ValueError(f"Document has no readable content: {url}")
        indexed.add(url)
        records.extend(sections)
        pending.update(page.links - visited)
    required = {urljoin(BASE, path) for path in ("guide/quick-start.html", "api/openai-compatible.html", "support/troubleshooting.html")}
    if missing := required - indexed:
        raise ValueError(f"Missing required documentation: {sorted(missing)}")
    output = Path(__file__).with_name("docs.generated.json")
    output.write_text(json.dumps(records, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Indexed {len(records)} sections from {len(indexed)} documentation pages")


if __name__ == "__main__":
    main()
