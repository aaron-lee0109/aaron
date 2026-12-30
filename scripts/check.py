"""Check every HTML page: basic structure, balanced tags, alt text and local links."""
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parent.parent
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.open, self.errors, self.links = [], [], []
        self.ids, self.anchors, self.seen, self.title = set(), set(), set(), ""
        self.feed(text)
        self.close()
        self.errors += [f"line {line}: <{tag}> is never closed" for tag, line in self.open]

    def error_here(self, message):
        self.errors.append(f"line {self.getpos()[0]}: {message}")

    def handle_startendtag(self, tag, attrs):
        # <path/> closes itself inside an SVG; elsewhere HTML ignores the slash
        self.handle_starttag(tag, attrs)
        if tag not in VOID and any(name == "svg" for name, _ in self.open):
            self.open.pop()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.seen.add(tag)
        if tag not in VOID:
            self.open.append((tag, self.getpos()[0]))
        if tag == "html" and not attrs.get("lang"):
            self.error_here("<html> needs a lang attribute")
        if tag == "meta" and attrs.get("name") == "viewport":
            self.seen.add("viewport")
        if tag == "img" and "alt" not in attrs:
            self.error_here("<img> needs alt text")
        if attrs.get("id"):
            if attrs["id"] in self.ids:
                self.error_here(f"duplicate id {attrs['id']!r}")
            self.ids.add(attrs["id"])
        if tag == "a" and attrs.get("name"):
            self.anchors.add(attrs["name"])
        self.links += [(self.getpos()[0], attrs[a]) for a in ("href", "src") if attrs.get(a)]

    def handle_endtag(self, tag):
        if self.open and self.open[-1][0] == tag:
            self.open.pop()
        else:
            self.error_here(f"unexpected </{tag}>")

    def handle_data(self, data):
        if self.open and [name for name, _ in self.open] == ["html", "head", "title"]:
            self.title += data


def check(root):
    # Compare names as strings: macOS ignores upper/lower case in filenames, GitHub Pages doesn't
    files = {"/" + p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
    pages = {f: Page((root / f[1:]).read_text(encoding="utf-8")) for f in sorted(files) if f.endswith(".html")}
    problems = [] if "/index.html" in pages else ["index.html is missing"]
    for path, page in pages.items():
        errors = list(page.errors)
        errors += [f"missing {tag}" for tag in ("html", "viewport", "h1") if tag not in page.seen]
        if not page.title.strip():
            errors.append("missing page title")
        for line, link in page.links:
            url = urlsplit(link)
            if url.scheme or url.netloc:
                continue  # external link
            # urljoin follows browser rules, so ".." stops at the top of the site
            target = "/" + unquote(urljoin(path, url.path)).lstrip("/")
            if target not in files:
                target = target.rstrip("/") + "/index.html"
            fragment = unquote(url.fragment.split(":~:")[0])  # drop any text-highlight part
            if target not in files:
                errors.append(f"line {line}: {link} does not exist")
            elif fragment and fragment.lower() != "top" and target in pages \
                    and fragment not in pages[target].ids | pages[target].anchors:
                errors.append(f"line {line}: nothing on the page has the id in {link}")
        problems += [f"{path[1:]}: {e}" for e in errors]
    return problems, len(pages)


if __name__ == "__main__":
    found, count = check(Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT)
    print("\n".join(found) if found else f"OK: {count} page(s) checked")
    sys.exit(1 if found else 0)
