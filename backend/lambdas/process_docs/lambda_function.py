import os, json, time
import boto3

s3 = boto3.client("s3")
ddb = boto3.resource("dynamodb")
textract = boto3.client("textract")
comprehend = boto3.client("comprehend")

BUCKET = os.environ["BUCKET_NAME"]
TABLE = os.environ["TABLE_NAME"]

def _resp(code, body):
    return {
        "statusCode": code,
        "headers": {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*"},
        "body": json.dumps(body)
    }

def _extract_text_pdf_sync(bucket, key):
    resp = textract.detect_document_text(
        Document={"S3Object": {"Bucket": bucket, "Name": key}}
    )
    lines = []
    for b in resp.get("Blocks", []):
        if b.get("BlockType") == "LINE":
            lines.append(b.get("Text", ""))
    return "\n".join(lines).strip()

def _nlp_signals(text):
    if not text:
        return {"entities": [], "keyPhrases": []}
    sample = text[:4500]
    ents = comprehend.detect_entities(Text=sample, LanguageCode="en").get("Entities", [])
    kps = comprehend.detect_key_phrases(Text=sample, LanguageCode="en").get("KeyPhrases", [])
    entities = sorted(list({e.get("Text","") for e in ents if e.get("Text")}), key=str.lower)[:30]
    key_phrases = sorted(list({k.get("Text","") for k in kps if k.get("Text")}), key=str.lower)[:30]
    return {"entities": entities, "keyPhrases": key_phrases}

def lambda_handler(event, context):
    body = json.loads(event.get("body") or "{}")
    interview_id = (body.get("interview_id") or "").strip()
    s3_key = (body.get("s3Key") or body.get("s3_key") or "").strip()

    if not interview_id or not s3_key:
        return _resp(400, {"error": "interview_id and s3Key are required"})

    lower = s3_key.lower()
    if lower.endswith(".pdf") or lower.endswith(".png") or lower.endswith(".jpg") or lower.endswith(".jpeg"):
        text = _extract_text_pdf_sync(BUCKET, s3_key)
    else:
        text = f"Uploaded file: {s3_key}\nNote: For Textract OCR, upload a PDF or image. DOCX requires a different extraction step."

    signals = _nlp_signals(text)

    source_key = f"extracted/{interview_id}/source.txt"
    signals_key = f"extracted/{interview_id}/signals.json"

    s3.put_object(Bucket=BUCKET, Key=source_key, Body=text.encode("utf-8"))
    s3.put_object(Bucket=BUCKET, Key=signals_key, Body=json.dumps(signals, indent=2).encode("utf-8"))

    table = ddb.Table(TABLE)
    now = int(time.time())
    table.update_item(
        Key={"interview_id": interview_id},
        UpdateExpression="SET lastUpdated=:t, #s=:s, sourceTextKey=:sk, signalsKey=:gk, s3Key=:in",
        ExpressionAttributeNames={"#s": "status"},
        ExpressionAttributeValues={
            ":t": now,
            ":s": "READY_FOR_GENERATION",
            ":sk": source_key,
            ":gk": signals_key,
            ":in": s3_key
        }
    )

    return _resp(200, {
        "status": "READY_FOR_GENERATION",
        "sourceTextKey": source_key,
        "signalsKey": signals_key
    })
