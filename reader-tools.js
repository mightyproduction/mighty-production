(function(){
"use strict";
const URL="https://alqysyohqwpdfdpgacmc.supabase.co";
const KEY="sb_publishable_om9NCvaeT8ZBXp-YuncUSA_4x1mDr8Q";
const client=window.supabase.createClient(URL,KEY);
const params=new URLSearchParams(location.search),bookId=params.get("id"),part=Number(params.get("part")||1);
if(!bookId)return;
const style=document.createElement("style");
style.textContent=`
.reader-tools{max-width:780px;margin:28px auto;padding:20px;background:#fff;border:1px solid #e5e2d7;border-radius:9px;color:#26372f;font:14px Arial,sans-serif}
.reader-tools h2,.reader-tools h3{font-family:Georgia,serif;color:#214b36;margin:8px 0}
.reader-tools .tool-row{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:10px 0}
.reader-tools button{background:#172b27;color:white;border:0;border-radius:5px;padding:10px 13px;cursor:pointer}
.reader-tools input,.reader-tools select,.reader-tools textarea{padding:9px;border:1px solid #c9cec7;border-radius:5px;font:inherit}
.reader-tools textarea{width:100%;min-height:90px}
.reader-tools .review{border-top:1px solid #e7e2d7;padding:10px 0}
body.sepia{background:#f2e5c9!important;color:#433522!important}
body.sepia .reader-page{background:#fbf0d8!important;color:#433522!important;border-color:#d7c5a2!important}
body.sepia .reader-page-content{color:#433522!important}
body.sepia .controls,body.sepia .chapter-navigation{background:#e8d7b6!important}
body.night .reader-tools{background:#232a28;color:#e7e9e6;border-color:#45514c}
body.night .reader-tools h2,body.night .reader-tools h3{color:#e7c77e}
body.night .reader-tools .review{border-color:#45514c}
@media(max-width:600px){.reader-tools{margin:18px 9px;padding:15px}}
`;
document.head.appendChild(style);
const box=document.createElement("section");box.className="reader-tools";box.innerHTML=`
<h2>Your Reading Tools</h2>
<div class="tool-row"><label>Reading theme <select id="mpTheme"><option value="light">Light</option><option value="night">Dark</option><option value="sepia">Sepia</option></select></label>
<label>Text size <input id="mpFont" type="range" min="15" max="30" value="19"></label><span id="mpFontLabel">19 px</span></div>
<div class="tool-row"><button id="mpBookmark">Save this book</button><a href="account.html">My Account · Saved books &amp; progress</a></div>
<p id="mpReaderStatus" aria-live="polite">Sign in to save bookmarks and sync reading progress across devices.</p>
<h3>Reader Reviews</h3>
<div id="mpReviews">Loading reader reviews…</div>
<form id="mpReviewForm">
<h3>Write a Review</h3>
<label>Rating <select id="mpRating" required><option value="5">★★★★★ · Excellent</option><option value="4">★★★★ · Very good</option><option value="3">★★★ · Good</option><option value="2">★★ · Fair</option><option value="1">★ · Poor</option></select></label>
<textarea id="mpReviewText" maxlength="3000" placeholder="Share your thoughts about this book (optional)"></textarea>
<button type="submit">Submit for Review</button>
</form>`;
const footer=document.querySelector("footer");if(footer)footer.before(box);else document.body.append(box);
const status=box.querySelector("#mpReaderStatus");
const theme=box.querySelector("#mpTheme"),font=box.querySelector("#mpFont");
theme.value=localStorage.getItem("mp-reader-theme")||"light";
function applyTheme(v){document.body.classList.remove("night","sepia");if(v==="night")document.body.classList.add("night");if(v==="sepia")document.body.classList.add("sepia");localStorage.setItem("mp-reader-theme",v);}
theme.addEventListener("change",()=>applyTheme(theme.value));applyTheme(theme.value);
font.value=localStorage.getItem("mp-reader-font")||"19";
function applyFont(){const n=Number(font.value);document.querySelectorAll(".reader-page-content,.content").forEach(x=>{x.style.fontSize=n+"px";});box.querySelector("#mpFontLabel").textContent=n+" px";localStorage.setItem("mp-reader-font",String(n));}
font.addEventListener("input",applyFont);applyFont();
let currentUser=null,lastSave=0;
async function auth(){const {data}=await client.auth.getUser();currentUser=data.user;return currentUser;}
async function bookmark(){
 if(!await auth()){status.textContent="Please sign in or create a free Reader account to save this book.";location.href="account.html";return;}
 const {error}=await client.from("reader_bookmarks").upsert({user_id:currentUser.id,book_id:bookId,part_number:part},{onConflict:"user_id,book_id,part_number"});
 status.textContent=error?"Could not save bookmark: "+error.message:"Book saved to your account. Find it under My Saved Books.";
}
box.querySelector("#mpBookmark").addEventListener("click",bookmark);
async function saveProgress(){
 if(!currentUser)return;
 const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 const percent=Math.max(0,Math.min(100,(scrollY/max)*100));
 const row={user_id:currentUser.id,book_id:bookId,part_number:part,progress_percent:Number(percent.toFixed(2)),position_data:{scrollY:scrollY},updated_at:new Date().toISOString()};
 const {error}=await client.from("reader_progress").upsert(row,{onConflict:"user_id,book_id,part_number"});
 if(error)console.warn("Reading progress sync failed",error.message);
}
window.addEventListener("scroll",()=>{if(!currentUser)return;clearTimeout(lastSave);lastSave=setTimeout(saveProgress,1200);},{passive:true});
window.addEventListener("pagehide",()=>{if(currentUser)saveProgress();});
async function restoreProgress(){
 if(!await auth())return;
 const {data}=await client.from("reader_progress").select("position_data").eq("user_id",currentUser.id).eq("book_id",bookId).eq("part_number",part).maybeSingle();
 if(data?.position_data?.scrollY>0)setTimeout(()=>window.scrollTo({top:Number(data.position_data.scrollY),behavior:"smooth"}),900);
 status.textContent="Signed in. Your reading progress will sync automatically.";
}
async function reviews(){
 const target=box.querySelector("#mpReviews");
 const {data,error}=await client.from("book_reviews").select("rating,review_text,created_at").eq("book_id",bookId).eq("status","published").order("created_at",{ascending:false});
 target.replaceChildren();if(error){target.textContent="Reviews are temporarily unavailable.";return;}
 if(!data?.length){target.textContent="No published reviews yet. Be the first to share a thoughtful review.";return;}
 data.forEach(r=>{const item=document.createElement("div");item.className="review";const stars=document.createElement("strong");stars.textContent="★".repeat(r.rating)+"☆".repeat(5-r.rating);const text=document.createElement("p");text.textContent=r.review_text||"No written comment.";item.append(stars,text);target.append(item);});
}
box.querySelector("#mpReviewForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!await auth()){status.textContent="Please sign in to submit a review.";location.href="account.html";return;}
 const rating=Number(box.querySelector("#mpRating").value),review_text=box.querySelector("#mpReviewText").value.trim();
 const {error}=await client.from("book_reviews").upsert({book_id:bookId,user_id:currentUser.id,rating,review_text,status:"pending"},{onConflict:"book_id,user_id"});
 status.textContent=error?"Could not submit review: "+error.message:"Thank you. Your review has been submitted for management approval.";
 if(!error)box.querySelector("#mpReviewText").value="";
});
auth().then(u=>{if(u)restoreProgress();});reviews();
})();