"""
Omni-SRE — Pydantic Data Models

Defines the canonical schemas used across the API layer,
database operations, and RAG pipeline.
"""

from __future__ import annotations

from typing import Optional
from pydantic import BaseModel, Field


# ── Incident ────────────────────────────────────────────────────────


class Incident(BaseModel):
    """Full incident record as stored in Supabase."""

    id: str = Field(..., description="Unique incident identifier (UUID)")
    workspace_id: str = Field(..., description="Workspace this incident belongs to")
    title: str = Field(..., description="Short incident title")
    description: str = Field(default="", description="Detailed incident description")
    resolution: str = Field(default="", description="Steps taken to resolve the incident")
    embedding: Optional[list[float]] = Field(
        default=None,
        description="384-dim vector from all-MiniLM-L6-v2 (None if not yet generated)",
    )


class IncidentMatch(BaseModel):
    """Lightweight projection returned by RAG memory search."""

    title: str
    description: str
    resolution: str


# ── API Responses ───────────────────────────────────────────────────


class SyncResponse(BaseModel):
    """Response body for POST /api/embeddings/sync."""

    processed: int = Field(..., description="Total rows fetched for processing")
    updated: int = Field(..., description="Rows successfully updated with embeddings")


class HealthResponse(BaseModel):
    """Response body for GET /api/health."""

    status: str = "ok"
    service: str = "omni-sre-backend"
