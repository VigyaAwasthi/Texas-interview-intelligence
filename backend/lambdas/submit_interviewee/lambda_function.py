import os, json, time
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

    interview_id = (body.get("interview_id") or "").strip()
    corrections = (body.get("corrections") or body.get("intervieweeCorrections") or "").strip()
    priority_questions = body.get("priority_questions") or body.get("priorityQuestions") or []
    extra_context = (body.get("extra_context") or body.get("intervieweeExtraContext") or "").strip()

    if not interview_id:
        return _resp(400, {"error": "interview_id is required"})

    if not isinstance(priority_questions, list):
        return _resp(400, {"error": "priority_questions/priorityQuestions must be a list, e.g. ['Q2','Q5']"})

    if len(priority_questions) > 3:
        priority_questions = priority_questions[:3]

    table = ddb.Table(TABLE)
    now = int(time.time())

    table.update_item(
        Key={"interview_id": interview_id},
        UpdateExpression="SET lastUpdated=:t, intervieweeCorrections=:c, priorityQuestions=:pq, intervieweeExtraContext=:x, #s=:s",
        ExpressionAttributeNames={"#s": "status"},
        ExpressionAttributeValues={
            ":t": now,
            ":c": corrections,
            ":pq": priority_questions,
            ":x": extra_context,
            ":s": "INTERVIEWEE_INPUT_RECEIVED"
        }
    )

    return _resp(200, {
        "status": "INTERVIEWEE_INPUT_RECEIVED",
        "saved": {
            "intervieweeCorrections": corrections,
            "priorityQuestions": priority_questions,
            "intervieweeExtraContext": extra_context
        }
    })
