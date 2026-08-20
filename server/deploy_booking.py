#!/usr/bin/env python3
"""
Deploy the psy-booking endpoint to Timeweb (web-tseh.ru), into <webroot>/api/psy/.

Reuses credentials from the Web-Tseh project's .env (TIMEWEB_HOST/USER/PASS/REMOTE_DIR).
Uploads: booking.php, admin.php, .htaccess, data/.htaccess and config.php.

config.php is taken from the scratchpad copy generated this session if present,
otherwise from config.example.php (then edit admin_key/notify_email on the server!).

Usage:
    python3 server/deploy_booking.py            # deploy
    python3 server/deploy_booking.py --dry-run  # show what would be uploaded
"""
import os
import subprocess
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
TSEKH_ENV = os.path.expanduser("~/Документы/projects/Web-Цех Ларионова/.env")
SCRATCH_CONFIG = ("/tmp/claude-1000/-home-kl2d-----------projects-psy-mas/"
                  "f1199ca5-01d9-4da6-b73d-411bf4450d2d/scratchpad/config.php")


def load_env(path):
    if not os.path.exists(path):
        sys.exit(f"env file not found: {path}")
    env = {}
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def main():
    dry = "--dry-run" in sys.argv
    env = load_env(TSEKH_ENV)
    host, user, pw = env["TIMEWEB_HOST"], env["TIMEWEB_USER"], env["TIMEWEB_PASS"]
    remote = env["TIMEWEB_REMOTE_DIR"].rstrip("/") + "/api/psy/"

    config_src = SCRATCH_CONFIG if os.path.exists(SCRATCH_CONFIG) \
        else os.path.join(SCRIPT_DIR, "config.example.php")

    uploads = [
        (os.path.join(SCRIPT_DIR, "booking.php"), "booking.php"),
        (os.path.join(SCRIPT_DIR, "admin.php"), "admin.php"),
        (os.path.join(SCRIPT_DIR, ".htaccess"), ".htaccess"),
        (os.path.join(SCRIPT_DIR, "data", ".htaccess"), "data/.htaccess"),
        (config_src, "config.php"),
    ]

    print(f"target: {user}@{host}:{remote}")
    print(f"config source: {config_src}")
    if dry:
        for src, dst in uploads:
            print(f"  would upload {src} -> {dst}")
        return

    os.environ["SSHPASS"] = pw
    subprocess.run(
        ["sshpass", "-e", "ssh", "-o", "StrictHostKeyChecking=accept-new",
         f"{user}@{host}", f"mkdir -p {remote}data"],
        check=True,
    )
    for src, dst in uploads:
        subprocess.run(
            ["sshpass", "-e", "scp", "-O", src, f"{user}@{host}:{remote}{dst}"],
            check=True,
        )
        print(f"  uploaded {dst}")
    print("done: https://web-tseh.ru/api/psy/booking.php")


if __name__ == "__main__":
    main()
