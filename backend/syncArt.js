
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { google } from 'googleapis';
import path from 'path';
import { fileURLToPath } from 'url';

// Fix __dirname and __filename for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY; // Use Service Role Key for upserts/admin tasks
const DRIVE_ROOT_FOLDER_ID = process.env.DRIVE_ROOT_FOLDER_ID;
const GOOGLE_KEY_FILE = process.env.GOOGLE_KEY_FILE || 'credentials.json';

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY || !DRIVE_ROOT_FOLDER_ID) {
    console.error('Missing configuration. Please check your .env file.');
    console.error('Required: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, DRIVE_ROOT_FOLDER_ID');
    process.exit(1);
}

// Initialize Supabase
const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY);

// Initialize Drive
const auth = new google.auth.GoogleAuth({
    keyFile: path.resolve(__dirname, GOOGLE_KEY_FILE),
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
});
const drive = google.drive({ version: 'v3', auth });

async function syncArt() {
    console.log('Starting synchronization...');
    // We start from the root folder. 
    // We assume the structure: Root -> Category (Folder) -> Subcategory (Folder) -> Images
    // Or: Root -> Category (Folder) -> Images (if no subcategory, though the user structure implies subfolders)

    await processFolder(DRIVE_ROOT_FOLDER_ID, []);
    console.log('Synchronization complete.');
}

/**
 * Recursive function to process folders with accumulated tags
 * @param {string} folderId 
 * @param {string[]} currentTags - Array of folder names leading to this point
 */
async function processFolder(folderId, currentTags = []) {
    let pageToken = null;

    do {
        const res = await drive.files.list({
            q: `'${folderId}' in parents and trashed = false`,
            fields: 'nextPageToken, files(id, name, mimeType, imageMediaMetadata)',
            pageToken: pageToken,
        });

        const files = res.data.files;
        if (files.length) {
            for (const file of files) {
                if (file.mimeType === 'application/vnd.google-apps.folder') {
                    // It's a folder: Add its name to tags and recurse deeper
                    const newTags = [...currentTags, file.name];
                    console.log(`Found Folder: ${file.name} (Tags: ${newTags.join(', ')})`);
                    await processFolder(file.id, newTags);

                } else if (file.mimeType.includes('image')) {
                    // It's an image: Inherit all tags from path
                    if (currentTags.length > 0) {
                        await upsertImage(file, currentTags);
                    } else {
                        console.warn(`    Skipping image in root (no tags): ${file.name}`);
                    }
                }
            }
        }
        pageToken = res.data.nextPageToken;
    } while (pageToken);
}

async function upsertImage(file, tags) {
    // URL for direct visualization via Backend Proxy
    // Assuming backend runs on port 5000 (standard MERN)
    // We hardcode localhost:5000 here for dev. In prod, this should be an ENV var or relative if served together.
    const directUrl = `http://localhost:5000/api/drive/image/${file.id}`;

    // 1. Upsert Image
    const { width, height } = file.imageMediaMetadata || {};

    const { data: obraData, error: obraError } = await supabase
        .from('obras')
        .upsert({
            drive_id: file.id,
            titulo: file.name,
            url_directa: directUrl,
            width: width || null,
            height: height || null
        }, { onConflict: 'drive_id' })
        .select('id')
        .single();

    if (obraError) {
        console.error(`    Error syncing image ${file.name}:`, obraError.message);
        return;
    }

    const obraId = obraData.id;

    // 2. Handle Tags
    for (const tagName of tags) {
        // Upsert Tag
        let { data: tagData, error: tagError } = await supabase
            .from('tags')
            .select('id')
            .eq('nombre', tagName)
            .single();

        if (!tagData) {
            // Tag doesn't exist, create it
            const { data: newTag, error: createError } = await supabase
                .from('tags')
                .insert({ nombre: tagName })
                .select('id')
                .single();

            if (createError) {
                // Handle concurrency: another process might have created it
                if (createError.code === '23505') { // Unique violation
                    const { data: existingTag } = await supabase
                        .from('tags')
                        .select('id')
                        .eq('nombre', tagName)
                        .single();
                    tagData = existingTag;
                } else {
                    console.error(`    Error creating tag ${tagName}:`, createError.message);
                    continue;
                }
            } else {
                tagData = newTag;
            }
        }

        if (tagData) {
            // 3. Link Obra <-> Tag
            const { error: linkError } = await supabase
                .from('obra_tags')
                .upsert({
                    obra_id: obraId,
                    tag_id: tagData.id
                });

            if (linkError) {
                if (!linkError.message.includes('duplicate key')) {
                    console.error(`    Error linking tag ${tagName}:`, linkError.message);
                }
            }
        }
    }
    process.stdout.write('.');
}

syncArt().catch(console.error);
