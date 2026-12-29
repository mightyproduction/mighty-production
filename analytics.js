(function(){
"use strict";

const SUPABASE_URL="https://alqysyohqwpdfdpgacmc.supabase.co";
const SUPABASE_KEY="sb_publishable_om9NCvaeT8ZBXp-YuncUSA_4x1mDr8Q";
const VISITOR_KEY="mp-analytics-visitor-v1";

function visitorId(){
  try{
    let value=localStorage.getItem(VISITOR_KEY);
    if(value && /^[0-9a-f-]{36}$/i.test(value)) return value;
    value=crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY,value);
    return value;
  }catch(error){
    // A per-page anonymous identifier is safer than fingerprinting if storage is unavailable.
    return crypto.randomUUID();
  }
}

if(!window.supabase || !window.supabase.createClient) return;
const client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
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