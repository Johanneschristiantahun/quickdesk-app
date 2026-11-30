import zipfile
import xml.etree.ElementTree as ET

W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"

def inspect_docx(path):
    print("=" * 60)
    print("INSPECTING:", path)
    z = zipfile.ZipFile(path)
    tree = ET.fromstring(z.read("word/document.xml"))
    
    paras = tree.findall(f".//{{{W_NS}}}p")
    print(f"Total paragraphs: {len(paras)}")
    
    font_names = set()
    sizes = set()
    for r in tree.findall(f".//{{{W_NS}}}r"):
        rPr = r.find(f"{{{W_NS}}}rPr")
        if rPr is not None:
            rFonts = rPr.find(f"{{{W_NS}}}rFonts")
            if rFonts is not None:
                font_names.add(rFonts.attrib.get(f"{{{W_NS}}}ascii"))
            sz = rPr.find(f"{{{W_NS}}}sz")
            if sz is not None:
                val = sz.attrib.get(f"{{{W_NS}}}val")
                sizes.add(f"{val} ({float(val)/2} pt)")
                
    print("Fonts found:", font_names)
    print("Sizes found (half-points):", sorted(sizes))
    
    print("\nCover & Table paragraphs (P0 to P25):")
    for i, p in enumerate(paras[:26]):
        txt = "".join(p.itertext()).strip()
        br = p.find(f".//{{{W_NS}}}br")
        br_type = br.attrib.get(f"{{{W_NS}}}type") if br is not None else None
        pPr = p.find(f"{{{W_NS}}}pPr")
        sp = pPr.find(f"{{{W_NS}}}spacing") if pPr is not None else None
        sp_str = ""
        if sp is not None:
            bef = sp.attrib.get(f"{{{W_NS}}}before", "0")
            aft = sp.attrib.get(f"{{{W_NS}}}after", "0")
            sp_str = f" [before={bef} dxa, after={aft} dxa]"
        runs = p.findall(f".//{{{W_NS}}}r")
        styles = []
        for r in runs:
            rPr = r.find(f"{{{W_NS}}}rPr")
            b = rPr.find(f"{{{W_NS}}}b") is not None if rPr is not None else False
            sz = rPr.find(f"{{{W_NS}}}sz") if rPr is not None else None
            sz_val = f"{float(sz.attrib.get(f'{{{W_NS}}}val'))/2}pt" if sz is not None else 'none'
            styles.append(f"{sz_val}{' bold' if b else ''}")
        print(f"P{i:02d}: {txt[:55]} | {set(styles)}{sp_str} | br={br_type}")
    for i, p in enumerate(paras[24:65], start=24):
        txt = "".join(p.itertext()).strip()
        if txt:
            runs = p.findall(f".//{{{W_NS}}}r")
            run_styles = []
            for r in runs:
                rPr = r.find(f"{{{W_NS}}}rPr")
                b = rPr.find(f"{{{W_NS}}}b") is not None if rPr is not None else False
                i_tag = rPr.find(f"{{{W_NS}}}i") is not None if rPr is not None else False
                sz = rPr.find(f"{{{W_NS}}}sz")
                sz_val = f"{float(sz.attrib.get(f'{{{W_NS}}}val'))/2}pt" if sz is not None else "none"
                style_str = sz_val
                if b: style_str += " bold"
                if i_tag: style_str += " italic"
                run_styles.append(style_str)
            pPr = p.find(f"{{{W_NS}}}pPr")
            sp = pPr.find(f"{{{W_NS}}}spacing") if pPr is not None else None
            sp_str = ""
            if sp is not None:
                bef = sp.attrib.get(f"{{{W_NS}}}before", "0")
                aft = sp.attrib.get(f"{{{W_NS}}}after", "0")
                sp_str = f" [before={bef} dxa, after={aft} dxa]"
            print(f"P{i:02d}: {txt[:65]} | {set(run_styles)}{sp_str}")

if __name__ == "__main__":
    inspect_docx(r"C:\Users\joech\Downloads\Bukti_Rubrik_UAS_Kelompok12.docx")
