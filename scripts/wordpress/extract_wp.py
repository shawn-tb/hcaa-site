"""Extract public content from the hcalumni WordPress dump into JSON.

Reads a MySQL/MariaDB database that has the dump imported (table prefix wpub_)
and writes content-export/{posts,pages,categories,media,redirects}.json.
Only published posts and pages, their categories, the media they use and
redirects are exported. No users, form entries or orders.

Usage: python3 extract_wp.py --db wp --user root [--password ...] [--host localhost]
"""
import argparse
import json
import os
import re
from collections import defaultdict
from urllib.parse import unquote

import phpserialize
import pymysql

P = "wpub_"
SITE = "https://www.hcalumni.sg"
LANG_MAP = {"en": "en", "zh-hans": "zh"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", default="wp")
    ap.add_argument("--user", default="root")
    ap.add_argument("--password", default="")
    ap.add_argument("--host", default="localhost")
    ap.add_argument("--out", default="content-export")
    a = ap.parse_args()

    con = pymysql.connect(host=a.host, user=a.user, password=a.password, database=a.db,
                          charset="utf8mb4", cursorclass=pymysql.cursors.DictCursor)
    cur = con.cursor()

    def rows(sql, args=None):
        cur.execute(sql, args)
        return cur.fetchall()

    # ---- posts and pages -------------------------------------------------
    docs = rows(f"""
        select p.ID id, p.post_type type, p.post_title title, p.post_content content,
               p.post_excerpt excerpt, p.post_name slug, p.post_date date, p.post_modified modified,
               p.post_parent parent, p.menu_order menu_order, t.language_code lang, t.trid trid
        from {P}posts p
        left join {P}icl_translations t on t.element_id = p.ID and t.element_type = concat('post_', p.post_type)
        where p.post_status = 'publish' and p.post_type in ('post', 'page')
    """)
    ids = [d["id"] for d in docs]
    meta = defaultdict(dict)
    keys = ("_thumbnail_id", "_yoast_wpseo_title", "_yoast_wpseo_metadesc",
            "_yoast_wpseo_primary_category", "_wp_page_template", "_aviaLayoutBuilder_active")
    for r in rows(f"select post_id, meta_key, meta_value from {P}postmeta where post_id in %s and meta_key in %s",
                  (ids, keys)):
        meta[r["post_id"]][r["meta_key"]] = r["meta_value"]
    old_slugs = defaultdict(list)
    for r in rows(f"select post_id, meta_value from {P}postmeta where post_id in %s and meta_key = '_wp_old_slug'", (ids,)):
        old_slugs[r["post_id"]].append(unquote(r["meta_value"]))

    # categories per post
    post_cats = defaultdict(list)
    for r in rows(f"""select tr.object_id, tt.term_taxonomy_id from {P}term_relationships tr
                     join {P}term_taxonomy tt using(term_taxonomy_id)
                     where tt.taxonomy = 'category' and tr.object_id in %s""", (ids,)):
        post_cats[r["object_id"]].append(r["term_taxonomy_id"])

    # ---- categories, grouped by WPML translation group --------------------
    cats = rows(f"""select tt.term_taxonomy_id ttid, t.name, t.slug, tt.parent, ic.language_code lang, ic.trid
                    from {P}terms t join {P}term_taxonomy tt using(term_id)
                    left join {P}icl_translations ic on ic.element_id = tt.term_taxonomy_id and ic.element_type = 'tax_category'
                    where tt.taxonomy = 'category'""")
    cat_groups = {}
    ttid_to_group = {}
    for c in cats:
        key = f"cat-{c['trid'] or c['ttid']}"
        g = cat_groups.setdefault(key, {"key": key, "title": {}, "slug": None})
        lang = LANG_MAP.get(c["lang"] or "en", "en")
        g["title"][lang] = c["name"]
        if lang == "en" or not g["slug"]:
            g["slug"] = unquote(c["slug"])
        ttid_to_group[c["ttid"]] = key
    used_groups = {ttid_to_group[t] for v in post_cats.values() for t in v}
    categories = [g for k, g in cat_groups.items() if k in used_groups and g["slug"] != "uncategorized"]

    # ---- media -------------------------------------------------------------
    att = {r["id"]: r for r in rows(f"""select p.ID id, p.post_title title, p.post_mime_type mime, p.guid guid
                                        from {P}posts p where p.post_type = 'attachment'""")}
    att_meta = defaultdict(dict)
    for r in rows(f"""select post_id, meta_key, meta_value from {P}postmeta
                      where meta_key in ('_wp_attached_file', '_wp_attachment_image_alt')"""):
        att_meta[r["post_id"]][r["meta_key"]] = r["meta_value"]
    file_to_att = {m["_wp_attached_file"]: pid for pid, m in att_meta.items() if "_wp_attached_file" in m}

    upload_re = re.compile(r"(?:https?:)?//(?:www\.)?hcalumni\.sg/wp-content/uploads/([^\s\"'\]\)<>?#]+)", re.I)
    size_re = re.compile(r"-\d+x\d+(\.[a-z0-9]+)$", re.I)
    used_files = set()

    def resolve_file(rel):
        rel = unquote(rel)
        if rel in file_to_att:
            return rel
        base = size_re.sub(r"\1", rel)  # strip WordPress thumbnail suffix
        if base in file_to_att:
            return base
        scaled = re.sub(r"(\.[a-z0-9]+)$", r"-scaled\1", base, flags=re.I)
        if scaled in file_to_att:
            return scaled
        return rel  # file referenced but no attachment row: still copy it

    # ---- build documents --------------------------------------------------
    groups = defaultdict(dict)
    for d in docs:
        lang = LANG_MAP.get(d["lang"] or "en", "en")
        key = f"{d['type']}-{d['trid'] or d['id']}"
        m = meta[d["id"]]
        content = d["content"] or ""
        refs = []
        for rel in upload_re.findall(content):
            f = resolve_file(rel)
            used_files.add(f)
            refs.append(f)
        thumb = None
        if m.get("_thumbnail_id", "").isdigit() and int(m["_thumbnail_id"]) in att_meta:
            thumb = att_meta[int(m["_thumbnail_id"])].get("_wp_attached_file")
            if thumb:
                used_files.add(thumb)
        groups[key][lang] = {
            "wpId": d["id"],
            "title": d["title"],
            "slug": unquote(d["slug"]),
            "content": content,
            "excerpt": d["excerpt"] or "",
            "date": d["date"].isoformat(),
            "modified": d["modified"].isoformat(),
            "parentWpId": d["parent"] or None,
            "menuOrder": d["menu_order"],
            "featuredImage": thumb,
            "categories": sorted({ttid_to_group[t] for t in post_cats[d["id"]]} - {None}),
            "seo": {"title": m.get("_yoast_wpseo_title"), "description": m.get("_yoast_wpseo_metadesc")},
            "usesPageBuilder": m.get("_aviaLayoutBuilder_active") == "active" or "[av_" in content,
            "oldSlugs": old_slugs[d["id"]],
        }

    def finalize(type_):
        out = []
        for key, langs in groups.items():
            if not key.startswith(type_ + "-"):
                continue
            en = langs.get("en")
            primary = en or langs.get("zh")
            out.append({
                "key": key,
                "slug": primary["slug"],
                "date": primary["date"],
                "categories": sorted(set(sum((v["categories"] for v in langs.values()), []))),
                "featuredImage": (en or {}).get("featuredImage") or (langs.get("zh") or {}).get("featuredImage"),
                "locales": langs,
            })
        return sorted(out, key=lambda x: x["date"])

    posts = finalize("post")
    pages = finalize("page")

    media = []
    for f in sorted(used_files):
        pid = file_to_att.get(f)
        am = att_meta.get(pid, {}) if pid else {}
        a_ = att.get(pid, {}) if pid else {}
        media.append({"file": f, "wpId": pid, "alt": am.get("_wp_attachment_image_alt") or "",
                      "title": a_.get("title") or os.path.basename(f), "mime": a_.get("mime")})

    # ---- redirects --------------------------------------------------------
    redirects = []
    r = rows(f"select option_value v from {P}options where option_name = 'wpseo-premium-redirects-export-plain'")
    if r:
        data = phpserialize.loads(r[0]["v"].encode(), decode_strings=True)
        for src, val in data.items():
            redirects.append({"from": "/" + unquote(src).strip("/"), "to": "/" + unquote(val["url"]).strip("/"),
                              "type": int(val.get("type", 301))})
    for p in posts:
        for lang, v in p["locales"].items():
            prefix = "" if lang == "en" else "/zh"
            for old in v["oldSlugs"]:
                if old and old != v["slug"]:
                    redirects.append({"from": f"/{old}", "to": f"{prefix}/posts/{v['slug']}", "type": 301})

    os.makedirs(a.out, exist_ok=True)
    for name, obj in [("posts", posts), ("pages", pages), ("categories", categories),
                      ("media", media), ("redirects", redirects)]:
        with open(os.path.join(a.out, f"{name}.json"), "w", encoding="utf-8") as fh:
            json.dump(obj, fh, ensure_ascii=False, indent=1)
        print(f"{name}: {len(obj)}")


if __name__ == "__main__":
    main()
