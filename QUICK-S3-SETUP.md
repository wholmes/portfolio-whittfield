# Quick S3 Setup - Step by Step

## What You Already Have ✅

From your screenshot, I can see:
- **Bucket Name**: `amazon-s3-screenshot`
- **Region**: `us-east-2` (United States - Ohio)

## What You Need to Get

### Step 1: Get Your AWS Access Keys

**Easiest Method - Use the Search Bar:**

1. In your AWS Console (where you are now), look at the **top search bar** (the one that says "Search" with a magnifying glass)
2. Click in that search bar
3. Type: `IAM`
4. Press Enter or click on "IAM" from the dropdown
5. You should see "IAM" (Identity and Access Management) - click it

**OR use this direct link:**
👉 https://console.aws.amazon.com/iam/

**Once in IAM:**

1. Click **"Users"** in the left sidebar
2. Click on your username (probably "Whittfield" based on your account)
3. Click the **"Security credentials"** tab
4. Scroll down to **"Access keys"** section
5. Click **"Create access key"**
6. Select **"Application running outside AWS"**
7. Click **"Next"** then **"Create access key"**
8. **IMPORTANT**: Copy both values NOW (you won't see the secret again!):
   - **Access key ID** → This is your `AWS_ACCESS_KEY_ID`
   - **Secret access key** → This is your `AWS_SECRET_ACCESS_KEY`

### Step 2: Set Up Your Environment Variables

**For Local Development (.env.local file):**

Create or edit `.env.local` in your project root:

```bash
AWS_ACCESS_KEY_ID=AKIA...your-key-here
AWS_SECRET_ACCESS_KEY=your-secret-key-here
AWS_REGION=us-east-2
S3_BUCKET_NAME=amazon-s3-screenshot
```

**For Vercel:**

1. Go to your Vercel project: https://vercel.com/dashboard
2. Click on your project
3. Go to **Settings** → **Environment Variables**
4. Add each variable:
   - `AWS_ACCESS_KEY_ID` = (paste your access key)
   - `AWS_SECRET_ACCESS_KEY` = (paste your secret key)
   - `AWS_REGION` = `us-east-2`
   - `S3_BUCKET_NAME` = `amazon-s3-screenshot`
5. Select **Production**, **Preview**, and **Development**
6. Click **Save**

## Step 3: Configure S3 Bucket Permissions

Your bucket needs to allow public read access for images. **Important**: Newer S3 buckets have ACLs disabled by default, so we use bucket policies instead.

1. Go back to your S3 bucket: https://s3.console.aws.amazon.com/
2. Click on `amazon-s3-screenshot`
3. Click the **"Permissions"** tab

4. **First, configure Block Public Access:**
   - Click **"Edit"** under "Block public access"
   - Uncheck **"Block all public access"** (or configure more granularly)
   - Click **"Save changes"** and confirm

5. **Then, add Bucket Policy:**
   - Scroll to **"Bucket policy"**
   - Click **"Edit"** and paste this (replace `amazon-s3-screenshot` with your bucket name):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::amazon-s3-screenshot/uploads/*"
    }
  ]
}
```

6. Click **"Save changes"**

**Note**: The upload code doesn't use ACLs (which are disabled by default). The bucket policy handles public access.

## Step 4: Test It!

1. Start your local server (if testing locally)
2. Go to your admin interface
3. Try uploading an image to a project screenshot
4. Check your S3 bucket - you should see the file in the `uploads/` folder!

## Troubleshooting

**If you can't find IAM:**
- Try the direct link: https://console.aws.amazon.com/iam/
- Make sure you're logged in as the root account or an admin user
- Some accounts restrict IAM access - you may need to contact your AWS administrator

**If upload fails:**
- Check that your IAM user has `s3:PutObject` and `s3:PutObjectAcl` permissions
- Verify the bucket policy allows public reads
- Check that Block Public Access is disabled for the uploads folder

