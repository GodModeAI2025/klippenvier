"""One temporary coturn, no credentials on disk or command line. macOS test only."""
import contextlib
import os
from pathlib import Path
import random
import secrets
import socket
import subprocess
import tempfile
import threading
import time

root = Path(__file__).resolve().parents[1]
binary = Path(os.environ.get("KV_COTURN", root / ".temp/turnserver")).resolve()
if not binary.is_file():
    raise SystemExit("KV_COTURN auf eine lokale coturn-Installation setzen.")


def choose_ports():
    for _ in range(50):
        base = random.randrange(34000, 48000)
        try:
            with contextlib.ExitStack() as stack:
                for port in range(base, base+34):
                    for kind in (socket.SOCK_STREAM, socket.SOCK_DGRAM):
                        s = stack.enter_context(socket.socket(socket.AF_INET, kind))
                        s.bind(("127.0.0.1", port))
            return base
        except OSError:
            continue
    raise RuntimeError("Kein freier Portbereich")


def listener(pid):
    check = subprocess.run(["/usr/sbin/lsof", "-nP", "-a", "-p", str(pid), "-i"],
                           text=True, capture_output=True)
    sockets = check.stdout.splitlines()[1:]
    if any("127.0.0.1:" not in row for row in sockets):
        raise RuntimeError("Nicht lokale Bindung")
    return any("(LISTEN)" in row for row in sockets)


def exercise():
    port = choose_ports()
    user, password = secrets.token_hex(12), secrets.token_hex(24)
    with tempfile.TemporaryDirectory(dir=root / ".temp") as temp:
        folder = Path(temp)
        fifo = folder / "test.conf"
        os.mkfifo(fifo, 0o600)
        done = threading.Event()

        def feed():
            # coturn reads its configuration in multiple passes. A FIFO has no file contents.
            while not done.is_set():
                try:
                    fd = os.open(fifo, os.O_WRONLY | os.O_NONBLOCK)
                except OSError:
                    done.wait(.01)
                    continue
                try:
                    os.write(fd, f"log-file=stdout\nuser={user}:{password}\n".encode())
                except BrokenPipeError:
                    pass
                finally:
                    os.close(fd)
                done.wait(.04)

        writer = threading.Thread(target=feed, daemon=True)
        args = [str(binary), "-c", str(fifo), "--log-file=stdout", "--simple-log",
                "--pidfile="+str(folder/"turn.pid"), "--no-tls", "--no-tcp-relay",
                "--listening-ip=127.0.0.1", "--relay-ip=127.0.0.1",
                "--allow-loopback-peers", "--no-multicast-peers",
                "--denied-peer-ip=0.0.0.0-255.255.255.255", "--allowed-peer-ip=127.0.0.1",
                "--listening-port="+str(port), "--min-port="+str(port+2),
                "--max-port="+str(port+33), "--lt-cred-mech", "--realm=klippenvier.local",
                "--relay-threads=1", "--no-dynamic-ip-list", "--no-dynamic-realms"]
        writer.start()
        server = subprocess.Popen(args, cwd=folder, stdin=subprocess.DEVNULL,
                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            for _ in range(45):
                if server.poll() is not None:
                    raise RuntimeError("coturn konnte nicht starten")
                if listener(server.pid):
                    break
                time.sleep(.1)
            else:
                raise RuntimeError("Keine Loopback-Bindung")
            print("coturn nur auf Loopback, eigener freier Portbereich", flush=True)
            env = dict(os.environ, TMPDIR=temp)
            env.pop("KV_DIRECT", None)
            env.pop("DEBUG", None)
            for pair in os.environ.get("KV_PAIRS", "chromium-chromium chromium-webkit").split():
                subprocess.run(["node", "tests/relay.cjs", pair], check=True, env=env, cwd=root,
                               input=f"{port}\n{user}\n{password}\n", text=True, timeout=100)
                assert listener(server.pid)
        finally:
            done.set()
            writer.join(timeout=1)
            server.terminate()
            try:
                server.wait(timeout=4)
            except subprocess.TimeoutExpired:
                server.kill()
                server.wait()
            assert not listener(server.pid)
            print("Testserver beendet", flush=True)


if __name__ == "__main__":
    exercise()
