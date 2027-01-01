(()=>{
const $=id=>document.getElementById(id);
const root=$("manualCoverStudio"); if(!root)return;
const panel=document.createElement("div");
panel.style.cssText="margin-top:20px;padding:18px;border:2px solid #b38b35;border-radius:12px;background:#fffdf7";
panel.innerHTML=`<h3 style="margin-top:0">Mighty Productions — Add logo to book cover</h3><div style="margin:12px 0"><label for="clBookSelect"><strong>Choose the book to edit</strong></label><select id="clBookSelect" style="display:block;width:100%;padding:11px;margin-top:6px;border:1px solid #cbd2cb;border-radius:6px"><option value="">Loading books…</option></select><button type="button" class="light" id="clRefreshBooks" style="margin-top:8px">Refresh book list</button></div>
<p><strong>This tool also works with books that are already published.</strong> Select any book above. Its saved cover will appear automatically below; you do not need to upload the cover again. Then add and position your logo, and save the edited cover. The book's publication status and manuscript PDF will remain unchanged.</p>
<ol><li>Select a book in the Book field above.</li><li>Wait for the existing cover to appear in the preview below. You can also tap <strong>Reload current cover</strong> if needed.</li><li>Upload your Mighty Productions logo (transparent PNG recommended).</li><li>Drag the logo into position and adjust its size.</li><li>Tap <strong>Save edited cover to this book</strong>.</li></ol>
<label>Logo image URL <input id="clUrl" type="url" placeholder="Paste a direct public https:// logo image URL"></label><div class="actions"><button type="button" class="light" id="clLoadUrl">Load logo from URL</button></div><label>Or choose logo image from this device <input id="clFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label><label>Or choose a finished cover image from this device <input id="clCoverFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label><div class="actions"><button type="button" class="light" id="clLoadCoverFile">Load selected device cover into logo editor</button></div>
<div class="actions"><button type="button" class="light" id="clSaved">Reload current cover</button><button type="button" class="light" id="clRemove">Remove logo background</button><button type="button" class="light" id="clReset">Reset logo</button></div>
<label>Logo size <input id="clSize" type="range" min="5" max="95" value="25"></label>
<label>Logo rotation (degrees) <input id="clRotation" type="range" min="-180" max="180" step="1" value="0"></label><p id="clRotationValue">Rotation: 0°</p><div class="actions"><button type="button" class="light" id="clRotateLeft">Rotate left 15°</button><button type="button" class="light" id="clRotateRight">Rotate right 15°</button><button type="button" class="light" id="clRotateReset">Reset rotation</button></div>
<canvas id="clCanvas" aria-label="Book cover preview. Drag the logo to reposition it." style="display:block;width:100%;max-width:420px;max-height:700px;object-fit:contain;touch-action:none;background:#ddd;margin:12px auto;border:1px solid #bbb"></canvas>
<p id="clStatus" role="status" aria-live="polite">Choose a book above to begin.</p>
<div class="actions"><button type="button" class="gold" id="clApply">Prepare logo on cover</button><button type="button" class="gold" id="clSave">Save edited cover to this book</button></div>`;
root.append(panel);
const canvas=$("clCanvas"),ctx=canvas.getContext("2d");let cover=null,logo=null,original=null,x=.75,y=.85,drag=false,dx=0,dy=0,ready=false;
let layers=[],active=-1,dragLayer=-1,undo=[],redo=[],liveEditCheckpoint=false;
const textPanel=document.createElement("div");
textPanel.style.cssText="padding:14px;border:1px solid #d9c99d;border-radius:8px;margin:12px 0";
textPanel.innerHTML=`<h3>Cover text designer</h3><p>Add words to the cover preview. Existing lettering in the image cannot be edited separately.</p>
<label>Text <input id="ctText" maxlength="240" placeholder="e.g. A Romantic Mystery"></label>
<label>Font style <select id="ctFont"><option value="Georgia,serif">Elegant / romantic</option><option value="Impact,sans-serif">Bold / dramatic</option><option value="Arial,sans-serif">Modern / minimal</option><option value="'Times New Roman',serif">Classic / literary</option><option value="cursive">Handwritten / cursive</option><option value="monospace">Mystery / typewriter</option></select></label>
<label>Colour palette <select id="ctPalette"><option value="#e4c17b">Gold</option><option value="#ffffff">White</option><option value="#202020">Black</option><option value="#b76e79">Rose gold</option><option value="#c0c0c0">Silver</option><option value="#7b1734">Burgundy</option><option value="#172b27">Dark green</option></select></label>
<label>Custom colour <input id="ctColor" type="color" value="#e4c17b"></label>
<label>Size (% of cover width) <input id="ctSize" type="range" min="2" max="25" value="8"></label>
<label>Rotation <input id="ctRotate" type="range" min="-180" max="180" value="0"></label>
<label>Opacity <input id="ctOpacity" type="range" min="10" max="100" value="100"></label>
<label>Outline colour <input id="ctOutline" type="color" value="#172b27"></label>
<label>Outline thickness <input id="ctStroke" type="range" min="0" max="10" value="0"></label>
<label><input id="ctShadow" type="checkbox"> Text shadow</label>
<div class="actions"><button type="button" class="light" id="ctAdd">Add text</button><button type="button" class="light" id="ctUpdate">Update selected text</button><button type="button" class="light" id="ctDelete">Remove selected text</button></div>
<label>Text layers <select id="ctLayers"><option value="">Select a text layer</option></select></label>
<div class="actions"><button type="button" class="light" id="ctUndo">Undo</button><button type="button" class="light" id="ctRedo">Redo</button></div>
<p>Drag a text layer on the cover preview to position it. Save using the button below the preview.</p>`;

// Keep the artwork preview immediately above the controls, so changes are visible
// without scrolling past the entire editor.
const coverCanvas=$("clCanvas");
panel.insertBefore(coverCanvas,textPanel);
coverCanvas.style.cssText+=";position:sticky;top:8px;z-index:5;width:100%;max-width:420px;max-height:52vh;height:auto;object-fit:contain;background:#f1f1ed;box-shadow:0 5px 18px #172b2720";
textPanel.style.cssText+=";background:#fff;position:relative";

const val=id=>$(id).value;
function snapshot(){return JSON.stringify(layers);}
function checkpoint(){undo.push(snapshot());if(undo.length>40)undo.shift();redo=[];}
function refreshLayers(){const sel=$("ctLayers");sel.replaceChildren(new Option("Select a text layer",""));layers.forEach((l,i)=>sel.add(new Option(l.text.slice(0,45),String(i))));sel.value=active<0?"":String(active);}
function fields(){return {text:val("ctText").trim(),font:val("ctFont"),color:val("ctColor"),size:+val("ctSize"),rotation:+val("ctRotate"),opacity:+val("ctOpacity"),outline:val("ctOutline"),stroke:+val("ctStroke"),shadow:$("ctShadow").checked};}
function selectLayer(i){
 active=i;refreshLayers();
 if(i<0||!layers[i])return;
 const l=layers[i];
 for(const [id,k] of Object.entries({ctText:"text",ctFont:"font",ctColor:"color",ctSize:"size",ctRotate:"rotation",ctOpacity:"opacity",ctOutline:"outline",ctStroke:"stroke"}))$(id).value=l[k];
 $("ctShadow").checked=l.shadow;
 const palette=$("ctPalette");
 palette.value=[...palette.options].some(o=>o.value.toLowerCase()===String(l.color).toLowerCase())?l.color:"";
}
function applyLiveTextControls(){
 if(active<0||!layers[active])return;
 if(!liveEditCheckpoint){checkpoint();liveEditCheckpoint=true;}
 const f=fields();
 Object.assign(layers[active],f);
 refreshLayers();
 draw();
}
$("ctPalette").onchange=()=>{
 $("ctColor").value=val("ctPalette");
 applyLiveTextControls();
};
["ctColor","ctFont","ctSize","ctRotate","ctOpacity","ctOutline","ctStroke","ctShadow","ctText"].forEach(id=>{
 const el=$(id);
 el.addEventListener("input",applyLiveTextControls);
 el.addEventListener("change",()=>{applyLiveTextControls();liveEditCheckpoint=false;});
});

$("ctLayers").onchange=()=>selectLayer(val("ctLayers")===""?-1:+val("ctLayers"));
$("ctAdd").onclick=()=>{if(!cover){status("Select a book and load its cover first.");return;}const f=fields();if(!f.text){status("Enter text first.");return;}checkpoint();layers.push({...f,x:.5,y:.25});selectLayer(layers.length-1);draw();};
$("ctUpdate").onclick=()=>{
 if(active<0||!layers[active]){status("Select a text layer first.");return;}
 const f=fields();if(!f.text){status("Enter the text before updating.");return;}
 checkpoint();Object.assign(layers[active],f);refreshLayers();draw();
 status("Text updated. The preview above shows the saved appearance.");
};
$("ctDelete").onclick=()=>{if(active<0)return;checkpoint();layers.splice(active,1);selectLayer(-1);draw();};
$("ctUndo").onclick=()=>{if(!undo.length)return;redo.push(snapshot());layers=JSON.parse(undo.pop());selectLayer(-1);draw();};
$("ctRedo").onclick=()=>{if(!redo.length)return;undo.push(snapshot());layers=JSON.parse(redo.pop());selectLayer(-1);draw();};
function textDraw(l){ctx.save();ctx.translate(l.x*canvas.width,l.y*canvas.height);ctx.rotate(l.rotation*Math.PI/180);ctx.globalAlpha=l.opacity/100;ctx.font=(l.size*canvas.width/100)+"px "+l.font;ctx.textAlign="center";ctx.textBaseline="middle";if(l.shadow){ctx.shadowColor="#000";ctx.shadowBlur=canvas.width*.012;ctx.shadowOffsetY=canvas.width*.004;}if(l.stroke){ctx.lineWidth=l.stroke*canvas.width/1000;ctx.strokeStyle=l.outline;ctx.strokeText(l.text,0,0,canvas.width*.95);}ctx.fillStyle=l.color;ctx.fillText(l.text,0,0,canvas.width*.95);ctx.restore();}
function hitText(a,b){for(let i=layers.length-1;i>=0;i--){const l=layers[i],ang=-l.rotation*Math.PI/180,dx=(a-l.x)*canvas.width,dy=(b-l.y)*canvas.height;const xx=dx*Math.cos(ang)-dy*Math.sin(ang),yy=dx*Math.sin(ang)+dy*Math.cos(ang);ctx.save();ctx.font=(l.size*canvas.width/100)+"px "+l.font;const w=Math.min(canvas.width*.95,ctx.measureText(l.text).width);ctx.restore();if(Math.abs(xx)<w/2+8&&Math.abs(yy)<l.size*canvas.width/150+8)return i;}return -1;}

const status=t=>$("clStatus").textContent=t;
function designerBook(){const id=$("clBookSelect")?.value||$("coverBookSelect")?.value;return (Array.isArray(books)?books:[]).find(b=>String(b.id)===String(id))||null;}
function populateDesignerBooks(){
 const select=$("clBookSelect");if(!select)return;
 const previous=select.value||$("coverBookSelect")?.value||"";
 select.replaceChildren();
 const first=document.createElement("option");first.value="";first.textContent="Choose a book…";select.appendChild(first);
 (Array.isArray(books)?books:[]).forEach(b=>{const option=document.createElement("option");option.value=b.id;option.textContent=(b.title||"Untitled")+" — "+(b.author_name||"Unknown author")+" ("+(b.status||"pending")+")";select.appendChild(option);});
 if(previous&&books.some(b=>b.id===previous))select.value=previous;
 if(!books.length){
  first.textContent="No books loaded — tap Refresh book list";
  status("No books are loaded yet. Use Refresh book list; if it fails, the exact error will appear here.");
 }
}
async function refreshDesignerBooks(){
 const select=$("clBookSelect");
 const upper=$("coverBookSelect");
 try{
  status("Connecting to the book library…");
  if(select)select.replaceChildren(new Option("Loading books…",""));
  if(upper)upper.replaceChildren(new Option("Loading books…",""));
  // Query the authenticated Supabase client directly. Do not depend on the
  // parent page's initial load event, which can be missed during iframe/script startup.
  let timer;
  let result;
  try{
   const request=db.from("books")
    .select("id,title,author_name,synopsis,cover_path,manuscript_path,status,created_at")
    .order("created_at",{ascending:false});
   result=await Promise.race([
    request,
    new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error("The book-list request timed out after 20 seconds. Check the connection and signed-in account access.")),20000);})
   ]);
  }finally{clearTimeout(timer);}
  const {data,error}=result;
  if(error)throw error;
  books=Array.isArray(data)?data:[];
  if(typeof renderBooks==="function")renderBooks();
  if(typeof renderCoverBookOptions==="function")renderCoverBookOptions();
  window.dispatchEvent(new CustomEvent("mighty-books-loaded"));
  populateDesignerBooks();
  if(!books.length){
   status("The library request succeeded, but no books are visible to this signed-in account. Check its Director/Manager access.");
   return;
  }
  status("Loaded "+books.length+" books. Choose one from the dropdown above.");
 }catch(error){
  const message=error?.message||String(error);
  if(select)select.replaceChildren(new Option("Could not load books — tap Refresh book list",""));
  if(upper)upper.replaceChildren(new Option("Could not load books — see logo editor message",""));
  status("Book list error: "+message);
 }
}
window.addEventListener("mighty-books-loaded",populateDesignerBooks);
// Populate immediately if the parent page already has data. If not, perform
// an independent authenticated fetch so a missed startup event cannot leave the
// dropdown permanently stuck on "Loading books…".
populateDesignerBooks();
if(!Array.isArray(books)||books.length===0)refreshDesignerBooks();
function load(src){return new Promise((resolve,reject)=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>resolve(im);im.onerror=()=>reject(Error("Could not load image."));im.src=src;});}
async function fileImage(f){const u=URL.createObjectURL(f);try{return await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("Could not read the selected image file."));im.src=u;});}finally{URL.revokeObjectURL(u);}}
function draw(){if(!cover)return;canvas.width=cover.width;canvas.height=cover.height;ctx.drawImage(cover,0,0);if(logo){const w=canvas.width*Number($("clSize").value)/100,h=w*logo.height/logo.width;ctx.save();ctx.translate(x*canvas.width,y*canvas.height);ctx.rotate(Number($("clRotation").value)*Math.PI/180);ctx.drawImage(logo,-w/2,-h/2,w,h);ctx.restore();}layers.forEach(textDraw);}
async function loadDeviceCover(f){try{if(!f)throw Error("Choose a cover image from your device first.");cover=await fileImage(f);logo=null;original=null;layers=[];active=-1;undo=[];redo=[];refreshLayers();draw();const target=$("coverDesignUpload");if(target&&target.files[0]!==f){const transfer=new DataTransfer();transfer.items.add(f);target.files=transfer.files;}status("Device-uploaded cover loaded into the logo editor. Now add your logo.");}catch(e){status("Could not load device cover: "+e.message);}}
$("coverDesignUpload").addEventListener("change",()=>loadDeviceCover($("coverDesignUpload").files[0]));
$("clCoverFile").addEventListener("change",()=>loadDeviceCover($("clCoverFile").files[0]));
$("clLoadCoverFile").addEventListener("click",()=>loadDeviceCover($("clCoverFile").files[0]));
async function loadCurrentCover(){try{const b=designerBook();if(!b?.cover_path){cover=null;ctx.clearRect(0,0,canvas.width,canvas.height);status("This book has no saved cover image yet. Upload a finished cover first, then select the book again.");return;}status("Loading the book's existing cover…");const saved=String(b.cover_path);let u;if(saved.startsWith("https://")||saved.startsWith("http://")){u=saved;}else{let storagePath=saved;while(storagePath.startsWith("/"))storagePath=storagePath.slice(1);if(storagePath.startsWith("book-covers/"))storagePath=storagePath.slice("book-covers/".length);u=db.storage.from("book-covers").getPublicUrl(storagePath).data.publicUrl;}cover=await load(u);draw();status("Existing cover displayed below. Now upload your logo and drag it to your preferred position.");}catch(e){status("Could not display the existing cover: "+e.message);}}
$("clSaved").onclick=loadCurrentCover;
const coverUrlButton=$("loadCoverUrlIntoDesigner");
if(coverUrlButton)coverUrlButton.onclick=async()=>{try{const url=String($("coverDesignUrl").value||"").trim();const parsed=new URL(url);if(!["https:","http:"].includes(parsed.protocol))throw Error("Enter a direct http:// or https:// image URL.");status("Loading cover from URL…");cover=await load(parsed.href);logo=null;original=null;draw();status("Cover loaded from URL. Now add a logo using its URL or a file from your device.");}catch(e){status("Could not load cover URL: "+e.message+" (The image host must allow cross-origin canvas use.)");}};
window.reloadCoverLogoDesigner=loadCurrentCover;
let syncingDesignerBook=false;
function selectDesignerBook(id){
 if(syncingDesignerBook)return;
 syncingDesignerBook=true;
 const value=String(id||"");
 if($("clBookSelect").value!==value)$("clBookSelect").value=value;
 if($("coverBookSelect").value!==value)$("coverBookSelect").value=value;
 logo=null;original=null;cover=null;layers=[];active=-1;undo=[];redo=[];liveEditCheckpoint=false;
 refreshLayers();x=.75;y=.85;ctx.clearRect(0,0,canvas.width,canvas.height);
 syncingDesignerBook=false;
 if(!value){status("Choose a book above to load its saved cover.");return;}
 const selected=designerBook();
 if(!selected){status("The selected book is not available in the loaded book list. Refresh the book list and try again.");return;}
 // Keep the small Cover Upload Studio preview and title/author fields in sync
 // even when the book is selected from this lower logo-editor dropdown.
 if(typeof loadCoverBookFields==="function")loadCoverBookFields();
 loadCurrentCover();
}
$("coverBookSelect").addEventListener("change",()=>selectDesignerBook($("coverBookSelect").value));
$("clBookSelect").addEventListener("change",()=>selectDesignerBook($("clBookSelect").value));
$("clRefreshBooks").addEventListener("click",refreshDesignerBooks);
populateDesignerBooks();

$("clLoadUrl").onclick=async()=>{try{const url=String($("clUrl").value||"").trim();const parsed=new URL(url);if(!["https:","http:"].includes(parsed.protocol))throw Error("Enter a direct http:// or https:// image URL.");status("Loading logo from URL…");original=await load(parsed.href);logo=original;draw();status("Logo loaded from URL. Drag it to position and adjust its size.");}catch(e){status("Could not load logo URL: "+e.message+" (The image host must allow cross-origin canvas use.)");}};
$("clFile").onchange=async()=>{try{const f=$("clFile").files[0];if(!f)return;original=await fileImage(f);logo=original;draw();status("Logo added from your device. Drag to position.");}catch(e){status(e.message);}};
$("clSize").oninput=draw;
function setRotation(value){const n=Math.max(-180,Math.min(180,Number(value)||0));$("clRotation").value=n;$("clRotationValue").textContent="Rotation: "+n+"°";draw();}
$("clRotation").oninput=()=>setRotation($("clRotation").value);
$("clRotateLeft").onclick=()=>setRotation(Number($("clRotation").value)-15);
$("clRotateRight").onclick=()=>setRotation(Number($("clRotation").value)+15);
$("clRotateReset").onclick=()=>setRotation(0);
function pos(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];}
canvas.onpointerdown=e=>{if(!cover)return;const [a,b]=pos(e);dragLayer=hitText(a,b);if(dragLayer>=0){checkpoint();selectLayer(dragLayer);dx=layers[dragLayer].x-a;dy=layers[dragLayer].y-b;}else{if(!logo)return;dx=x-a;dy=y-b;}drag=true;canvas.setPointerCapture(e.pointerId);};
canvas.onpointermove=e=>{if(!drag)return;const [a,b]=pos(e);if(dragLayer>=0&&layers[dragLayer]){layers[dragLayer].x=Math.max(0,Math.min(1,a+dx));layers[dragLayer].y=Math.max(0,Math.min(1,b+dy));}else{x=Math.max(0,Math.min(1,a+dx));y=Math.max(0,Math.min(1,b+dy));}draw();};
canvas.onpointerup=canvas.onpointercancel=()=>drag=false;
$("clReset").onclick=()=>{logo=original;draw();status("Original logo restored.");};
$("clRemove").onclick=()=>{try{if(!original)throw Error("Choose a logo first.");const c=document.createElement("canvas");c.width=original.width;c.height=original.height;const g=c.getContext("2d");g.drawImage(original,0,0);const im=g.getImageData(0,0,c.width,c.height),d=im.data;const bg=[d[0],d[1],d[2]],w=c.width,h=c.height,seen=new Uint8Array(w*h),q=[];function add(i){if(i<0||i>=w*h||seen[i])return;seen[i]=1;const k=i*4;if(d[k+3]<20||Math.max(Math.abs(d[k]-bg[0]),Math.abs(d[k+1]-bg[1]),Math.abs(d[k+2]-bg[2]))<48){d[k+3]=0;q.push(i);}}for(let a=0;a<w;a++){add(a);add((h-1)*w+a);}for(let a=0;a<h;a++){add(a*w);add(a*w+w-1);}for(let j=0;j<q.length;j++){const i=q[j];if(i%w)add(i-1);if(i%w<w-1)add(i+1);add(i-w);add(i+w);}g.putImageData(im,0,0);logo=c;draw();status("Background removed where connected to the edges. Check the preview; reset if needed.");}catch(e){status(e.message);}};
$("clApply").onclick=async()=>{if(!cover||(!logo&&!layers.length)){status("Load a cover and add text or a logo first.");return;}draw();canvas.toBlob(blob=>{if(!blob){status("Could not export cover.");return;}const f=new File([blob],"cover-with-logo.png",{type:"image/png"});const dt=new DataTransfer();dt.items.add(f);$("coverDesignUpload").files=dt.files;status("Logo applied to preview. Tap “Save edited cover to this book” to save it.");},"image/png");};
$("clSave").onclick=async()=>{
 try{
  const b=designerBook();
  if(!b)throw Error("Select a book in the Book field above first.");
  if(!cover||(!logo&&!layers.length))throw Error("Load the cover and add text or a logo first.");
  $("clSave").disabled=true;
  status("Saving the edited cover…");
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(x=>x?resolve(x):reject(Error("Could not export the edited cover.")),"image/png"));
  const path=currentUser.id+"/"+b.id+"/cover_logo_"+crypto.randomUUID()+".png";
  const {data:uploaded,error:uploadError}=await db.storage.from("book-covers").upload(path,blob,{contentType:"image/png",upsert:false});
  if(uploadError)throw uploadError;
  const {error:updateError}=await db.from("books").update({cover_path:uploaded.path,updated_at:new Date().toISOString()}).eq("id",b.id);
  if(updateError)throw updateError;
  b.cover_path=uploaded.path;
  status("Saved successfully. The edited cover is now attached to "+(b.title||"this book")+". Its publication status and manuscript PDF were not changed.");
  if(typeof loadBooks==="function")await loadBooks();
 }catch(e){status("Could not save edited cover: "+(e.message||e));}
 finally{$("clSave").disabled=false;}
};
})();