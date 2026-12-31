(function(){
"use strict";

const SUPABASE_URL="https://alqysyohqwpdfdpgacmc.supabase.co";
const SUPABASE_KEY="sb_publishable_om9NCvaeT8ZBXp-YuncUSA_4x1mDr8Q";
const VISITOR_KEY="mp-analytics-visitor-v1";

function newVisitorId(){
  if(crypto && typeof crypto.randomUUID==="function") return crypto.randomUUID();
  const bytes=new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6]=(bytes[6]&0x0f)|0x40;
  bytes[8]=(bytes[8]&0x3f)|0x80;
  const hex=Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
  return hex.slice(0,8)+"-"+hex.slice(8,12)+"-"+hex.slice(12,16)+"-"+hex.slice(16,20)+"-"+hex.slice(20);
}
function visitorId(){
  try{
    let value=localStorage.getItem(VISITOR_KEY);
    if(value && /^[0-9a-f-]{36}$/i.test(value)) return value;
    value=newVisitorId();
    localStorage.setItem(VISITOR_KEY,value);
    return value;
  }catch(error){
    // A per-page anonymous identifier is safer than fingerprinting if storage is unavailable.
    return newVisitorId();
  }
}

if(!window.supabase || !window.supabase.createClient) return;
const client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storageKey:"mp-reader-auth-v1",storage:window.sessionStorage}});
const visitor=visitorId();

async function track(eventType,details={}){
  if(!["page_view","book_open"].includes(eventType)) return;
  const row={
    event_type:eventType,
    visitor_id:visitor,
    page_path:location.pathname.slice(0,500),
    page_title:String(details.pageTitle||document.title||"").slice(0,300),
    book_id:eventType==="book_open" ? details.bookId : null
  };
  try{
    const {error}=await client.from("site_analytics_events").insert(row);
    if(error) console.warn("Website analytics event was not recorded:",error.message);
  }catch(error){
    console.warn("Website analytics request failed:",error);
  }
}

window.MPAnalytics={track};
track("page_view");
})();