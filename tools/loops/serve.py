"""A folder served the way GitHub serves ours: any part of a file on request (Range), which a film needs to be played from the
middle. Python's own server sends whole files only, and then every film starts at its beginning whatever the page asks for."""
import functools, http.server, os, re, socketserver, threading


class Ranged(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        super().end_headers()

    def send_head(self):
        m = re.match(r'bytes=(\d*)-(\d*)$', self.headers.get('Range') or '')
        path = self.translate_path(self.path)
        if not m or not os.path.isfile(path) or m.group(0) == 'bytes=-':
            return super().send_head()
        size = os.path.getsize(path)
        a, b = m.groups()
        first = int(a) if a else max(0, size - int(b))
        last = min(size - 1, int(b)) if a and b else size - 1
        if first > last:
            self.send_error(416)
            return None
        f = open(path, 'rb')
        f.seek(first)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {first}-{last}/{size}')
        self.send_header('Content-Length', str(last - first + 1))
        self.end_headers()
        self.left = last - first + 1
        return f

    def copyfile(self, source, out):
        left = getattr(self, 'left', None)
        if left is None:
            return super().copyfile(source, out)
        self.left = None
        while left > 0:
            part = source.read(min(65536, left))
            if not part:
                break
            out.write(part)
            left -= len(part)


class Threaded(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

    def handle_error(self, request, address):
        pass  # a browser that has seen enough of a film hangs up


def serve(folder, port):
    httpd = Threaded(('127.0.0.1', port), functools.partial(Ranged, directory=str(folder)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd
