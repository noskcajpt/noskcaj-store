(function(){
"use strict";
if(!window.supabase||typeof window.supabase.createClient!=="function"){console.error("Supabase SDK não carregado.");return;}
const URL="https://dzdimaeeosqwwzeuljvs.supabase.co";
const PUBLISHABLE_KEY="sb_publishable_vmzoV6zd2bdYeQMmkL7wZA_aSsFZBHD";
window.noskcajSupabase=window.supabase.createClient(URL,PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
})();