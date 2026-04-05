import json
from pathlib import Path
from threading import RLock
from typing import Any


class JsonStore:
    def __init__(self, file_path: Path) -> None:
        self.file_path = file_path
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = RLock()

        if not self.file_path.exists():
            self._write_items([])

    def _read_items(self) -> list[dict[str, Any]]:
        with self.file_path.open("r", encoding="utf-8") as source:
            try:
                payload = json.load(source)
            except json.JSONDecodeError:
                payload = []

        if not isinstance(payload, list):
            return []
        return payload

    def _write_items(self, items: list[dict[str, Any]]) -> None:
        with self.file_path.open("w", encoding="utf-8") as target:
            json.dump(items, target, indent=2)

    def list_items(self) -> list[dict[str, Any]]:
        with self._lock:
            return self._read_items()

    def save_items(self, items: list[dict[str, Any]]) -> None:
        with self._lock:
            self._write_items(items)

    def append_item(self, item: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            items = self._read_items()
            items.append(item)
            self._write_items(items)
        return item

    def get_by_id(self, item_id: str) -> dict[str, Any] | None:
        with self._lock:
            items = self._read_items()
        return next((item for item in items if item.get("id") == item_id), None)
