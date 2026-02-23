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

def _bedrock_text(prompt: str, max_tokens: int = 1800) -> str:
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
    if not text:
        raise Exception(f"Nova response parsed empty. Keys: {list(data.keys())}")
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

    org_name = item.get("orgName", "Texas Market Interview")

    packet_text = item.get("packetText", "")
    brief_text = item.get("briefText", "")
    corrections = item.get("intervieweeCorrections", "")
    priorities = item.get("priorityQuestions", [])
    extra_context = item.get("intervieweeExtraContext", "")

    segments = item.get("segments", [])
    if not isinstance(segments, list):
        segments = []

    seg_lines = []
    for seg in segments[-20:]:
        qid = seg.get("question_id", "")
        qtx = seg.get("question_text", "")
        ans = seg.get("answer_text", "")
        summ = seg.get("live_summary", "")
        seg_lines.append(f"{qid}: {qtx}\nAnswer: {ans}\nAI Live Summary:\n{summ}\n")

    interview_trace = "\n---\n".join(seg_lines).strip()

    texas_frame = (
        "Texas Outcomes framing to include:\n"
        "- What success looks like for Texas in 30/60/90 days\n"
        "- City-level or region-level considerations if relevant\n"
        "- Operational constraints: hiring, logistics, partners, regulation\n"
    )

    prompt = f"""You are generating the final “After-Interview Report” for a Texas-market interview.
Rules:
- Do not invent facts. Use only what is present. If unknown, label as “Unknown / needs follow-up.”
- Keep it skimmable and executive-friendly.
- Make the report useful for both business stakeholders and interview operations.
- Separate validated vs unvalidated claims.

INPUTS
Org/Case: {org_name}

Interviewee nuance (corrections / what we got wrong or missed):
{corrections}

Priority questions selected by interviewee: {priorities}
Extra interviewee context: {extra_context}

Pre-interview Packet (for reference):
{packet_text}

Interviewer Brief (for reference):
{brief_text}

Live interview capture (notes + AI summaries):
{interview_trace}

{texas_frame}

OUTPUT FORMAT (follow exactly):

# After-Interview Report: {org_name}

## Executive summary (6 bullets)
- ...

## What changed from our pre-read (nuance captured)
### Corrected assumptions (from interviewee)
- ...
### New information learned
- ...

## Validated vs Unvalidated
### Validated (we have evidence from interview)
- ...
### Unvalidated / needs follow-up
- ...

## Texas action plan (30/60/90 days)
### 30 days
- ...
### 60 days
- ...
### 90 days
- ...

## Risks & mitigations (top 5)
1) Risk: ...
Mitigation: ...

## Recommended next questions (to close gaps)
- ...

## Shareable 5-sentence recap (for stakeholders)
1) ...
2) ...
3) ...
4) ...
5) ...
""".strip()

    report_text = _bedrock_text(prompt, max_tokens=1800)

    out_key = f"outputs/{interview_id}/after_report.md"
    s3.put_object(Bucket=BUCKET, Key=out_key, Body=report_text.encode("utf-8"))

    now = int(time.time())
    table.update_item(
        Key={"interview_id": interview_id},
        UpdateExpression="SET lastUpdated=:t, #s=:s, afterReportKey=:rk, afterReportText=:rt",
        ExpressionAttributeNames={"#s": "status"},
        ExpressionAttributeValues={
            ":t": now,
            ":s": "INTERVIEW_CLOSED",
            ":rk": out_key,
            ":rt": report_text
        }
    )

    return _resp(200, {"status": "INTERVIEW_CLOSED", "afterReportKey": out_key, "afterReportText": report_text})
