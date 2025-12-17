import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Convert import.meta.url to __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
    console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function createAdmin() {
    const email = 'alberto16166@gmail.com';
    const password = 'DIAdora23050600';

    console.log(`Checking if user ${email} exists...`);

    // 1. Check if user exists (by listing users, limited to 1 by email if possible, 
    // but auth.admin.listUsers doesn't filter by email directly in all versions.
    // Better to try create and catch error, or listUsers.

    // We can try to sign in? No, that requires email confirmation usually.
    // We will try createUser.

    const { data, error } = await supabase.auth.admin.createUser({
        email: email,
        password: password,
        email_confirm: true // Auto confirm
    });

    if (error) {
        if (error.message.includes('already registered') || error.status === 422) {
            console.log('User already exists. Updating password to ensure access...');
            // Get user ID
            const { data: { users } } = await supabase.auth.admin.listUsers();
            const user = users.find(u => u.email === email);

            if (user) {
                const { error: updateError } = await supabase.auth.admin.updateUserById(
                    user.id,
                    { password: password }
                );
                if (updateError) {
                    console.error('Error updating password:', updateError.message);
                } else {
                    console.log('Password updated successfully.');
                }
            } else {
                console.error('Could not find user in list to update.');
            }

        } else {
            console.error('Error creating user:', error.message);
        }
    } else {
        console.log(`User ${email} created successfully! ID: ${data.user.id}`);
    }
}

createAdmin();
