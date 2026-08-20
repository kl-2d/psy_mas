#!/usr/bin/env python3
"""
Deploy matsulskaya.ru to Timeweb via rsync/SSH.

The domain lives on the SAME Timeweb account as web-tseh.ru (vh410, cg63009),
so credentials are reused from the Web-Tseh project's .env
(TIMEWEB_HOST/USER/PASS). The remote directory for this site is auto-detected
on first run (looked up among ~/*/public_html) and can be overridden with
PSY_REMOTE_DIR in that same .env.

Usage:
    python3 deploy_timeweb.py --dry-run   # always start with this
    python3 deploy_timeweb.py             # actual deploy
"""
import os
import subprocess
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
TSEKH_ENV = os.path.expanduser("~/Документы/projects/Web-Цех Ларионова/.env")

# never ship these to the web root
EXCLUDES = [
    ".git", ".gitignore", ".claude", ".playwright-mcp",
    "server",            # booking backend deploys separately to <webroot>/api/psy of web-tseh
    "deploy_timeweb.py",
    "*.jpeg.orig", "__pycache__",
]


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


def ssh(env, cmd, timeout=30):
    os.environ["SSHPASS"] = env["TIMEWEB_PASS"]
    r = subprocess.run(
        ["sshpass", "-e", "ssh", "-4", "-o", "ConnectTimeout=15",
         "-o", "StrictHostKeyChecking=accept-new",
         f"{env['TIMEWEB_USER']}@{env['TIMEWEB_HOST']}", cmd],
        capture_output=True, text=True, timeout=timeout,
    )
    return r.returncode, r.stdout.strip(), r.stderr.strip()


def detect_remote_dir(env):
    if env.get("PSY_REMOTE_DIR"):
        return env["PSY_REMOTE_DIR"]
    # a Timeweb account keeps one dir per site: <site>/public_html
    code, out, err = ssh(env, "ls -d */public_html 2>/dev/null")
    if code != 0:
        sys.exit(f"cannot list remote dirs (ssh down?): {err}")
    candidates = [d for d in out.splitlines() if "matsul" in d.lower()]
    if not candidates:
        sys.exit(f"no matsulskaya dir found among: {out.splitlines()} — "
                 f"set PSY_REMOTE_DIR in {TSEKH_ENV}")
    return candidates[0]


def main():
    dry = "--dry-run" in sys.argv
    env = load_env(TSEKH_ENV)
    remote_dir = detect_remote_dir(env)
    print(f"remote dir: {remote_dir}")

    os.environ["SSHPASS"] = env["TIMEWEB_PASS"]
    cmd = ["sshpass", "-e", "rsync", "-avz", "--delete-after",
           "-e", "ssh -4 -o ConnectTimeout=15 -o StrictHostKeyChecking=accept-new"]
    for ex in EXCLUDES:
        cmd += ["--exclude", ex]
    if dry:
        cmd.append("--dry-run")
    cmd += [SCRIPT_DIR + "/",
            f"{env['TIMEWEB_USER']}@{env['TIMEWEB_HOST']}:{remote_dir}/"]
    r = subprocess.run(cmd)
    print("DRY RUN — nothing uploaded" if dry else "deployed")
    sys.exit(r.returncode)


if __name__ == "__main__":
    main()
