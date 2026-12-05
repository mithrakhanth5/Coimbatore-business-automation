# Pilot Statement of Work (SOW) & Proposal

**Client:** [Client Name]  
**Date:** [YYYY-MM-DD]  
**Prepared By:** [Your Name / Brand]  
**Flagship Reference Offer:** Sales & Operations Automation (INR 25,000 + INR 3,000/month support)

---

## 1. Executive Summary & Objective
[Summarize the business problem, agreed baseline, and measurable target outcome.]

## 2. Current Process & Pain
- **Current workflow:**  
- **Measured bottleneck / error rate:**  

## 3. Proposed Workflow (TO-BE)
Example flagship flow: Enquiry capture → Draft quotation → Manager approval → Send → Follow-up → Order status → Daily report.
- **Orchestration:** n8n (client-owned instance where practical)
- **Data / Integrations:** [Approved APIs / DB]
- **Human Approval Gates:** [Where manager approval is required]

## 4. Deliverables (In Scope)
- [Deliverable 1]
- [Deliverable 2]
- Workflow exports, architecture diagram, configuration inventory (no plaintext secrets), user guide, and runbook.

## 5. Exclusions (Out of Scope)
- Taxes (GST as applicable), hosting/VPS, third-party API fees, and software licences unless explicitly included.
- PLC/machinery control or unsupported/unauthorized system integrations.
- New features or scope changes (handled via Change Request).

## 6. Assumptions & Dependencies
- Client provides named process owner, test data, and authorized API/system credentials before build starts.
- Written approval obtained prior to production access.

## 7. Acceptance Criteria
1. Happy path produces expected output for representative inputs.
2. Invalid/missing data is rejected or routed for review.
3. Duplicate events do not create duplicate orders or messages.
4. API outage triggers retry/alert without data loss.
5. Unauthorized access is blocked.
6. Backup and rollback demonstrated.
7. Process owner signs UAT acceptance.

## 8. Timeline
- **Estimated Duration:** [e.g., 5–10 working days for small pilot] (begins after written approval, advance payment, and authorized access).

## 9. Pricing & Payment Milestones
- **Implementation Fee:** INR [25,000]
  - **50% (INR [12,500]):** On signed SOW / before development
  - **30% (INR [7,500]):** On working demo acceptance
  - **20% (INR [5,000]):** On final acceptance / handover
- **Managed Support (Optional / Recommended):** INR [3,000]/month (monitoring, incident triage per response window, monthly backup/credential review, monthly value report).

## 10. Commercial Terms & Security Checklist
- [ ] NDA (if required)
- [ ] Authorized access & least-privilege credentials
- [ ] Data handling & AI provider approval
- [ ] Ownership & licensing (including n8n licensing check)
- [ ] Change control, warranty, SLA, termination & exit

## 11. Sign-Off
**Client Authorized Signatory:** ______________________ **Date:** __________  
**Consultant:** ____________________________________ **Date:** __________
