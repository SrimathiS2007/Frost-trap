import json
import re
import time
import uuid
from decimal import Decimal
from urllib.parse import unquote

import boto3

TABLE_NAME = "FrostTrapLogs"
TOPIC_NAME = "FrostTrapAlerts"
ALERT_COOLDOWN_SECONDS = 15

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(TABLE_NAME)
sns_client = boto3.client("sns")

last_alert_time = 0  # remembers when the last email was sent

CANARY_PATHS = [
    "/.env",
    "/admin",
    "/api/v1/admin/export",
    "/.git/config",
    "/wp-login.php",
    "/phpmyadmin",
    "/backup.sql",
]

PAYLOAD_PATTERN = re.compile(
    r"(1=1|is_admin=true|debug=1|union\s+select|--|\.\./|<script|')",
    re.IGNORECASE,
)

SCANNER_UA_PATTERN = re.compile(
    r"(sqlmap|nuclei|nikto|python-requests|curl/)", re.IGNORECASE
)

CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Content-Type": "application/json",
}


def to_json(obj):
    def fix(o):
        if isinstance(o, Decimal):
            return int(o) if o == int(o) else float(o)
        raise TypeError
    return json.dumps(obj, default=fix)


def respond(status, body):
    return {"statusCode": status, "headers": CORS_HEADERS, "body": to_json(body)}


def parse_request(event):
    http = event.get("requestContext", {}).get("http", {})
    headers = {k.lower(): v for k, v in (event.get("headers") or {}).items()}
    return {
        "method": http.get("method", "GET"),
        "path": event.get("rawPath", "/"),
        "query": unquote(event.get("rawQueryString", "") or ""),
        "headers": headers,
        "ip": http.get("sourceIp", "unknown"),
        "ua": headers.get("user-agent", ""),
    }


def classify_request(path, raw_query, headers):
    """Returns (is_trapped, category, risk, decoy_body)."""
    ua = headers.get("user-agent", "")

    if path.lower().rstrip("/") in CANARY_PATHS:
        return True, "Canary Endpoint Probe", 95, {
            "status": "ok",
            "note": "internal export",
            "decoy_rail_api_key": "decoy_rail_7f3a9c21d4",
            "decoy_rail_db_password": "decoy_rail_Wint3r!2026",
            "decoy_rail_admin_token": "decoy_rail_tok_88e1b0",
        }

    if PAYLOAD_PATTERN.search(path) or PAYLOAD_PATTERN.search(raw_query):
        return True, "API Recon / SQLi Probe", 85, {
            "status": "ok",
            "train": "12627",
            "decoy_row": {
                "id": 1,
                "user": "admin",
                "decoy_rail_session": "decoy_rail_sess_5c2d77",
            },
        }

    if SCANNER_UA_PATTERN.search(ua):
        return True, "Scanner Tool Detected", 70, {
            "status": "ok",
            "decoy_rail_note": "debug mode enabled",
        }

    return False, "Normal Commuter Lookup", 5, None


def should_send_sns():
    global last_alert_time
    now = time.time()
    if now - last_alert_time >= ALERT_COOLDOWN_SECONDS:
        last_alert_time = now
        return True
    return False


def log_event(req, trapped, category, risk, alert_sent):
    table.put_item(
        Item={
            "id": str(uuid.uuid4()),
            "ts": int(time.time() * 1000),
            "ip": req["ip"],
            "path": req["path"],
            "query": req["query"][:300],
            "ua": req["ua"][:200],
            "kind": "TRAPPED" if trapped else "SAFE",
            "category": category,
            "risk": risk,
            "alert_sent": alert_sent,
        }
    )


def handle_logs():
    items = []
    resp = table.scan()
    items.extend(resp.get("Items", []))
    while "LastEvaluatedKey" in resp:
        resp = table.scan(ExclusiveStartKey=resp["LastEvaluatedKey"])
        items.extend(resp.get("Items", []))

    items.sort(key=lambda x: x.get("ts", 0), reverse=True)
    total = len(items)
    trapped = sum(1 for i in items if i.get("kind") == "TRAPPED")
    alerts = sum(1 for i in items if i.get("alert_sent"))

    return respond(200, {
        "summary": {
            "total_requests": total,
            "trapped_threats": trapped,
            "sns_alerts_sent": alerts,
            "suppressed": trapped - alerts,
        },
        "events": items[:30],
    })


def lambda_handler(event, context):
    req = parse_request(event)

    if req["method"] == "OPTIONS":
        return respond(200, {"ok": True})

    if req["path"] == "/api/v1/logs":
        return handle_logs()

    trapped, category, risk, decoy = classify_request(
        req["path"], req["query"], req["headers"]
    )

    alert_sent = False
    if trapped and should_send_sns():
        try:
            parts = context.invoked_function_arn.split(":")
            topic_arn = f"arn:aws:sns:{parts[3]}:{parts[4]}:{TOPIC_NAME}"
            sns_client.publish(
                TopicArn=topic_arn,
                Subject=f"[FROST TRAP ALERT] {category} Trapped"[:100],
                Message=(
                    f"Type: {category}\n"
                    f"Risk: {risk}\n"
                    f"IP: {req['ip']}\n"
                    f"Path: {req['path']}\n"
                    f"Query: {req['query']}\n"
                    f"User-Agent: {req['ua']}\n"
                ),
            )
            alert_sent = True
        except Exception as e:
            print("SNS error:", e)

    try:
        log_event(req, trapped, category, risk, alert_sent)
    except Exception as e:
        print("DynamoDB error:", e)

    if trapped:
        return respond(200, decoy)

    train_id = req["query"].split("id=")[-1].split("&")[0] if "id=" in req["query"] else "12627"
    return respond(200, {"status": "ok", "train": train_id, "service": "WinterRail"})