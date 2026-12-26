const {SUPABASE_URL:url,SUPABASE_ANON_KEY:key}=process.env;
if(!url||!key)throw Error('Set SUPABASE_URL and SUPABASE_ANON_KEY');
require('fs').writeFileSync('config.js',`window.ENV=${JSON.stringify({url,key})}`);
