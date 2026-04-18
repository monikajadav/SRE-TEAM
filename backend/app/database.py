"""
Omni-SRE — Supabase Database Client

Uses httpx + PostgREST directly to avoid the heavy supabase SDK
dependency chain (storage3 → pyiceberg → C compiler).

Provides table operations and RPC calls against Supabase's REST API.
"""

import logging
from typing import Any, Optional

import httpx

from app.config import SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, validate_env

logger = logging.getLogger("omni_sre.database")

# ── Singleton holder ────────────────────────────────────────────────
_client: Optional["SupabaseClient"] = None


class SupabaseClient:
    """
    Lightweight Supabase REST client using httpx.

    Supports:
      - table(name).select(...).is_(col, val).execute()
      - table(name).update(data).eq(col, val).execute()
      - rpc(fn_name, params).execute()
    """

    def __init__(self, url: str, key: str) -> None:
        self.base_url = url.rstrip("/")
        self.rest_url = f"{self.base_url}/rest/v1"
        self.headers = {
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        }
        self._http = httpx.Client(timeout=30.0)

    # ── Table query builder ─────────────────────────────────────────

    def table(self, name: str) -> "TableQuery":
        return TableQuery(self, name)

    # ── RPC caller ──────────────────────────────────────────────────

    def rpc(self, fn_name: str, params: dict[str, Any] | None = None) -> "RPCQuery":
        return RPCQuery(self, fn_name, params or {})


class _Response:
    """Minimal response wrapper matching the shape our code expects."""

    def __init__(self, data: Any) -> None:
        self.data = data


class TableQuery:
    """Chainable query builder for PostgREST."""

    def __init__(self, client: SupabaseClient, table: str) -> None:
        self._client = client
        self._table = table
        self._select_cols: str = "*"
        self._filters: list[str] = []
        self._update_data: dict[str, Any] | None = None
        self._method: str = "GET"

    # ── SELECT ──────────────────────────────────────────────────────

    def select(self, columns: str = "*") -> "TableQuery":
        self._select_cols = columns
        self._method = "GET"
        return self

    # ── UPDATE ──────────────────────────────────────────────────────

    def update(self, data: dict[str, Any]) -> "TableQuery":
        self._update_data = data
        self._method = "PATCH"
        return self

    # ── Filters ─────────────────────────────────────────────────────

    def eq(self, column: str, value: Any) -> "TableQuery":
        self._filters.append(f"{column}=eq.{value}")
        return self

    def is_(self, column: str, value: str) -> "TableQuery":
        self._filters.append(f"{column}=is.{value}")
        return self

    # ── Execute ─────────────────────────────────────────────────────

    def execute(self) -> _Response:
        url = f"{self._client.rest_url}/{self._table}"

        params_str = "&".join(self._filters)
        if self._method == "GET":
            if self._select_cols != "*":
                params_str = f"select={self._select_cols}" + (
                    f"&{params_str}" if params_str else ""
                )
            resp = self._client._http.get(
                url,
                headers=self._client.headers,
                params=params_str,
            )
        elif self._method == "PATCH":
            full_url = f"{url}?{params_str}" if params_str else url
            resp = self._client._http.patch(
                full_url,
                headers=self._client.headers,
                json=self._update_data,
            )
        else:
            raise ValueError(f"Unsupported method: {self._method}")

        resp.raise_for_status()
        return _Response(resp.json() if resp.text else [])


class RPCQuery:
    """Calls a Supabase/Postgres RPC function."""

    def __init__(
        self, client: SupabaseClient, fn_name: str, params: dict[str, Any]
    ) -> None:
        self._client = client
        self._fn_name = fn_name
        self._params = params

    def execute(self) -> _Response:
        url = f"{self._client.rest_url}/rpc/{self._fn_name}"
        resp = self._client._http.post(
            url,
            headers=self._client.headers,
            json=self._params,
        )
        resp.raise_for_status()
        return _Response(resp.json() if resp.text else [])


# ── Public accessor ─────────────────────────────────────────────────


def get_supabase_client() -> SupabaseClient:
    """
    Return the shared Supabase client, creating it on first call.

    Raises
    ------
    EnvironmentError
        If SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY are not set.
    """
    global _client

    if _client is not None:
        return _client

    validate_env()

    logger.info("Initializing Supabase REST client → %s", SUPABASE_URL)
    _client = SupabaseClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    logger.info("✅ Supabase client ready.")

    return _client
