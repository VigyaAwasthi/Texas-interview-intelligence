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

def _bedrock_text(prompt: str, max_tokens: int = 2200) -> str:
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
        "- Translate insights to Texas launch implications and constraints\n"
        "- Prefer concrete operating metrics and 30/60/90 day plans\n"
    )

    prompt = f"""You are an expert interview strategist. Create an INTERVIEWER BRIEF that increases efficiency and quality.
Rules:
- Do not invent facts. If missing, say "Not found in provided sources."
- Not role-based. This brief should work for any interviewer.
- Use simple, skimmable formatting.
- Keep it 2–3 pages worth of content (not a book).

GOAL:
This is for a Texas-market interview preparation workflow. It must include:
1) Executive snapshot (8 bullets max)
2) “What we might be wrong about” (nuance risks + assumptions to validate)
3) Interview flow (4 phases with timing for a 30–45 min call)
4) Question bank (12 questions) grouped into 4 categories:
   - Market & Texas Fit (3)
   - Operations & Execution (3)
   - Strategy & Growth (3)
   - Risks & Unknowns (3)
   Each question must include a one-line “Why this matters” and one suggested follow-up.
5) Scorecard rubric (simple 1–5 scale) for: clarity, evidence, Texas relevance, operational realism, risk awareness
6) Output must end with: “Next action: Send packet to interviewee for corrections.”

{texas_lens}

Signals (optional):
Entities: {signals.get("entities", [])}
Key Phrases: {signals.get("keyPhrases", [])}

SOURCES:
{source_text}

OUTPUT FORMAT (follow exactly):

# Interviewer Brief: {org_name}

## Executive snapshot
- ...

## What we might be wrong about (assumptions to validate)
- ...

## Interview flow (30–45 min)
Phase 1 (min 0–5): ...
Phase 2 (min 5–20): ...
Phase 3 (min 20–35): ...
Phase 4 (min 35–45): ...

## Question bank (with why + follow-up)
### Market & Texas Fit
1) ...
Why this matters: ...
Follow-up: ...

2) ...
Why this matters: ...
Follow-up: ...

3) ...
Why this matters: ...
Follow-up: ...

### Operations & Execution
4) ...
Why this matters: ...
Follow-up: ...

5) ...
Why this matters: ...
Follow-up: ...

6) ...
Why this matters: ...
Follow-up: ...

### Strategy & Growth
7) ...
Why this matters: ...
Follow-up: ...

8) ...
Why this matters: ...
Follow-up: ...

9) ...
Why this matters: ...
Follow-up: ...

### Risks & Unknowns
10) ...
Why this matters: ...
Follow-up: ...

11) ...
Why this matters: ...
Follow-up: ...

12) ...
Why this matters: ...
Follow-up: ...

## Scorecard (1–5)
- Clarity:
- Evidence:
- Texas relevance:
- Operational realism:
- Risk awareness:

Next action: Send packet to interviewee for corrections.
""".strip()

    brief_text = _bedrock_text(prompt, max_tokens=2200)

    out_key = f"outputs/{interview_id}/brief.md"
    s3.put_object(Bucket=BUCKET, Key=out_key, Body=brief_text.encode("utf-8"))

    now = int(time.time())
    table.update_item(
        Key={"interview_id": interview_id},
        UpdateExpression="SET #s=:s, lastUpdated=:t, briefKey=:bk, briefText=:bt",
        ExpressionAttributeNames={"#s": "status"},
        ExpressionAttributeValues={
            ":s": "BRIEF_GENERATED",
            ":t": now,
            ":bk": out_key,
            ":bt": brief_text
        }
    )

    return _resp(200, {"status": "BRIEF_GENERATED", "briefKey": out_key, "briefText": brief_text})
