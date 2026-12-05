# /// script
# requires-python = ">=3.11"
# dependencies = ["mcp==1.28.0"]
# ///
"""Expose a review-only month close through local STDIO."""
import json
from pathlib import Path
import subprocess
from typing import Any, Literal

from mcp.server.fastmcp import FastMCP
from mcp.types import ToolAnnotations

server = FastMCP("oiyo-kr-month-close")
cli = Path(__file__).with_name("month-close.mjs")


@server.tool(
    structured_output=True,
    annotations=ToolAnnotations(
        readOnlyHint=True, destructiveHint=False, idempotentHint=True, openWorldHint=False
    ),
)
def review_kr_month_close(input: dict[str, Any]) -> dict[str, Any]:
    """Review redacted Korean bank/card CSV, control totals and optional self-filing checklist.

    input must have month (YYYY-MM) and statements (list of objects with id,
    source bank/card, csv, statementOut and statementIn in KRW).
    Optional filing has today (YYYY-MM-DD), vat and employer booleans.
    Use de-identified transaction details when the MCP host can see tool input.
    """
    try:
        result = subprocess.run(
            ["node", str(cli), "review", "-"],
            input=json.dumps({"input": input}, ensure_ascii=False),
            capture_output=True,
            text=True,
            encoding="utf-8",
            timeout=20,
            check=False,
        )
    except (subprocess.TimeoutExpired, OSError):
        raise ValueError("Node.js 실행 환경과 입력 크기를 확인하세요.") from None
    if result.returncode:
        raise ValueError(result.stderr.strip())
    return json.loads(result.stdout)


@server.tool(
    structured_output=True,
    annotations=ToolAnnotations(
        readOnlyHint=True, destructiveHint=False, idempotentHint=True, openWorldHint=False
    ),
)
def get_kr_hometax_download_guide(
    kind: Literal["all", "card_sales", "cash_sales", "card_purchases", "cash_purchases", "tax_invoices"] = "all",
) -> dict[str, Any]:
    """Explain how the business owner can find and download their own records in Korea's HomeTax.

    This guide returns official menu names and links. It requires no login,
    API key, identifiers or financial records and performs no portal actions.
    """
    path = Path(__file__).resolve().parent.parent / "references" / "hometax-download.json"
    guide = json.loads(path.read_text(encoding="utf-8"))
    if kind != "all":
        guide["sections"] = {kind: guide["sections"][kind]}
    return guide


if __name__ == "__main__":
    server.run(transport="stdio")
