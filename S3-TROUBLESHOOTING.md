# S3 Image Upload Troubleshooting

## Current Issue
The S3 URL is correct: `https://amazon-s3-screenshot.s3.us-east-2.amazonaws.com/uploads/1767121145458-5z04k3.png`
But the image fails to load in the browser.

## Step-by-Step Fix

### 1. Verify the File Exists in S3

1. Go to your S3 bucket: https://s3.console.aws.amazon.com/
2. Click on `amazon-s3-screenshot`
3. Navigate to the `uploads/` folder
4. Verify the file `1767121145458-5z04k3.png` exists
5. **Try opening the file directly** - click on it and see if you can view it in the browser

**If you can't view it directly**, the file isn't publicly accessible.

### 2. Check Block Public Access Settings

1. In your S3 bucket, go to **Permissions** tab
2. Scroll to **"Block public access (bucket settings)"**
3. Click **"Edit"**
4. **Uncheck "Block all public access"** (or configure more granularly)
5. Click **"Save changes"** and confirm

### 3. Verify Bucket Policy

1. Still in **Permissions** tab
2. Scroll to **"Bucket policy"**
3. Make sure you have this policy (replace `amazon-s3-screenshot` with your bucket name):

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

4. Click **"Save changes"**

### 4. Verify CORS Configuration

1. Still in **Permissions** tab
2. Scroll to **"Cross-origin resource sharing (CORS)"**
3. Click **"Edit"**
4. Make sure you have this configuration:

```json
[
  {
    "AllowedHeaders": [
      "*"
    ],
    "AllowedMethods": [
      "GET",
      "HEAD"
    ],
    "AllowedOrigins": [
      "*"
    ],
    "ExposeHeaders": [
      "ETag"
    ],
    "MaxAgeSeconds": 3000
  }
]
```

5. Click **"Save changes"**

### 5. Test the URL Directly

1. Copy the S3 URL: `https://amazon-s3-screenshot.s3.us-east-2.amazonaws.com/uploads/1767121145458-5z04k3.png`
2. Paste it in a new browser tab
3. **If it loads**: CORS/permissions are working, but there might be a caching issue
4. **If it doesn't load**: You'll see the error (403 Forbidden, 404 Not Found, etc.)

### 6. Check Browser Console

After deploying the updated code, check the browser console. You should now see:
- HTTP Status code (403, 404, etc.)
- Response details

This will tell us exactly what's wrong.

## Common Issues

### 403 Forbidden
- **Cause**: Bucket policy or Block Public Access is blocking access
- **Fix**: Follow steps 2 and 3 above

### 404 Not Found
- **Cause**: File doesn't exist or path is wrong
- **Fix**: Check step 1 - verify file exists in S3

### CORS Error
- **Cause**: CORS not configured or wrong origin
- **Fix**: Follow step 4 above, or add your specific domain to AllowedOrigins

### Image loads in S3 but not on site
- **Cause**: CORS issue or browser caching
- **Fix**: Clear browser cache, hard refresh (Cmd+Shift+R), check CORS config

## Quick Test

After making changes:

1. **Wait 1-2 minutes** for AWS changes to propagate
2. **Clear browser cache** (Cmd+Shift+R or Ctrl+Shift+R)
3. **Try the URL directly** in a new tab
4. **Check the browser console** for detailed error messages
5. **Check Network tab** in DevTools to see the actual HTTP response

## Still Not Working?

If after all these steps it still doesn't work:

1. Check the **Network tab** in browser DevTools
2. Find the failed image request
3. Look at the **Response** tab - what error message do you see?
4. Share that error message for further debugging

