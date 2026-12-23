#!/usr/bin/env python3
"""Refresh AOV Randomizer catalogs from public Garena Vietnam pages.
Conservative updater: only commits a category if a substantial catalog is parsed.
It never fabricates image URLs or role/lane metadata.
"""
from pathlib import Path
from urllib.parse import urljoin
import json, re, sys, requests
from bs4 import BeautifulSoup

ROOT=Path(__file__).resolve().parent
DATA=ROOT/"data"
SOURCES={
 "heroes":("https://lienquan.garena.vn/","h2,h3"),
 "items":("https://lienquan.garena.vn/hoc-vien/trang-bi/","h2,h3"),
 "runes":("https://lienquan.garena.vn/hoc-vien/bang-ngoc/","h2,h3"),
 "spells":("https://lienquan.garena.vn/hoc-vien/phu-tro/","h2,h3"),
 "enchantments":("https://lienquan.garena.vn/hoc-vien/phu-hieu/","h3,h4"),
 "modes":("https://lienquan.garena.vn/hoc-vien/che-do-choi/","h2,h3"),
}
HEADERS={"User-Agent":"Mozilla/5.0 (compatible; AOVRandomizerDataBot/1.0; +https://github.com/)"}
EXCLUDE={"Gameplay","Tướng & Skin đa dạng","Công ty cổ phần giải trí và thể thao điện tử Việt Nam"}
def clean(s):
    return re.sub(r"\s+"," ",s or "").strip()
def image_near(node, base):
    # Search the heading's nearest card/container first, then siblings.
    candidates=[]
    for parent in [node.parent, getattr(node.parent,"parent",None), getattr(getattr(node.parent,"parent",None),"parent",None)]:
        if parent:
            candidates.extend(parent.find_all("img"))
    for im in candidates:
        src=im.get("src") or im.get("data-src") or im.get("data-lazy-src") or im.get("srcset","").split(",")[0].strip().split(" ")[0]
        if not src: continue
        full=urljoin(base,src)
        if full.startswith("http") and not full.startswith("data:"):
            return full
    return ""
def parse_page(key,url,selectors):
    res=requests.get(url,headers=HEADERS,timeout=35)
    res.raise_for_status()
    soup=BeautifulSoup(res.text,"html.parser")
    found={}
    for h in soup.select(selectors):
        name=clean(h.get_text(" ",strip=True))
        if not name or name in EXCLUDE or len(name)>75: continue
        # Skip common section labels and footer headings.
        if name.lower() in {"gameplay","tướng/skin","trang bị","bảng ngọc","phụ trợ","phù hiệu","chế độ chơi"}: continue
        # Headings duplicated as h2+h3 are deduplicated by name.
        found.setdefault(name, image_near(h,url))
    return found
def read_json(path):
    try: return json.loads(path.read_text(encoding="utf-8"))
    except Exception: return []
def write_json(path,items):
    path.write_text(json.dumps(items,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

def refresh_updates():
    url="https://lienquan.garena.vn/"
    res=requests.get(url,headers=HEADERS,timeout=35)
    res.raise_for_status()
    soup=BeautifulSoup(res.text,"html.parser")
    found=[]
    for a in soup.find_all("a",href=True):
        title=clean(a.get_text(" ",strip=True))
        match=re.search(r"(\d{2}\.\d{2}\.\d{4})",title)
        if not match or len(title)<15: continue
        date=match.group(1)
        found.append({"id":"news-"+date.replace(".","-"),"name":title,"date":date,
                      "type":"official-news","image":image_near(a,url),"official_url":urljoin(url,a["href"])})
    # Keep a small, newest-first list; only replace when a plausible dated feed is found.
    unique={x["id"]:x for x in found}
    if len(unique)>=1:
        ordered=sorted(unique.values(),key=lambda x:x["date"],reverse=True)[:30]
        write_json(DATA/"updates.json",ordered)
        print(f"UPDATED updates: {len(ordered)} official dated headlines")
    else:
        print("SKIP updates: no dated headlines parsed")

def main():
    for key,(url,selectors) in SOURCES.items():
        try:
            parsed=parse_page(key,url,selectors)
            minimum={"heroes":90,"items":35,"runes":35,"spells":5,"enchantments":15,"modes":3}[key]
            if len(parsed)<minimum:
                print(f"SKIP {key}: only {len(parsed)} headings parsed (minimum {minimum})")
                continue
            path=DATA/f"{key}.json"
            old=read_json(path)
            by_name={clean(x.get("name")):dict(x) for x in old if isinstance(x,dict)}
            # Merge instead of replacing: a changed page layout must never silently delete seeded records.
            for i,(name,image) in enumerate(parsed.items(),1):
                item=by_name.get(name,{"id":f"{key}-{i:03d}","name":name,"image":""})
                item["name"]=name
                if image: item["image"]=image
                item["official_url"]=url
                if key=="heroes":
                    item.setdefault("classes",[])
                    item.setdefault("lanes",[])
                    item.setdefault("metadata_status","new official entry; role/lane review required")
                by_name[name]=item
            out=list(by_name.values())
            write_json(path,out)
            print(f"UPDATED {key}: {len(out)} entries")
        except Exception as exc:
            print(f"ERROR {key}: {exc}")
    try:
        refresh_updates()
    except Exception as exc:
        print(f"ERROR updates: {exc}")
    print("Refresh complete. Check the diff before relying on new role/lane metadata.")
if __name__=="__main__": main()
