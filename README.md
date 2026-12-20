# Frost Trap — Deception-First Honeypot & Serverless SOC

Built for **Winter Hacks (Bharat Builds Tour)**.

## Website Pages (Full Navigable App)
1. **Public Train Portal (`index.html` — *WinterRail Live Status*):** A clean Northern Railway winter fog delay tracker with live station progress timeline, train search, corridor fog filter, and PNR/Helpline enquiry. Normal passengers check train delays with **zero alert noise**. *(Includes a "Hide Bar" toggle for pure disguise mode.)*
2. **SOC Command Center (`soc.html` — *Frost Trap*):** Dark-mode cyber war room with a live India telemetry map, terminal log, Threat Intelligence panel, Noise Suppression metric, Export Incident Report button, custom HTTP probe bar, and one-click simulation controls.
3. **How It Works & Live Attack Lab (`architecture.html`):** Visual AWS pipeline (`API Gateway -> Lambda -> DynamoDB / SNS`) plus 4 interactive test buttons showing the real request vs. the fake decoy response sent to attackers.

## AWS Serverless Backend (`backend/lambda_function.py` + `template.yaml`)
- **Amazon API Gateway (`ANY /` & `ANY /{proxy+}`):** Routes normal requests and hidden canary probes (`/api/v1/admin/export`, `/.env`, `?is_admin=true`, SQLi query probes) to Lambda.
- **AWS Lambda (`FrostTrapEngine`):** Feeds realistic **fake decoy JSON** to trapped bots instead of revealing detection.
- **Amazon DynamoDB (`FrostTrapLogs`):** Records every `[SAFE]` and `[TRAPPED]` request for live SOC visualization.
- **Amazon SNS (`FrostTrapAlerts`):** Sends deduplicated email alerts **only** on real trapped threats (zero alert fatigue).

## Quick Local Run (No AWS Account Needed)
Open `C:\Users\Hai\.gemini\antigravity\scratch\frost-trap` in VS Code, trust the workspace, and open **`index.html`** with **Live Server**.
Use the top navigation bar to move between:
- `1. Public Train Portal` (`index.html`)
- `2. SOC Command Center` (`soc.html`)
- `3. How It Works & Attack Lab` (`architecture.html`)

## Connecting Live AWS
1. Follow [`backend/AWS_SETUP.md`](backend/AWS_SETUP.md) (or deploy `template.yaml` with `sam deploy --guided`).
2. Paste your API Gateway Invoke URL into `config.js` (`API_BASE_URL`).
