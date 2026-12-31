import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parent.parent
VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img",
    "input", "link", "meta", "source", "track", "wbr",
}
REQUIRED_PARTS = ("html", "viewport", "h1")


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.open_tags = []
        self.errors = []
        self.links = []
        self.link_targets = set()
        self.ids = set()
        self.parts = set()
        self.title = ""
        self.feed(html)
        self.close()
        self.report_unclosed_tags()

    @property
    def line(self):
        return self.getpos()[0]

    def report(self, message):
        self.errors.append(f"line {self.line}: {message}")

    def report_unclosed_tags(self):
        self.errors += [f"line {line}: <{tag}> is never closed" for tag, line in self.open_tags]

    def is_inside(self, tag):
        return any(name == tag for name, _ in self.open_tags)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID_TAGS and self.is_inside("svg"):
            self.open_tags.pop()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag not in VOID_TAGS:
            self.open_tags.append((tag, self.line))
        self.record_part(tag, attrs)
        self.record_id(attrs)
        self.record_links(tag, attrs)
        self.check_attributes(tag, attrs)

    def record_part(self, tag, attrs):
        self.parts.add(tag)
        if tag == "meta" and attrs.get("name") == "viewport":
            self.parts.add("viewport")

    def record_id(self, attrs):
        element_id = attrs.get("id")
        if not element_id:
            return
        if element_id in self.ids:
            self.report(f"duplicate id {element_id!r}")
        self.ids.add(element_id)
        self.link_targets.add(element_id)

    def record_links(self, tag, attrs):
        if tag == "a" and attrs.get("name"):
            self.link_targets.add(attrs["name"])
        self.links += [(self.line, attrs[name]) for name in ("href", "src") if attrs.get(name)]

    def check_attributes(self, tag, attrs):
        if tag == "html" and not attrs.get("lang"):
            self.report("<html> needs a lang attribute")
        if tag == "img" and "alt" not in attrs:
            self.report("<img> needs alt text")

    def handle_endtag(self, tag):
        if self.open_tags and self.open_tags[-1][0] == tag:
            self.open_tags.pop()
        else:
            self.report(f"unexpected </{tag}>")

    def handle_data(self, data):
        if [name for name, _ in self.open_tags] == ["html", "head", "title"]:
            self.title += data


def list_files(root):
    return {"/" + path.relative_to(root).as_posix() for path in root.rglob("*") if path.is_file()}


def read_pages(root, files):
    html_files = sorted(path for path in files if path.endswith(".html"))
    return {path: Page((root / path[1:]).read_text(encoding="utf-8")) for path in html_files}


def find_missing_parts(page):
    missing = [f"missing {part}" for part in REQUIRED_PARTS if part not in page.parts]
    return missing if page.title.strip() else missing + ["missing page title"]


def resolve_target(page_path, url_path, files):
    target = "/" + unquote(urljoin(page_path, url_path)).lstrip("/")
    return target if target in files else target.rstrip("/") + "/index.html"


def is_broken_fragment(fragment, target, pages):
    if not fragment or fragment.lower() == "top" or target not in pages:
        return False
    return fragment not in pages[target].link_targets


def find_link_problem(link, page_path, files, pages):
    url = urlsplit(link)
    if url.scheme or url.netloc:
        return None
    target = resolve_target(page_path, url.path, files)
    if target not in files:
        return f"{link} does not exist"
    fragment = unquote(url.fragment.split(":~:")[0])
    if is_broken_fragment(fragment, target, pages):
        return f"nothing on the page has the id in {link}"
    return None


def find_broken_links(page_path, files, pages):
    problems = [(line, find_link_problem(link, page_path, files, pages)) for line, link in pages[page_path].links]
    return [f"line {line}: {problem}" for line, problem in problems if problem]


def check_site(root):
    files = list_files(root)
    pages = read_pages(root, files)
    problems = [] if "/index.html" in pages else ["index.html is missing"]
    for path, page in pages.items():
        errors = page.errors + find_missing_parts(page) + find_broken_links(path, files, pages)
        problems += [f"{path[1:]}: {error}" for error in errors]
    return problems, len(pages)


def main():
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT
    problems, page_count = check_site(root)
    print("\n".join(problems) or f"OK: {page_count} page(s) checked")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
