import base64, re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "_build" / "index.src.html").read_text()
def sub(m):
    b = (root / "img" / (m.group(1) + ".jpg")).read_bytes()
    return "data:image/jpeg;base64," + base64.b64encode(b).decode()
out = re.sub(r"\{\{img:(\w+)\}\}", sub, src)
(root / "index.html").write_text(out)
print(len(out) // 1024, "KB")
