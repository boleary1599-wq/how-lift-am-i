"""LIFTED local research-only stem splitter. Run with lifted-env Python."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import os
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import zipfile

HOST = "127.0.0.1"
PORT = 8765
ORIGIN = f"http://{HOST}:{PORT}"
TOKEN = secrets.token_hex(24)
STEMS = ("vocals", "drums", "bass", "other")
MAX_BYTES = 100 * 1024 * 1024
MAX_SECONDS = 600
BUSY = threading.Lock()

PAGE = """<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LIFTED | Local Stem Splitter</title>
<style>
*{box-sizing:border-box}body{font:16px system-ui;background:#11202b;color:#f5eddb;margin:auto;max-width:800px;padding:32px 20px}
h1{font-size:clamp(32px,7vw,64px);margin:0;color:#ffb268}h2{margin:0 0 16px}p{line-height:1.5}section{background:#1d3343;border:1px solid #496375;border-radius:12px;padding:20px;margin:20px 0}button,a.download{background:#ffb268;color:#11202b;font-weight:bold;border:0;border-radius:6px;padding:12px 17px;cursor:pointer;text-decoration:none}button:disabled{opacity:.5;cursor:wait}input{max-width:100%;display:block;margin-bottom:18px}audio{width:100%;display:block;margin:8px 0}article{padding:12px 0;border-bottom:1px solid #496375}.note{color:#b9c9cc}#status{white-space:pre-wrap}a{color:#ffb268}
</style><h1>LIFTED</h1><p>Local stem splitter · Research mode</p>
<section><h2>Choose a recording</h2><p class="note">Your audio stays on this Mac. Maximum 100 MB and 10 minutes.</p>
<input id="file" type="file" accept="audio/*,video/mp4,.wav,.mp3,.m4a,.flac,.aiff,.mp4">
<button id="split">Separate four stems</button><p id="status" role="status">Ready.</p></section>
<section id="results" hidden><h2>Listen &amp; download</h2><div id="tracks"></div><p><a class="download" id="zip">Download all WAVs</a></p><button id="clear">Clear results</button></section>
<p><a href="https://boleary1599-wq.github.io/how-lift-am-i/lifted-lab.html">Back to LIFTED Lab</a></p>
<script>
const token = "__TOKEN__", input=document.querySelector('#file'), button=document.querySelector('#split'), status=document.querySelector('#status'), results=document.querySelector('#results'), tracks=document.querySelector('#tracks'), zip=document.querySelector('#zip');
let urls=[];
function reset(){tracks.replaceChildren();urls.forEach(URL.revokeObjectURL);urls=[];zip.removeAttribute('href');results.hidden=true}
document.querySelector('#clear').onclick=()=>{reset();input.value='';status.textContent='Ready.'};
function url(blob){const u=URL.createObjectURL(blob);urls.push(u);return u}
button.onclick=async()=>{
 const f=input.files[0];if(!f){status.textContent='Choose a recording first.';return}
 if(!f.size||f.size>104857600){status.textContent='Choose a nonempty file under 100 MB.';return}
 reset();button.disabled=true;input.disabled=true;status.textContent='Separating locally. Please keep this tab open.';
 try{
 const r=await fetch('/split',{method:'POST',headers:{'X-Lifted-Token':token,'Content-Type':'application/octet-stream'},body:f});
 if(!r.ok)throw Error(await r.text());
 const blob=await r.blob();let pos=0, found=new Set();
 while(pos+30<=blob.size){
 const h=new DataView(await blob.slice(pos,pos+30).arrayBuffer());
 if(h.getUint32(0,true)!==0x04034b50)break;
 const flags=h.getUint16(6,true),method=h.getUint16(8,true),size=h.getUint32(18,true),n=h.getUint16(26,true),extra=h.getUint16(28,true);
 if(flags&8||method!==0)throw Error('Unexpected ZIP format.');
 const name=new TextDecoder().decode(await blob.slice(pos+30,pos+30+n).arrayBuffer());
 const start=pos+30+n+extra;if(start+size>blob.size)throw Error('Incomplete audio.');
 if(['vocals.wav','drums.wav','bass.wav','other.wav'].includes(name)&&!found.has(name)){
 found.add(name);const u=url(blob.slice(start,start+size,'audio/wav'));const item=document.createElement('article'),label=document.createElement('strong'),audio=document.createElement('audio'),a=document.createElement('a');
 label.textContent=name.replace('.wav','').toUpperCase();audio.controls=true;audio.preload='metadata';audio.src=u;audio.onplay=()=>tracks.querySelectorAll('audio').forEach(x=>{if(x!==audio)x.pause()});a.href=u;a.download=name;a.textContent='Download WAV';item.append(label,audio,a);tracks.append(item)
 }pos=start+size;
 }
 if(found.size!==4)throw Error('Missing stems.');
 zip.href=url(blob);zip.download='lifted-stems.zip';results.hidden=false;status.textContent='Finished. All four stems are ready.';
 }catch(e){reset();status.textContent='Error: '+e.message}finally{button.disabled=false;input.disabled=false}
};
</script></html>"""

def separate(source, folder):
    wav = folder / "mix.wav"
    probe = subprocess.run(["ffprobe", "-v", "error", "-protocol_whitelist", "file,pipe", "-show_entries", "format=duration", "-of", "json", str(source)], capture_output=True, text=True, check=True, timeout=30)
    duration = float(json.loads(probe.stdout)["format"]["duration"])
    if not 0 < duration <= MAX_SECONDS:
        raise ValueError("Recording must be no longer than 10 minutes.")
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-protocol_whitelist", "file,pipe", "-i", str(source), "-map", "0:a:0", "-t", str(MAX_SECONDS), "-ac", "2", "-ar", "44100", str(wav)], check=True, timeout=120, capture_output=True)
    subprocess.run([sys.executable, "-m", "demucs", "-n", "htdemucs", "-d", "cpu", "-o", str(folder / "output"), str(wav)], check=True, timeout=1800)
    out = folder / "stems.zip"
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_STORED) as archive:
        for stem in STEMS:
            path = folder / "output" / "htdemucs" / "mix" / (stem + ".wav")
            if path.stat().st_size <= 44:
                raise ValueError("Missing or empty stem.")
            archive.write(path, stem + ".wav")
    return out

class Handler(BaseHTTPRequestHandler):
    def allowed(self):
        return self.headers.get("Host") == f"{HOST}:{PORT}"
    def reply(self, code, content, kind="text/plain; charset=utf-8"):
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        self.wfile.write(content)
    def do_GET(self):
        if not self.allowed():
            return self.reply(403, b"Invalid host.")
        if self.path == "/":
            return self.reply(200, PAGE.replace("__TOKEN__", TOKEN).encode(), "text/html; charset=utf-8")
        if self.path == "/health":
            return self.reply(200, b'{"status":"ready"}', "application/json")
        self.reply(404, b"Not found.")
    def do_POST(self):
        if not self.allowed() or self.path != "/split" or self.headers.get("Origin") != ORIGIN or not secrets.compare_digest(self.headers.get("X-Lifted-Token", ""), TOKEN):
            return self.reply(403, b"Local browser only.")
        if self.headers.get("Content-Type") != "application/octet-stream":
            return self.reply(415, b"Expected audio file.")
        try:
            size = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            size = 0
        if not 0 < size <= MAX_BYTES:
            return self.reply(413, b"Invalid file size.")
        if not BUSY.acquire(blocking=False):
            return self.reply(409, b"Another separation is in progress.")
        try:
            self.connection.settimeout(60)
            with tempfile.TemporaryDirectory(prefix="lifted-stems-") as tmp:
                folder = Path(tmp)
                source = folder / "recording"
                with source.open("wb") as f:
                    left = size
                    while left:
                        chunk = self.rfile.read(min(left, 1024 * 1024))
                        if not chunk:
                            raise ValueError("Incomplete upload.")
                        f.write(chunk)
                        left -= len(chunk)
                result = separate(source, folder)
                self.send_response(200)
                self.send_header("Content-Type", "application/zip")
                self.send_header("Content-Disposition", 'attachment; filename="lifted-stems.zip"')
                self.send_header("Content-Length", str(result.stat().st_size))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                with result.open("rb") as f:
                    shutil.copyfileobj(f, self.wfile)
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:
            print(f"Separation error: {e}", file=sys.stderr)
            try:
                self.reply(500, b"Separation failed. Check the terminal log and try a supported audio file.")
            except OSError:
                pass
        finally:
            BUSY.release()

if __name__ == "__main__":
    os.umask(0o077)
    print(f"LIFTED local splitter: {ORIGIN}", flush=True)
    with ThreadingHTTPServer((HOST, PORT), Handler) as server:
        server.serve_forever()
