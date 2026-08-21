"""EMAIL_VERIFICATION_REQUIRED must gate BOTH the signup stamp and the
login check. Getting only one of them wrong is silently catastrophic:
stamp-without-gate is harmless, but gate-without-stamp locks every new
signup out of the account it just created."""
import re
from pathlib import Path

SRC = Path(__file__).resolve().parents[1] / "services/gateway/src/services/auth_service.py"


def test_register_stamps_verified_when_gate_is_off():
    body = SRC.read_text(encoding="utf-8")
    stamp = re.search(
        r"if not get_settings\(\)\.EMAIL_VERIFICATION_REQUIRED:\s*\n"
        r"\s*user\.email_verified = True\s*\n"
        r"\s*user\.email_verified_at = ",
        body,
    )
    assert stamp, "register_user no longer stamps email_verified when the gate is off"


def test_login_gate_honours_the_flag():
    body = SRC.read_text(encoding="utf-8")
    gate = re.search(
        r"if \(\s*\n\s*get_settings\(\)\.EMAIL_VERIFICATION_REQUIRED\s*\n"
        r"\s*and not getattr\(user, \"email_verified\", False\)",
        body,
    )
    assert gate, "login_user rejects unverified users regardless of the flag"


def test_flag_defaults_to_on():
    cfg = (Path(__file__).resolve().parents[1] / "packages/common/src/config.py").read_text(
        encoding="utf-8"
    )
    assert "EMAIL_VERIFICATION_REQUIRED: bool = True" in cfg, "flag must default to ON"


if __name__ == "__main__":
    test_register_stamps_verified_when_gate_is_off()
    test_login_gate_honours_the_flag()
    test_flag_defaults_to_on()
    print("ok")
