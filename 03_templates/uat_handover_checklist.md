# Testing, Deployment & Handover Checklist

**Project:**  
**Client:**  
**Process Owner:**  

## 1. Acceptance Tests (UAT)
| Test | Expected Evidence | Pass (Y/N) | Notes |
| --- | --- | --- | --- |
| Happy path | Correct output for representative inputs | | |
| Invalid / missing data | Rejected or routed for review | | |
| Duplicate event | No duplicate order or message | | |
| API outage | Retry / alert without data loss | | |
| Permissions | Unauthorized access blocked | | |
| Recovery | Backup and rollback demonstrated | | |
| UAT Sign-off | Process owner signs acceptance | | |

## 2. Production Deployment Checklist
- [ ] Approved change window
- [ ] Pre-deployment backup verified
- [ ] Production credentials configured (no plaintext secrets in docs)
- [ ] Environment configuration verified
- [ ] Monitoring & error alerts active
- [ ] Rollback owner assigned
- [ ] Smoke test passed
- [ ] Business owner confirmation received

## 3. Handover Package
- [ ] Workflow exports (n8n JSON)
- [ ] Architecture diagram
- [ ] Configuration inventory (no plaintext secrets)
- [ ] User guide & operational runbook
- [ ] UAT test results
- [ ] Training recording (if authorized)
- [ ] Support contacts & escalation path

## 4. Acceptance & Change Request Record
- **Open Defects:**  
- **Accepted By / Date:**  
- **Change Requested (if any):**  
- **Impact on Cost / Schedule:**  
- **Approved By:**  
