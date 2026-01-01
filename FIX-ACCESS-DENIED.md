# Fix S3 Access Denied Error

You're getting `AccessDenied` which means the bucket isn't allowing public read access. Follow these steps:

## Step 1: Disable Block Public Access

1. Go to S3 Console: https://s3.console.aws.amazon.com/
2. Click on your bucket: `amazon-s3-screenshot`
3. Go to **Permissions** tab
4. Scroll to **"Block public access (bucket settings)"**
5. Click **"Edit"**
6. **Uncheck ALL 4 boxes**:
   - ☐ Block all public access
   - ☐ Block public access to buckets and objects granted through new access control lists (ACLs)
   - ☐ Block public access to buckets and objects granted through any access control lists (ACLs)
   - ☐ Block public access to buckets and objects granted through new public bucket or access point policies
   - ☐ Block public and cross-account access to buckets and objects through any public bucket or access point policies
7. Click **"Save changes"**
8. Type `confirm` and click **"Confirm"**

## Step 2: Add Bucket Policy

1. Still in **Permissions** tab
2. Scroll to **"Bucket policy"**
3. Click **"Edit"**
4. Paste this policy (replace `amazon-s3-screenshot` with your bucket name if different):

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

5. Click **"Save changes"**

## Step 3: Verify CORS (Optional but Recommended)

1. Still in **Permissions** tab
2. Scroll to **"Cross-origin resource sharing (CORS)"**
3. Click **"Edit"**
4. Paste this:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

5. Click **"Save changes"**

## Step 4: Test

1. Wait 30-60 seconds for changes to propagate
2. Try opening the URL directly: `https://amazon-s3-screenshot.s3.us-east-2.amazonaws.com/uploads/1767121145458-5z04k3.png`
3. It should now load the image

## Important Notes

- **Block Public Access** must be disabled for the bucket policy to work
- The bucket policy allows public read access **only** to files in the `uploads/` folder
- Files outside `uploads/` remain private
- This is safe - you're only allowing public read, not write access

## Still Getting Access Denied?

If you still get Access Denied after these steps:

1. **Check the file path** - Make sure the file is actually in the `uploads/` folder in S3
2. **Check the bucket name** - Make sure it matches exactly: `amazon-s3-screenshot`
3. **Check the region** - Make sure it's `us-east-2`
4. **Wait a bit longer** - AWS changes can take 1-2 minutes to propagate

## Security Note

This configuration allows anyone to view images in your `uploads/` folder. This is typically fine for portfolio screenshots, but if you need private images, you'll need a different approach (signed URLs, CloudFront, etc.).

