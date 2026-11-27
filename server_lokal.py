# Server pratinjau WARBULA untuk dicek di komputer ini dan di HP/tablet yang satu Wi-Fi.
# Pemakaian (dari folder warbula):  python server_lokal.py [port]
# - Tanpa cache: setiap muat ulang selalu memakai file terbaru (cocok untuk mengecek perubahan).
# - Terbuka untuk jaringan lokal (0.0.0.0). Hentikan dengan Ctrl+C.
import functools
import http.server
import os
import socket
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8090
SITUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'WARBULA-Buku-Navigasi')


class TanpaCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()

    def log_message(self, fmt, *args):
        pass  # sunyi; hanya alamat yang dicetak saat mulai


def alamat_lan():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))  # tidak mengirim apa pun; hanya memilih antarmuka jaringan
        return s.getsockname()[0]
    except OSError:
        return None
    finally:
        s.close()


if __name__ == '__main__':
    handler = functools.partial(TanpaCache, directory=SITUS)
    with http.server.ThreadingHTTPServer(('0.0.0.0', PORT), handler) as srv:
        print('WARBULA aktif:')
        print('  komputer ini : http://127.0.0.1:%d/' % PORT)
        ip = alamat_lan()
        if ip:
            print('  HP/tablet    : http://%s:%d/  (harus satu Wi-Fi)' % (ip, PORT))
        sys.stdout.flush()
        srv.serve_forever()
