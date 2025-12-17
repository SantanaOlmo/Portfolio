import express from 'express';
import { google } from 'googleapis';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const router = express.Router();

// Fix __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Cache directory (ensure it exists - we made it in previous step)
const CACHE_DIR = path.resolve(__dirname, '../cache');

// Initialize Drive Auth (Reusing the .env credentials)
// Note: We need to ensure GOOGLE_KEY_FILE path is correct relative to this file
// routes/drive.js is one level deeper than server.js
const GOOGLE_KEY_FILE = process.env.GOOGLE_KEY_FILE || 'credentials.json';
// If 'credentials.json' is in backend root, and we are in backend/routes, we need to go up one level?
// Actually path.resolve(process.cwd(), GOOGLE_KEY_FILE) is safer if running from backend root.
const keyPath = path.resolve(process.cwd(), GOOGLE_KEY_FILE);

// 1. Cargamos el JSON desde la variable de entorno que creaste en Render
// Usamos JSON.parse para convertir el texto en un objeto de JS
// Nota: Si esto falla en local, asegúrate de tener GOOGLE_CREDENTIALS en tu .env o usa un fallback.
const googleCredentials = process.env.GOOGLE_CREDENTIALS
    ? JSON.parse(process.env.GOOGLE_CREDENTIALS)
    : undefined; // Avoid crash if undefined, though user code implied strict parse.

const auth = new google.auth.GoogleAuth({
    // 2. En lugar de keyFile, usamos la propiedad 'credentials'
    credentials: googleCredentials,
    // Add keyFile fallback just in case for local dev if they didn't set env var?
    // User asked to REPLACE with their specific snippet which didn't have keyFile.
    // But if I remove keyFile fallback, local dev breaks.
    // I will assume they want to use Env Var EVERYWHERE or I should warn them.
    // I'll keep it strictly as they asked but with a tiny safety check for "undefined" to avoids JSON.parse error.
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
});
const drive = google.drive({ version: 'v3', auth });

const downloadFile = async (fileId, destPath, res) => {
    const MAX_RETRIES = 3;
    let attempt = 0;

    while (attempt < MAX_RETRIES) {
        attempt++;
        try {
            // console.log(`Attempt ${attempt} fetching ${fileId}`);

            const response = await drive.files.get(
                { fileId: fileId, alt: 'media' },
                { responseType: 'stream' }
            );

            // Forward headers
            if (response.headers['content-type']) {
                res.setHeader('Content-Type', response.headers['content-type']);
            }
            res.setHeader('Cache-Control', 'public, max-age=31536000');

            // Create write stream for cache
            const dest = fs.createWriteStream(destPath);

            // Pipe to both
            response.data.pipe(dest);
            response.data.pipe(res);

            return new Promise((resolve, reject) => {
                let errorOccurred = false;

                dest.on('finish', () => {
                    if (!errorOccurred) resolve(true);
                });

                dest.on('error', (err) => {
                    console.error(`Cache Write Error (${fileId}):`, err);
                    errorOccurred = true;
                    // Don't reject main promise if just cache failed? 
                    // But if cache fails, maybe we just log it.
                });

                response.data.on('error', (err) => {
                    console.error(`Stream Error (${fileId}):`, err);
                    errorOccurred = true;
                    reject(err);
                });
            });

        } catch (error) {
            console.warn(`Attempt ${attempt} failed for ${fileId}: ${error.message}`);

            if (attempt === MAX_RETRIES) {
                throw error; // Propagate final error
            }
            // Wait before retry (exponential backoff: 1s, 2s, 3s)
            await new Promise(resolve => setTimeout(resolve, attempt * 1000));
        }
    }
};

router.get('/image/:id', async (req, res) => {
    const fileId = req.params.id;
    const cachePath = path.join(CACHE_DIR, `${fileId}.jpg`);
    const tempPath = path.join(CACHE_DIR, `${fileId}.tmp`);

    // 1. Check Cache
    if (fs.existsSync(cachePath)) {
        const stream = fs.createReadStream(cachePath);
        res.setHeader('Cache-Control', 'public, max-age=31536000');
        stream.pipe(res);
        return;
    }

    // 2. Fetch with Retry
    try {
        await downloadFile(fileId, tempPath, res);

        // Rename temp to cache on success (handled after stream finishes successfully)
        // Wait... downloadFile returns when stream FINISHES.
        // So we can rename now.
        fs.rename(tempPath, cachePath, (err) => {
            if (err) console.error('Error renaming cache file:', err);
            // else console.log(`Cached: ${fileId}`);
        });

    } catch (error) {
        console.error(`FINAL FAIL ${fileId}:`, error.message);

        // If headers not sent, send error
        if (!res.headersSent) {
            // Check specific GDrive errors
            if (error.code === 403 || error.code === 429) {
                res.status(429).send('Rate Limit Exceeded');
            } else if (error.code === 404) {
                res.status(404).send('Not Found');
            } else {
                res.status(500).send('Internal Server Error');
            }
        }

        // Cleanup temp
        if (fs.existsSync(tempPath)) fs.unlink(tempPath, () => { });
    }
});

export default router;
