"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAnonClient = getAnonClient;
exports.getAdminClient = getAdminClient;
const supabase_js_1 = require("@supabase/supabase-js");
let _anonClient = null;
let _adminClient = null;
function getAnonClient() {
    if (!_anonClient) {
        const url = process.env.SUPABASE_URL;
        const key = process.env.SUPABASE_ANON_KEY;
        if (!url || !key)
            throw new Error('SUPABASE_URL / SUPABASE_ANON_KEY not set');
        _anonClient = (0, supabase_js_1.createClient)(url, key);
    }
    return _anonClient;
}
function getAdminClient() {
    if (!_adminClient) {
        const url = process.env.SUPABASE_URL;
        const key = process.env.SUPABASE_SERVICE_KEY;
        if (!url || !key)
            throw new Error('SUPABASE_SERVICE_KEY not set');
        _adminClient = (0, supabase_js_1.createClient)(url, key, {
            auth: { autoRefreshToken: false, persistSession: false },
        });
    }
    return _adminClient;
}
//# sourceMappingURL=supabase.config.js.map