# S3 Setup Guide

## Finding Your AWS Credentials

### 1. AWS Access Key ID and Secret Access Key

**Option A: Using IAM (Recommended)**

1. Go to [AWS Console](https://console.aws.amazon.com/)
2. Find IAM by:
   - **Method 1**: Type "IAM" in the top search bar (magnifying glass icon)
   - **Method 2**: Click "Services" (top left) → Look for "Security, Identity, & Compliance" section → Click "IAM"
   - **Method 3**: Go directly to https://console.aws.amazon.com/iam/
3. Click **Users** in the left sidebar
4. Click on your user (or create a new one if needed)
5. Go to the **Security credentials** tab
6. Scroll down to **Access keys**
7. Click **Create access key**
8. Select **Application running outside AWS** (for Vercel/serverless)
9. Click **Next** and then **Create access key**
10. **IMPORTANT**: Copy both values immediately - you won't be able to see the secret key again!
   - **Access key ID** → `AWS_ACCESS_KEY_ID`
   - **Secret access key** → `AWS_SECRET_ACCESS_KEY`

**Option B: If you already have AWS credentials**

If you already have AWS access keys from a previous setup, you can use those. Just make sure they have S3 permissions.

**Security Note**: Make sure the IAM user has these permissions:
- `s3:PutObject`
- `s3:PutObjectAcl`
- `s3:GetObject` (optional, for reading)

You can attach the `AmazonS3FullAccess` policy, or create a custom policy for just your bucket.

### 2. AWS Region

1. Go to [AWS S3 Console](https://s3.console.aws.amazon.com/)
2. Click on your bucket name
3. Go to the **Properties** tab
4. Look for **AWS Region** (e.g., `us-east-1`, `us-west-2`, `eu-west-1`)
5. This value → `AWS_REGION`

**Common Regions:**
- `us-east-1` (N. Virginia)
- `us-west-2` (Oregon)
- `eu-west-1` (Ireland)
- `ap-southeast-1` (Singapore)

### 3. S3 Bucket Name

1. Go to [AWS S3 Console](https://s3.console.aws.amazon.com/)
2. You'll see a list of your buckets
3. The bucket name is displayed in the list (e.g., `my-portfolio-uploads`)
4. This value → `S3_BUCKET_NAME`

**If you need to create a bucket:**
1. Click **Create bucket**
2. Enter a unique bucket name (must be globally unique)
3. Choose your region
4. Uncheck "Block all public access" if you want public images (or configure bucket policy)
5. Click **Create bucket**

## Setting Up Environment Variables

### For Local Development (.env.local):

```bash
AWS_ACCESS_KEY_ID=your_access_key_id_here
AWS_SECRET_ACCESS_KEY=your_secret_access_key_here
AWS_REGION=us-east-1
S3_BUCKET_NAME=your-bucket-name
S3_BASE_URL=https://your-cdn-url.com  # Optional: if using CloudFront CDN
```

### For Vercel:

1. Go to your Vercel project dashboard
2. Click **Settings** → **Environment Variables**
3. Add each variable:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION`
   - `S3_BUCKET_NAME`
   - `S3_BASE_URL` (optional)
4. Select which environments to apply to (Production, Preview, Development)
5. Click **Save**

## S3 Bucket Permissions

Make sure your bucket allows public read access for uploaded images:

### Option 1: Bucket Policy (Recommended)

Add this policy to your bucket (replace `your-bucket-name`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-bucket-name/uploads/*"
    }
  ]
}
```

### Option 2: Block Public Access Settings

1. Go to your bucket → **Permissions** tab
2. Click **Edit** under "Block public access"
3. Uncheck "Block all public access" (or configure more granularly)
4. Save changes

## Testing

Once configured, test the upload:
1. Go to your admin interface
2. Add/edit a project
3. Try uploading an image
4. Check your S3 bucket - you should see the file in the `uploads/` folder

