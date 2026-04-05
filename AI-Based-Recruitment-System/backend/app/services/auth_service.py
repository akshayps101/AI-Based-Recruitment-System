import json
import secrets
from pathlib import Path
from typing import Any

from fastapi import HTTPException, status

from app.models.schemas import ForgotPasswordRequest, LoginRequest, RegisterRequest


class AuthService:
    def __init__(self, users_file: Path, legacy_users_file: Path | None = None) -> None:
        self.users_file = users_file
        self.legacy_users_file = legacy_users_file
        self.users_file.parent.mkdir(parents=True, exist_ok=True)
        if self.legacy_users_file:
            self.legacy_users_file.parent.mkdir(parents=True, exist_ok=True)
        self._ensure_users_file()

    @staticmethod
    def _normalize_username(username: str) -> str:
        return username.strip().lower()

    def _ensure_users_file(self) -> None:
        users_payload: dict[str, dict[str, str]] = {}

        if self.legacy_users_file and self.legacy_users_file.exists():
            users_payload.update(self._read_users(self.legacy_users_file))

        if self.users_file.exists():
            users_payload.update(self._read_users(self.users_file))

        # Keep both files aligned if either one already exists.
        self._write_users(users_payload)

    @staticmethod
    def _read_users(file_path: Path) -> dict[str, dict[str, str]]:
        try:
            with file_path.open("r", encoding="utf-8") as source:
                payload: Any = json.load(source)
        except (json.JSONDecodeError, FileNotFoundError):
            return {}

        if not isinstance(payload, dict):
            return {}

        normalized: dict[str, dict[str, str]] = {}
        for username, details in payload.items():
            if not isinstance(details, dict):
                continue
            normalized_username = AuthService._normalize_username(str(username))
            password = str(details.get("password", ""))
            name = str(details.get("name", normalized_username)).strip() or normalized_username
            if normalized_username and password:
                normalized[normalized_username] = {"password": password, "name": name}
        return normalized

    def _write_users(self, users: dict[str, dict[str, str]]) -> None:
        for file_path in filter(None, [self.users_file, self.legacy_users_file]):
            with file_path.open("w", encoding="utf-8") as target:
                json.dump(users, target, indent=2)

    def _load_users(self) -> dict[str, dict[str, str]]:
        users = self._read_users(self.users_file)
        if self.legacy_users_file and self.legacy_users_file.exists():
            legacy_users = self._read_users(self.legacy_users_file)
            users = {**legacy_users, **users}
        # Keep the file valid even if it was manually corrupted.
        self._write_users(users)
        return users

    def login(self, payload: LoginRequest) -> dict[str, Any]:
        users = self._load_users()
        username = self._normalize_username(payload.username)
        user = users.get(username)

        if not user or user.get("password") != payload.password:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid username or password.",
            )

        return {
            "access_token": secrets.token_urlsafe(32),
            "token_type": "bearer",
            "user": {
                "username": username,
                "name": user.get("name") or username,
            },
        }

    def register(self, payload: RegisterRequest) -> dict[str, str]:
        users = self._load_users()
        username = self._normalize_username(payload.username)

        if not username:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username is required.",
            )

        if username in users:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Username already exists.",
            )

        users[username] = {
            "password": payload.password,
            "name": (payload.name or payload.username).strip() or username,
        }
        self._write_users(users)

        return {"message": "Account created successfully. Please sign in."}

    def forgot_password(self, payload: ForgotPasswordRequest) -> dict[str, str]:
        users = self._load_users()
        username = self._normalize_username(payload.username)
        user = users.get(username)

        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found.",
            )

        user["password"] = payload.new_password
        users[username] = user
        self._write_users(users)

        return {"message": "Password reset successful. Please sign in with the new password."}
