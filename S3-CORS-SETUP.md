# S3 CORS Configuration

If your images uploaded to S3 are not showing up on your website, you likely need to configure CORS (Cross-Origin Resource Sharing) on your S3 bucket.

## How to Configure CORS

1. Go to your S3 bucket in AWS Console: https://s3.console.aws.amazon.com/
2. Click on your bucket name (`amazon-s3-screenshot`)
3. Click the **"Permissions"** tab
4. Scroll down to **"Cross-origin resource sharing (CORS)"**
5. Click **"Edit"**
6. Paste this CORS configuration:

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

7. Click **"Save changes"**

## What This Does

- **AllowedOrigins**: `*` allows any website to load images (you can restrict this to your domain later)
- **AllowedMethods**: `GET` and `HEAD` allow browsers to fetch and check images
- **AllowedHeaders**: Allows all headers (needed for proper image loading)
- **MaxAgeSeconds**: How long browsers cache the CORS policy

## For Production (More Secure)

If you want to restrict to specific domains, replace `"*"` with your actual domain:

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
      "https://your-portfolio-domain.com",
      "https://www.your-portfolio-domain.com",
      "http://localhost:3001"
    ],
    "ExposeHeaders": [
      "ETag"
    ],
    "MaxAgeSeconds": 3000
  }
]
```

## Testing

After configuring CORS:
1. Clear your browser cache
2. Hard refresh (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
3. Try loading the images again

## Troubleshooting

**Images still not showing?**
- Check browser console for CORS errors
- Verify the S3 URL is correct (should start with `https://`)
- Make sure the bucket policy allows public read access
- Check that Block Public Access is disabled for the uploads folder

