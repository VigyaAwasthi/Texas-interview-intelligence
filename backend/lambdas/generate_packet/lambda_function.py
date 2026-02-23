import os, json, time
import boto3

s3 = boto3.client("s3")
ddb = boto3.resource("dynamodb")
bedrock = boto3.client("bedrock-runtime")

BUCKET = os.environ["BUCKET_NAME"]
TABLE = os.environ["TABLE_NAME"]
MODEL_ID = os.environ["BEDROCK_MODEL_ID"]

def _resp(code, body):
    return {
        "statusCode": code,
        "headers": {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*"},
        "body": json.dumps(body)
    }

def _bedrock_text(prompt: str, max_tokens: int = 1300) -> str:
    payload = {
        "messages": [{"role": "user", "content": [{"text": prompt}]}],
        "inferenceConfig": {"maxTokens": max_tokens, "temperature": 0.25, "topP": 0.9}
    }
    out = bedrock.invoke_model(
        modelId=MODEL_ID,
        contentType="application/json",
        accept="application/json",
        body=json.dumps(payload)
    )
    data = json.loads(out["body"].read())
    output_msg = (data.get("output", {}) or {}).get("message", {}) or {}
    blocks = output_msg.get("content", []) or []
    text = "".join([b.get("text", "") for b in blocks if isinstance(b, dict)]).strip()
    if not text:
        text = (data.get("outputText") or "").strip()
    return text

def lambda_handler(event, context):
    body = json.loads(event.get("body") or "{}")
    interview_id = (body.get("interview_id") or "").strip()

    if not interview_id:
        return _resp(400, {"error": "interview_id is required"})

    table = ddb.Table(TABLE)
    item = table.get_item(Key={"interview_id": interview_id}).get("Item")
    if not item:
        return _resp(404, {"error": "Interview not found", "interview_id": interview_id})

    source_key = item.get("sourceTextKey")
    signals_key = item.get("signalsKey")
    org_name = item.get("orgName", "Texas Market Interview")

    if not source_key or not signals_key:
        return _resp(400, {"error": "Missing sourceTextKey or signalsKey. Run process_docs first."})

    source_text = s3.get_object(Bucket=BUCKET, Key=source_key)["Body"].read().decode("utf-8")
    signals = json.loads(s3.get_object(Bucket=BUCKET, Key=signals_key)["Body"].read().decode("utf-8"))

    texas_lens = (
        "Texas Market Lens:\n"
        "- Focus on Texas go-to-market and operational constraints\n"
        "- Use city-level considerations when possible (Austin/Dallas/Houston/San Antonio)\n"
        "- Highlight local partnerships, labor, logistics, and regulatory considerations\n"
    )

    prompt = f"""You are generating an INTERVIEWEE READ-AHEAD PACKET to improve interview efficiency.
Rules:
- Do not invent facts. If missing, say "Not found in provided sources."
- Keep it 1 page in tone (tight and skimmable).
- Output must include 6 numbered questions and ask the interviewee to select 2–3.

{texas_lens}

Signals (optional):
Entities: {signals.get("entities", [])}
Key Phrases: {signals.get("keyPhrases", [])}

SOURCES:
{source_text}

OUTPUT FORMAT (follow exactly):

# Interviewee Read-Ahead Packet: {org_name}

## What we think we understand so far (6 bullets max)
- ...

## What we might be missing (nuance check)
Please tell us what we got wrong or missed. Bullet your corrections.

## Choose 2–3 questions you'd like us to focus on
Q1) ...
Q2) ...
Q3) ...
Q4) ...
Q5) ...
Q6) ...

## Anything else you want us to know before the interview
(2–3 bullets)
""".strip()

    packet_text = _bedrock_text(prompt, max_tokens=1300)

    out_key = f"outputs/{interview_id}/packet.md"
    s3.put_object(Bucket=BUCKET, Key=out_key, Body=packet_text.encode("utf-8"))

    now = int(time.time())
    table.update_item(
        Key={"interview_id": interview_id},
        UpdateExpression="SET #s=:s, lastUpdated=:t, packetKey=:pk, packetText=:pt",
        ExpressionAttributeNames={"#s": "status"},
        ExpressionAttributeValues={
            ":s": "PACKET_GENERATED",
            ":t": now,
            ":pk": out_key,
            ":pt": packet_text
        }
    )

    return _resp(200, {"status": "PACKET_GENERATED", "packetKey": out_key, "packetText": packet_text})
