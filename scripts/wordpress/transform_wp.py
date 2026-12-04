"""Turn WordPress post_content (classic editor + Enfold shortcodes) into clean HTML.

Reads content-export/{posts,pages,media}.json written by extract_wp.py and adds
an `html` field to every locale. Images become
<img data-wp-file="2019/03/photo.jpg" alt="..."> so the importer can swap in
Payload media. Shortcodes with no static equivalent (forms, shop, blog lists,
maps, countdowns) are dropped and listed in content-export/dropped.json.

Usage: python3 transform_wp.py [--dir content-export] [--db wp --user wp --password wp]
       (DB access is only used to resolve gallery attachment ids to files)
"""
import argparse
import html as htmllib
import json
import os
import re
from collections import Counter, defaultdict
from urllib.parse import unquote, urlparse, parse_qs

SITE_RE = r"(?:https?:)?//(?:www\.)?hcalumni\.sg"
UPLOAD_RE = re.compile(SITE_RE + r"/wp-content/uploads/([^\s\"'\]\)<>?#]+)", re.I)
SIZE_RE = re.compile(r"-\d+x\d+(\.[a-z0-9]+)$", re.I)

DROP = {"gravityform", "woocommerce_cart", "woocommerce_checkout", "woocommerce_my_account",
        "tribe_events", "av_blog", "av_magazine", "av_sidebar", "av_events_countdown",
        "av_google_map", "av_gmap_location", "av_animated_numbers", "av_codeblock", "embed"}

BLOCK_TAGS = ("p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "table", "thead",
              "tbody", "tr", "td", "th", "blockquote", "pre", "hr", "figure", "figcaption", "img")


def attrs(s):
    out = {}
    for m in re.finditer(r"([\w-]+)=(?:'([^']*)'|\"([^\"]*)\"|(\S+))", s or ""):
        out[m.group(1)] = m.group(2) if m.group(2) is not None else (m.group(3) if m.group(3) is not None else m.group(4))
    return out


class Converter:
    def __init__(self, file_to_att, att_files, att_alt):
        self.file_to_att = file_to_att  # "2019/03/a.jpg" -> wp attachment id
        self.att_files = att_files      # id -> file
        self.att_alt = att_alt
        self.dropped = Counter()
        self.unresolved = Counter()

    # ---- helpers --------------------------------------------------------
    def resolve(self, rel):
        rel = unquote(rel)
        for cand in (rel, SIZE_RE.sub(r"\1", rel)):
            if cand in self.file_to_att:
                return cand
            scaled = re.sub(r"(\.[a-z0-9]+)$", r"-scaled\1", cand, flags=re.I)
            if scaled in self.file_to_att:
                return scaled
        return SIZE_RE.sub(r"\1", rel)

    def img(self, file, alt=""):
        return f'<img data-wp-file="{htmllib.escape(file, quote=True)}" alt="{htmllib.escape(alt or "", quote=True)}">'

    def img_from_src(self, src, alt=""):
        m = UPLOAD_RE.search(src or "")
        if not m:
            return ""
        return self.img(self.resolve(m.group(1)), alt)

    def img_from_id(self, att_id, alt=""):
        f = self.att_files.get(int(att_id)) if str(att_id).isdigit() else None
        if not f:
            self.unresolved[f"attachment:{att_id}"] += 1
            return ""
        return self.img(f, alt or self.att_alt.get(int(att_id), ""))

    # ---- shortcodes -----------------------------------------------------
    def shortcodes(self, s):
        # paired shortcodes with special meaning, innermost first
        def caption(m):
            inner = m.group(2)
            imgs = re.findall(r"<img[^>]*>", inner)
            text = re.sub(r"<a[^>]*>\s*(<img[^>]*>)\s*</a>", "", inner)
            text = re.sub(r"<img[^>]*>", "", text).strip()
            return "".join(imgs) + (f"<p><em>{text}</em></p>" if text else "")
        s = re.sub(r"\[caption([^\]]*)\](.*?)\[/caption\]", caption, s, flags=re.S)

        def heading(m):
            a = attrs(m.group(1))
            tag = a.get("tag", "h2") if re.fullmatch(r"h[1-6]", a.get("tag", "h2")) else "h2"
            text = a.get("heading", "").strip()
            sub = (m.group(2) or "").strip()
            return (f"<{tag}>{text}</{tag}>" if text else "") + (f"<p>{sub}</p>" if sub else "")
        s = re.sub(r"\[av_heading([^\]]*)\](.*?)\[/av_heading\]", heading, s, flags=re.S)
        s = re.sub(r"\[av_heading([^\]]*)\]()", heading, s)

        def image(m):
            a = attrs(m.group(1))
            if a.get("attachment", "").isdigit():
                out = self.img_from_id(a["attachment"], a.get("alt", ""))
            else:
                out = self.img_from_src(a.get("src", ""), a.get("alt", ""))
            cap = (m.group(2) or "").strip()
            return out + (f"<p><em>{cap}</em></p>" if cap else "")
        s = re.sub(r"\[av_image([^\]]*)\](.*?)\[/av_image\]", image, s, flags=re.S)
        s = re.sub(r"\[av_image([^\]]*)\]()", image, s)

        def gallery(m):
            a = attrs(m.group(1))
            return "".join(self.img_from_id(i.strip()) for i in a.get("ids", "").split(",") if i.strip())
        s = re.sub(r"\[(?:av_gallery|av_masonry_gallery|gallery)([^\]]*)\](?:\s*\[/(?:av_gallery|av_masonry_gallery|gallery)\])?", gallery, s)

        def slide(m):
            a = attrs(m.group(1))
            out = self.img_from_id(a["id"]) if a.get("id", "").isdigit() else self.img_from_src(a.get("src", ""))
            title = a.get("title", "").strip()
            text = (m.group(2) or "").strip()
            return out + (f"<p><strong>{title}</strong></p>" if title else "") + (f"<p>{text}</p>" if text else "")
        s = re.sub(r"\[av_slide(?:_full)?([^\]]*)\](.*?)\[/av_slide(?:_full)?\]", slide, s, flags=re.S)

        def toggle(m):
            a = attrs(m.group(1))
            return f"<h3>{a.get('title', '').strip()}</h3>{m.group(2)}"
        s = re.sub(r"\[av_toggle\b([^\]]*)\](.*?)\[/av_toggle\]", toggle, s, flags=re.S)

        def button(m):
            a = attrs(m.group(1))
            link = a.get("link", "")
            url = link.split(",", 1)[1] if link.startswith("manually,") else ""
            label = a.get("label", "").strip()
            return f'<p><a href="{url}">{label}</a></p>' if url and label else ""
        s = re.sub(r"\[av_button(?:_big)?([^\]]*)\](?:(.*?)\[/av_button(?:_big)?\])?", button, s, flags=re.S)

        def video(m):
            src = attrs(m.group(1)).get("src", "")
            return f'<p><a href="{src}">{src}</a></p>' if src else ""
        s = re.sub(r"\[av_video([^\]]*)\](?:\s*\[/av_video\])?", video, s)

        s = re.sub(r"\[av_hr[^\]]*\](?:\s*\[/av_hr\])?", "<hr>", s)

        # tables built from rows and cells
        s = re.sub(r"\[av_table[^\]]*\]", "<table>", s).replace("[/av_table]", "</table>")
        s = re.sub(r"\[av_row[^\]]*\]", "<tr>", s).replace("[/av_row]", "</tr>")
        s = re.sub(r"\[av_cell[^\]]*\]", "<td>", s).replace("[/av_cell]", "</td>")

        # drop shortcodes with no static equivalent (paired first, then single)
        for name in DROP:
            n = len(re.findall(r"\[" + name + r"\b", s))
            if n:
                self.dropped[name] += n
            s = re.sub(r"\[" + name + r"\b[^\]]*\].*?\[/" + name + r"\]", "", s, flags=re.S)
            s = re.sub(r"\[" + name + r"\b[^\]]*\]", "", s)

        # every other layout shortcode: keep the inner content, drop the wrapper
        s = re.sub(r"\[/?(?:av_|vc_)[a-z0-9_]*[^\]]*\]", "\n\n", s)
        return s

    # ---- links and images in plain HTML ---------------------------------
    def html_images(self, s):
        def repl(m):
            tag = m.group(0)
            if "data-wp-file" in tag:
                return tag
            a = attrs(tag)
            out = self.img_from_src(a.get("src", ""), a.get("alt", ""))
            if not out and a.get("src"):
                self.unresolved[a["src"][:120]] += 1
            return out
        s = re.sub(r"<img\b[^>]*>", repl, s, flags=re.I)
        # an image wrapped in a link to itself (WordPress default): keep the image only
        s = re.sub(r"<a\b[^>]*>\s*(<img data-wp-file[^>]*>)\s*</a>", r"\1", s, flags=re.I)
        return s

    def links(self, s):
        def repl(m):
            url = m.group(2)
            up = UPLOAD_RE.match(url)
            if up:
                return f'{m.group(1)}"wpfile:{self.resolve(up.group(1))}"'
            if re.match(SITE_RE, url, re.I):
                p = urlparse(url if url.startswith("http") else "https:" + url)
                lang = parse_qs(p.query).get("lang", [""])[0]
                path = unquote(p.path) or "/"
                if lang == "zh-hans":
                    path = "/zh" + (path if path != "/" else "")
                return f'{m.group(1)}"{path}"'
            return m.group(0)
        return re.sub(r'(href=)["\']([^"\']+)["\']', repl, s, flags=re.I)

    # ---- wpautop (simplified) ----------------------------------------------
    @staticmethod
    def autop(s):
        s = s.replace("\r\n", "\n")
        s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
        s = re.sub(r"<(script|style)\b.*?</\1>", "", s, flags=re.S | re.I)
        s = re.sub(r"&nbsp;", " ", s)
        block = "|".join(BLOCK_TAGS)
        s = re.sub(rf"(<(?:{block})\b[^>]*>)", r"\n\n\1", s, flags=re.I)
        s = re.sub(rf"(</(?:{block})>|<img[^>]*>|<hr[^>]*>)", r"\1\n\n", s, flags=re.I)
        out = []
        for chunk in re.split(r"\n\s*\n", s):
            c = chunk.strip()
            if not c:
                continue
            if re.match(rf"</?(?:{block})\b", c, re.I):
                out.append(c)
            else:
                out.append("<p>" + c.replace("\n", "<br>") + "</p>")
        html = "\n".join(out)
        html = re.sub(r"<p>\s*</p>", "", html)
        return html

    def convert(self, content):
        s = content or ""
        s = self.shortcodes(s)
        s = self.html_images(s)
        s = self.links(s)
        s = re.sub(r"\[[a-z_]+[^\]]*\]", "", s)  # stray unknown shortcodes
        return self.autop(s)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", default="content-export")
    ap.add_argument("--db", default="wp")
    ap.add_argument("--user", default="wp")
    ap.add_argument("--password", default="wp")
    ap.add_argument("--host", default="localhost")
    a = ap.parse_args()

    import pymysql
    con = pymysql.connect(host=a.host, user=a.user, password=a.password, database=a.db, charset="utf8mb4")
    cur = con.cursor()
    cur.execute("select post_id, meta_key, meta_value from wpub_postmeta where meta_key in ('_wp_attached_file','_wp_attachment_image_alt')")
    att_files, att_alt = {}, {}
    for pid, k, v in cur.fetchall():
        (att_files if k == "_wp_attached_file" else att_alt)[pid] = v
    file_to_att = {v: k for k, v in att_files.items()}
    conv = Converter(file_to_att, att_files, att_alt)

    media = {m["file"]: m for m in json.load(open(os.path.join(a.dir, "media.json"), encoding="utf-8"))}
    for name in ("posts", "pages"):
        path = os.path.join(a.dir, f"{name}.json")
        docs = json.load(open(path, encoding="utf-8"))
        for d in docs:
            for v in d["locales"].values():
                v["html"] = conv.convert(v["content"])
                for f in re.findall(r'data-wp-file="([^"]+)"|wpfile:([^"]+)"', v["html"]):
                    f = htmllib.unescape(f[0] or f[1])
                    if f not in media:
                        pid = file_to_att.get(f)
                        media[f] = {"file": f, "wpId": pid, "alt": att_alt.get(pid, "") if pid else "",
                                    "title": os.path.basename(f), "mime": None}
        json.dump(docs, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(sorted(media.values(), key=lambda m: m["file"]), open(os.path.join(a.dir, "media.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    json.dump({"droppedShortcodes": conv.dropped, "unresolvedImages": conv.unresolved.most_common()},
              open(os.path.join(a.dir, "dropped.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("media files:", len(media))
    print("dropped:", dict(conv.dropped))
    print("unresolved:", sum(conv.unresolved.values()))


if __name__ == "__main__":
    main()
