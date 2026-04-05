from __future__ import annotations

from email.message import EmailMessage
import smtplib
import ssl

from app.core.config import settings


class SMTPConfigurationError(RuntimeError):
    """Raised when required SMTP environment variables are missing."""


class EmailDispatchError(RuntimeError):
    """Raised when email dispatch fails for network or SMTP reasons."""


def is_smtp_configured() -> bool:
    """Return True when all required SMTP settings are present."""
    return bool(
        settings.smtp_host.strip()
        and settings.smtp_port
        and settings.smtp_username.strip()
        and settings.smtp_password.strip()
    )


def send_email(to_email: str, subject: str, body: str) -> None:
    """
    Send an email using SMTP over TLS.

    Required environment variables:
    - RECRUIT_SMTP_HOST
    - RECRUIT_SMTP_PORT
    - RECRUIT_SMTP_USERNAME
    - RECRUIT_SMTP_PASSWORD
    """
    if not is_smtp_configured():
        raise SMTPConfigurationError(
            "SMTP is not configured. Set RECRUIT_SMTP_HOST, RECRUIT_SMTP_PORT, "
            "RECRUIT_SMTP_USERNAME, and RECRUIT_SMTP_PASSWORD."
        )

    email_message = EmailMessage()
    email_message["From"] = settings.smtp_username
    email_message["To"] = to_email
    email_message["Subject"] = subject
    email_message.set_content(body)

    tls_context = ssl.create_default_context()

    try:
        with smtplib.SMTP(settings.smtp_host, int(settings.smtp_port), timeout=30) as smtp:
            smtp.ehlo()
            smtp.starttls(context=tls_context)
            smtp.ehlo()
            smtp.login(settings.smtp_username, settings.smtp_password)
            smtp.send_message(email_message)
    except (smtplib.SMTPException, OSError) as exc:
        raise EmailDispatchError(f"Failed to send email via SMTP: {exc}") from exc
