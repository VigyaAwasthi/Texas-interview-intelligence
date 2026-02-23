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

def _bedrock_text(prompt: str, max_tokens: int = 1400) -> str:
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
        return _resp(404, {"error": "Interview not found"})

    org_name = item.get("orgName", "Texas Market Interview")
    source_key = item.get("sourceTextKey")
    signals_key = item.get("signalsKey")
    linkedin_text = item.get("linkedinText", "")

    if not source_key or not signals_key:
        return _resp(400, {"error": "Missing sourceTextKey/signalsKey. Run process_docs first."})

    source_text = s3.get_object(Bucket=BUCKET, Key=source_key)["Body"].read().decode("utf-8")
    signals = json.loads(s3.get_object(Bucket=BUCKET, Key=signals_key)["Body"].read().decode("utf-8"))

    prompt = f"""You are generating a Company Profile section for an interview-prep product focused on the Texas market.
Rules:
- Do not invent facts. If unknown, say "Unknown / needs validation."
- Keep each section short and skimmable (2–5 bullets or 2–3 sentences).
- Make it Texas-relevant when possible.

Use these sections and output EXACTLY in this Markdown structure:

# Company Profile: {org_name}

## Company Overview
(2–3 sentences)

## Market Context (Texas lens)
- Bullet
- Bullet
- Bullet

## Recent News & Developments
- Bullet
- Bullet
- Bullet

## Key People
- Name — Title: 1 sentence why they matter
- Name — Title: ...

## Open Questions (what we still need to learn)
- Bullet
- Bullet
- Bullet

Signals (optional):
Entities: {signals.get("entities", [])}
Key Phrases: {signals.get("keyPhrases", [])}

Optional LinkedIn text (may be empty):
{linkedin_text}

SOURCES:
{source_text}
""".strip()

    profile_md = _bedrock_text(prompt, max_tokens=1400)

    out_key = f"outputs/{interview_id}/company_profile.md"
    s3.put_object(Bucket=BUCKET, Key=out_key, Body=profile_md.encode("utf-8"))

    now = int(time.time())
    table.update_item(
        Key={"interview_id": interview_id},
        UpdateExpression="SET lastUpdated=:t, #s=:s, companyProfileKey=:k, companyProfileText=:p",
        ExpressionAttributeNames={"#s": "status"},
        ExpressionAttributeValues={
            ":t": now,
            ":s": "COMPANY_PROFILE_READY",
            ":k": out_key,
            ":p": profile_md
        }
    )

    return _resp(200, {"status": "COMPANY_PROFILE_READY", "companyProfileKey": out_key, "companyProfileText": profile_md})
