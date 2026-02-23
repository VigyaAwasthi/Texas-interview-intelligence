import os, json, time, uuid
import boto3

ddb = boto3.resource("dynamodb")
TABLE = os.environ["TABLE_NAME"]

def _resp(code, body):
    return {
        "statusCode": code,
        "headers": {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*"},
        "body": json.dumps(body)
    }

def lambda_handler(event, context):
    body = json.loads(event.get("body") or "{}")

    org_name = (body.get("orgName") or body.get("org_name") or "").strip() or "Texas Market Interview"
    location = (body.get("location") or "").strip() or "Texas"
    interviewee_name = (body.get("intervieweeName") or body.get("interviewee_name") or "").strip()
    date = (body.get("date") or "").strip()
    s3_key = (body.get("s3Key") or body.get("s3_key") or "").strip()
    linkedin_text = (body.get("linkedinText") or "").strip()

    interview_id = str(uuid.uuid4())
    now = int(time.time())

    table = ddb.Table(TABLE)
    item = {
        "interview_id": interview_id,
        "orgName": org_name,
        "location": location,
        "intervieweeName": interviewee_name,
        "date": date,
        "s3Key": s3_key,
        "linkedinText": linkedin_text,
        "status": "CREATED",
        "createdAt": now,
        "lastUpdated": now
    }
    table.put_item(Item=item)

    return _resp(200, {"status": "CREATED", "interview_id": interview_id, "item": item})
