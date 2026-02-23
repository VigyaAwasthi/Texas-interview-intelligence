# Texas Interview Intelligence Platform 

AI-powered interview preparation + live interview copilot + post-interview reporting — **fully serverless on AWS**.

This repo contains:
- **Frontend** (dashboard with tabs: Company Profile, Interviewer Brief, Interviewee Packet, Notes)
- **Backend Lambda microservices** (API Gateway → Lambda → S3/DynamoDB/Bedrock)
- **Docs & demo assets** (slides, architecture diagram, screenshots folder)

---

## What the product does

### 1) Pre-interview preparation
- Upload a business case document
- Extract text + NLP signals
- Generate:
  - Company Profile
  - Interviewee Packet (6 questions + nuance capture)
  - Interviewer Brief (question bank + rubric + flow)

### 2) Live interview copilot
- Interviewee submits corrections + selects priority questions
- During the interview: paste transcript/notes → get:
  - 3-bullet summaries
  - key claims
  - uncertainties to verify
  - best follow-up question
- All segments are appended chronologically

### 3) Post-interview reporting
- Generate a final After-Interview Report:
  - corrected assumptions
  - validated vs unvalidated
  - Texas 30/60/90 action plan
  - risks + mitigations
  - stakeholder-ready recap

---

## Architecture (serverless AWS)

- **Frontend UI** → **API Gateway** → **Lambda microservices**
- **Amazon S3** stores raw uploads + extracted text + generated artifacts
- **DynamoDB** stores workflow state (1 row per `interview_id`)
- **Amazon Bedrock (Nova Lite 2)** powers generation

See: `docs/architecture.mmd.md`

---

## Repository structure

```
texas-interview-intelligence/
  frontend/                          
  backend/
    lambdas/
      create_org/lambda_function.py
      process_docs/lambda_function.py
      generate_company_profile/lambda_function.py
      generate_packet/lambda_function.py
      generate_brief/lambda_function.py
      submit_interviewee/lambda_function.py
      live_summarize/lambda_function.py
      close_interview/lambda_function.py
    .env.example
  infrastructure/
    api-gateway-routes.json          
  docs/
    Texas_Interview_Intelligence_IMPROVED.pptx
    architecture.mmd.md
    media/
      screenshots/                                      
```

---

## S3 bucket layout (used by the workflow)

```
uploads/<interview_id>/...                 # raw uploaded case documents
extracted/<interview_id>/source.txt        # extracted text (grounding source)
extracted/<interview_id>/signals.json      # entities + key phrases 
outputs/<interview_id>/company_profile.md
outputs/<interview_id>/packet.md
outputs/<interview_id>/brief.md
outputs/<interview_id>/after_report.md
```

---

## API endpoints (API Gateway)

All endpoints are **POST** and accept JSON body.

Base path: `/interview`

- `/create` → `create_org`
- `/process` → `process_docs`
- `/company-profile` → `generate_company_profile`
- `/packet` → `generate_packet`
- `/brief` → `generate_brief`
- `/interviewee` → `submit_interviewee`
- `/live` → `live_summarize`
- `/close` → `close_interview`

See: `infrastructure/api-gateway-routes.json`

---

## Lambda environment variables

Use `backend/.env.example` as the reference.

At minimum:
- `TABLE_NAME`
- `BUCKET_NAME`
- `BEDROCK_MODEL_ID`

---

## End-to-end walkthrough (demo steps)

1) Create session
   - Call `/interview/create`
   - Save returned `interview_id`

2) Upload case document
   - Upload to S3 at: `uploads/<interview_id>/<filename>`
   - Keep the object key as `s3Key`

3) Process docs
   - Call `/interview/process` with:
     ```json
     {"interview_id":"...","s3Key":"uploads/<id>/<file>.pdf"}
     ```

4) Generate artifacts
   - `/interview/company-profile`
   - `/interview/packet`
   - `/interview/brief`

5) Interviewee nuance
   - `/interview/interviewee` with corrections + selected Qs

6) Live interview
   - Call `/interview/live` repeatedly with answer text

7) Close interview
   - `/interview/close` generates the final report

---

## Slides

The final presentation deck is included at:
- `docs/Texas_Interview_Intelligence.pptx`

---

## Notes
- For OCR/text extraction, PDFs/images work best with `Textract DetectDocumentText`.
- Hackathon MVP kept modularity: **each Lambda owns one stage** and DynamoDB stores the workflow state.
