import re

_TR = str.maketrans("ıİğĞüÜşŞöÖçÇâÂîÎûÛ", "iIgGuUsSoOcCaAiIuU")
RESERVED = {"id", "ad", "b", "c"}


def slug(text):
    out = re.sub(r"\W+", "_", str(text).translate(_TR), flags=re.ASCII).strip("_").lower()
    return out or "alan"


def unique(names):
    used = set(RESERVED)
    out = []
    for name in names:
        base = slug(name)
        key, n = base, 2
        while key in used:
            key, n = f"{base}_{n}", n + 1
        used.add(key)
        out.append(key)
    return out


def safe_file(text):
    out = re.sub(r'[\\/:*?"<>|\x00-\x1f]+', " ", str(text)).strip(" .")[:120]
    if re.fullmatch(r"(?i)(con|prn|aux|nul|com\d|lpt\d)", out.split(".")[0]):
        out = "_" + out
    return out or "uygulama"
