# Teammate AWS Setup Guide (~20 Minutes, Cost: ₹0 Free Tier)

Send this file + `lambda_function.py` to your teammate who has the AWS account.
**Important:** At the top-right of the AWS Console, select region **Asia Pacific (Mumbai) `ap-south-1`** before starting so all 4 services live in the same region.

---

## Step 1: Create DynamoDB Table (3 mins)
1. Open **DynamoDB** in AWS Console → click **Create table**.
2. **Table name:** `FrostTrapLogs`
3. **Partition key:** `request_id` (type: `String`)
4. Leave default settings → click **Create table**.

---

## Step 2: Create SNS Email Alert Topic (3 mins)
1. Open **Amazon SNS** → click **Topics** → **Create topic**.
2. Choose **Standard** → **Name:** `FrostTrapAlerts` → click **Create topic**.
3. Copy the **Topic ARN** (looks like `arn:aws:sns:ap-south-1:123456789012:FrostTrapAlerts`) — you need it in Step 3.
4. Click **Create subscription**:
   - **Protocol:** `Email`
   - **Endpoint:** Your team's demo email address
5. **CRITICAL:** Open that email inbox and click **"Confirm subscription"** right away! (If you skip this, AWS will NOT send alerts.)

---

## Step 3: Create AWS Lambda Function (8 mins)
1. Open **AWS Lambda** → click **Create function**.
2. **Author from scratch**:
   - **Function name:** `FrostTrapEngine`
   - **Runtime:** `Python 3.12`
   - Click **Create function**.
3. Scroll to **Code source** → open `lambda_function.py` → replace all code with the contents of `backend/lambda_function.py` → click **Deploy**.
4. Go to **Configuration** → **Environment variables** → **Edit** → add these 3 variables:
   - `TABLE_NAME` = `FrostTrapLogs`
   - `SNS_TOPIC_ARN` = *(paste the ARN from Step 2)*
   - `ALERT_COOLDOWN_SECONDS` = `15`
5. Go to **Configuration** → **Permissions** → click the blue **Execution role** link (opens IAM in a new tab):
   - Click **Add permissions** → **Attach policies**.
   - Search and attach **`AmazonDynamoDBFullAccess`** and **`AmazonSNSFullAccess`**.

---

## Step 4: Create API Gateway & Send URL Back (6 mins)
1. Open **API Gateway** → click **Create API** → choose **HTTP API** (**Build**).
2. **Add integration:** Select **Lambda** → pick `FrostTrapEngine` → **API name:** `FrostTrapAPI` → click **Next**.
3. **Configure routes (VERY IMPORTANT!):**
   - Route 1: Method **`ANY`**, Resource path **`/`** → Integration: `FrostTrapEngine`
   - Route 2: Method **`ANY`**, Resource path **`/{proxy+}`** → Integration: `FrostTrapEngine`
   *(Having `/{proxy+}` ensures hidden trap paths like `/api/v1/admin/export` reach Lambda!)*
4. Click **Next** → leave Stage as `$default` (auto-deploy on) → **Create**.
5. In the left menu of your new API, click **CORS** → **Configure**:
   - `Access-Control-Allow-Origin`: `*`
   - `Access-Control-Allow-Methods`: `GET, POST, OPTIONS`
   - `Access-Control-Allow-Headers`: `*`
   - Click **Save**.
6. Go back to the API overview, copy the **Invoke URL** (example: `https://xyz123.execute-api.ap-south-1.amazonaws.com` — no trailing slash), and send that single link to your teammate!

---

## Step 5: Connect & Test
1. Paste that **Invoke URL** into `config.js` (`API_BASE_URL: "https://..."`).
2. Open `demo.html` (or `index.html` + `soc.html` side by side).
3. Search a train → verify green arc & `[SAFE]` log & **0 emails**.
4. Click **SIMULATE BOT RECON** → verify red lasers & `[TRAPPED]` log & **1 alert email arrives in your inbox**!
