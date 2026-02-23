```mermaid
flowchart LR
  U[User / Browser] --> FE[Frontend UI (Dashboard + Tabs)]
  FE --> APIGW[API Gateway]

  APIGW --> L1[Lambda: create_org]
  APIGW --> L2[Lambda: process_docs]
  APIGW --> L3[Lambda: generate_company_profile]
  APIGW --> L4[Lambda: generate_packet]
  APIGW --> L5[Lambda: generate_brief]
  APIGW --> L6[Lambda: submit_interviewee]
  APIGW --> L7[Lambda: live_summarize]
  APIGW --> L8[Lambda: close_interview]

  L2 --> S3[(Amazon S3)]
  L3 --> S3
  L4 --> S3
  L5 --> S3
  L8 --> S3

  L1 --> DDB[(DynamoDB)]
  L2 --> DDB
  L3 --> DDB
  L4 --> DDB
  L5 --> DDB
  L6 --> DDB
  L7 --> DDB
  L8 --> DDB

  L3 --> BR[Amazon Bedrock (Nova Lite 2)]
  L4 --> BR
  L5 --> BR
  L7 --> BR
  L8 --> BR

  S3 --- P1[uploads/<interview_id>/]
  S3 --- P2[extracted/<interview_id>/source.txt + signals.json]
  S3 --- P3[outputs/<interview_id>/(profile, packet, brief, report)]
```
