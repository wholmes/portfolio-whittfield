const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

// Parse multipart form data using busboy-like approach (works in Vercel serverless)
function parseMultipartFormData(req) {
  return new Promise((resolve, reject) => {
    const contentType = req.headers['content-type'] || '';
    const boundaryMatch = contentType.match(/boundary=([^;]+)/);
    
    if (!boundaryMatch) {
      return reject(new Error('No boundary found in Content-Type header'));
    }

    const boundary = '--' + boundaryMatch[1];
    const chunks = [];

    req.on('data', (chunk) => {
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const buffer = Buffer.concat(chunks);
        const parts = buffer.toString('binary').split(boundary);
        const fields = {};
        let file = null;

        for (const part of parts) {
          if (!part.trim() || part.trim() === '--') continue;
          
          const headerEnd = part.indexOf('\r\n\r\n');
          if (headerEnd === -1) continue;
          
          const headers = part.substring(0, headerEnd);
          const body = part.substring(headerEnd + 4);
          
          const nameMatch = headers.match(/name="([^"]+)"/);
          const filenameMatch = headers.match(/filename="([^"]+)"/);
          
          if (filenameMatch && nameMatch) {
            // It's a file
            const filename = filenameMatch[1];
            const contentTypeMatch = headers.match(/Content-Type:\s*([^\r\n]+)/);
            const contentType = contentTypeMatch ? contentTypeMatch[1].trim() : 'application/octet-stream';
            
            // Remove trailing boundary markers
            const fileData = body.replace(/\r\n--$/, '').replace(/\r\n$/, '');
            
            file = {
              filename: filename,
              contentType: contentType,
              data: Buffer.from(fileData, 'binary')
            };
          } else if (nameMatch) {
            // It's a regular field
            const fieldName = nameMatch[1];
            const value = body.replace(/\r\n--$/, '').replace(/\r\n$/, '');
            fields[fieldName] = value;
          }
        }

        resolve({ fields, file });
      } catch (error) {
        reject(error);
      }
    });

    req.on('error', reject);
  });
}

async function uploadImage(req, res) {
  try {
    const { fields, file } = await parseMultipartFormData(req);

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Validate file type (images and videos)
    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml'];
    const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'];
    const allowedImageExtensions = ['.jpg', '.jpeg', '.png', '.svg'];
    const allowedVideoExtensions = ['.mp4', '.webm', '.mov', '.avi'];
    const allowedTypes = [...allowedImageTypes, ...allowedVideoTypes];
    const allowedExtensions = [...allowedImageExtensions, ...allowedVideoExtensions];
    
    const ext = path.extname(file.filename).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      return res.status(400).json({ error: 'Invalid file type. Only JPG, PNG, SVG, MP4, WebM, MOV, and AVI are allowed.' });
    }
    
    const isVideo = allowedVideoExtensions.includes(ext);

    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const filename = `${timestamp}-${randomStr}${ext}`;
    
    // Check if S3 is configured (use S3) or local (use filesystem)
    const s3Bucket = process.env.S3_BUCKET_NAME;
    const s3Region = process.env.AWS_REGION || 'us-east-1';
    const useS3 = s3Bucket && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY;
    
    let url;
    
    if (useS3) {
      // Upload to S3
      try {
        const s3Client = new S3Client({
          region: s3Region,
          credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
          }
        });

        // Determine S3 key (path in bucket)
        const s3Key = `uploads/${filename}`;
        
        // Upload to S3
        // Note: ACL is not used - bucket policy handles public access
        const command = new PutObjectCommand({
          Bucket: s3Bucket,
          Key: s3Key,
          Body: file.data,
          ContentType: file.contentType
        });

        await s3Client.send(command);

        // Construct URL
        // Use S3_BASE_URL if provided (for CDN), otherwise use standard S3 URL
        if (process.env.S3_BASE_URL) {
          url = `${process.env.S3_BASE_URL.replace(/\/$/, '')}/${s3Key}`;
        } else {
          url = `https://${s3Bucket}.s3.${s3Region}.amazonaws.com/${s3Key}`;
        }
      } catch (s3Error) {
        console.error('S3 upload error:', s3Error);
        return res.status(500).json({ 
          error: 'Failed to upload to S3: ' + (s3Error.message || 'Unknown error')
        });
      }
    } else {
      // Local development: save to filesystem
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      
      // Create uploads directory if it doesn't exist
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const filePath = path.join(uploadsDir, filename);
      
      // Save file
      fs.writeFileSync(filePath, file.data);
      
      // Return the URL path
      url = `/uploads/${filename}`;
    }

    res.json({ 
      success: true, 
      url: url,
      filename: filename,
      mediaType: isVideo ? 'video' : 'image'
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    
    // If it's an auth error, return 401
    if (error.message && error.message.includes('Unauthorized')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    res.status(500).json({ error: error.message || 'Failed to upload image' });
  }
}

module.exports = async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'POST') {
    // Check authentication first
    const token = require('../lib/auth').getTokenFromHeader(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const decoded = require('../lib/auth').verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    
    req.user = decoded;
    return uploadImage(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
};

