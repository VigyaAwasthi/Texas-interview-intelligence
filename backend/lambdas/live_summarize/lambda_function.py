import os, json, time
import boto3

ddb = boto3.resource("dynamodb")
bedrock = boto3.client("bedrock-runtime")

TABLE = os.environ["TABLE_NAME"]
MODEL_ID = os.environ["BEDROCK_MODEL_ID"]

def _resp(code, body):
    return {
        "statusCode": code,
        "headers": {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*"},
        "body": json.dumps(body)
    }

def _bedrock_text(prompt: str, max_tokens: int = 900) -> str:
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
    question_id = (body.get("question_id") or "").strip()
    question_text = (body.get("question_text") or "").strip()
    answer_text = (body.get("answer_text") or "").strip()

    if not interview_id or not question_id or not answer_text:
        return _resp(400, {"error": "interview_id, question_id, and answer_text are required"})

    table = ddb.Table(TABLE)

    item = table.get_item(Key={"interview_id": interview_id}).get("Item", {})
    corrections = item.get("intervieweeCorrections", "")
    priorities = item.get("priorityQuestions", [])
    extra_context = item.get("intervieweeExtraContext", "")

    prompt = f"""You are a real-time interview copilot.
Goal: increase interview efficiency and accuracy, and help validate assumptions.
Keep output short and structured. Do not invent facts.

Interviewee corrections / nuance (if any):
{corrections}

Interviewee priority questions (if any): {priorities}
Extra context (if any): {extra_context}

Current question:
{question_id}: {question_text}

Answer (live notes/transcript):
{answer_text}

Return EXACTLY in this format:

## Live summary (3 bullets)
- ...
- ...
- ...

## Key claims we can tentatively record (2–4)
- ...

## Uncertainties / what to verify (2–4)
- ...

## Best follow-up question (1)
Follow-up: ...

## AI right/wrong check (send to interviewee after)
Ask them: “Is this summary accurate? What’s missing or wrong?”
""".strip()

    live_summary = _bedrock_text(prompt, max_tokens=900)

    now = int(time.time())
    segment = {
        "ts": now,
        "question_id": question_id,
        "question_text": question_text,
        "answer_text": answer_text,
        "live_summary": live_summary
    }

    table.update_item(
        Key={"interview_id": interview_id},
        UpdateExpression=(
            "SET lastUpdated=:t, #s=:s, "
            "#seg = list_append(if_not_exists(#seg, :empty), :newseg)"
        ),
        ExpressionAttributeNames={
            "#s": "status",
            "#seg": "segments"
        },
        ExpressionAttributeValues={
            ":t": now,
            ":s": "INTERVIEW_IN_PROGRESS",
            ":empty": [],
            ":newseg": [segment]
        }
    )

    return _resp(200, {"status": "INTERVIEW_IN_PROGRESS", "live_summary": live_summary})
