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
const status=t=>$("clStatus").textContent=t;
function designerBook(){const id=$("clBookSelect")?.value||$("coverBookSelect")?.value;return (Array.isArray(books)?books:[]).find(b=>b.id===id)||null;}
function populateDesignerBooks(){
 const select=$("clBookSelect");if(!select)return;
 const previous=select.value||$("coverBookSelect")?.value||"";
 select.replaceChildren();
 const first=document.createElement("option");first.value="";first.textContent="Choose a book…";select.appendChild(first);
 (Array.isArray(books)?books:[]).forEach(b=>{const option=document.createElement("option");option.value=b.id;option.textContent=(b.title||"Untitled")+" — "+(b.author_name||"Unknown author")+" ("+(b.status||"pending")+")";select.appendChild(option);});
 if(previous&&books.some(b=>b.id===previous))select.value=previous;
 if(!books.length)status("No books are available. Check the Book Studio library message or refresh the list.");
}
async function refreshDesignerBooks(){try{status("Refreshing book list…");await loadBooks();populateDesignerBooks();status("Book list refreshed. Select a book above.");}catch(error){status("Could not refresh books: "+error.message);}}
window.addEventListener("mighty-books-loaded",populateDesignerBooks);
function load(src){return new Promise((resolve,reject)=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>resolve(im);im.onerror=()=>reject(Error("Could not load image."));im.src=src;});}
async function fileImage(f){const u=URL.createObjectURL(f);try{return await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("Could not read the selected image file."));im.src=u;});}finally{URL.revokeObjectURL(u);}}
function draw(){if(!cover)return;canvas.width=cover.width;canvas.height=cover.height;ctx.drawImage(cover,0,0);if(logo){const w=canvas.width*Number($("clSize").value)/100,h=w*logo.height/logo.width;ctx.save();ctx.translate(x*canvas.width,y*canvas.height);ctx.rotate(Number($("clRotation").value)*Math.PI/180);ctx.drawImage(logo,-w/2,-h/2,w,h);ctx.restore();}}
async function loadDeviceCover(f){try{if(!f)throw Error("Choose a cover image from your device first.");cover=await fileImage(f);logo=null;original=null;draw();const target=$("coverDesignUpload");if(target&&target.files[0]!==f){const transfer=new DataTransfer();transfer.items.add(f);target.files=transfer.files;}status("Device-uploaded cover loaded into the logo editor. Now add your logo.");}catch(e){status("Could not load device cover: "+e.message);}}
$("coverDesignUpload").addEventListener("change",()=>loadDeviceCover($("coverDesignUpload").files[0]));
$("clCoverFile").addEventListener("change",()=>loadDeviceCover($("clCoverFile").files[0]));
$("clLoadCoverFile").addEventListener("click",()=>loadDeviceCover($("clCoverFile").files[0]));
async function loadCurrentCover(){try{const b=designerBook();if(!b?.cover_path){cover=null;ctx.clearRect(0,0,canvas.width,canvas.height);status("This book has no saved cover image yet. Upload a finished cover first, then select the book again.");return;}status("Loading the book's existing cover…");const saved=String(b.cover_path);let u;if(saved.startsWith("https://")||saved.startsWith("http://")){u=saved;}else{let storagePath=saved;while(storagePath.startsWith("/"))storagePath=storagePath.slice(1);if(storagePath.startsWith("book-covers/"))storagePath=storagePath.slice("book-covers/".length);u=db.storage.from("book-covers").getPublicUrl(storagePath).data.publicUrl;}cover=await load(u);draw();status("Existing cover displayed below. Now upload your logo and drag it to your preferred position.");}catch(e){status("Could not display the existing cover: "+e.message);}}
$("clSaved").onclick=loadCurrentCover;
const coverUrlButton=$("loadCoverUrlIntoDesigner");
if(coverUrlButton)coverUrlButton.onclick=async()=>{try{const url=String($("coverDesignUrl").value||"").trim();const parsed=new URL(url);if(!["https:","http:"].includes(parsed.protocol))throw Error("Enter a direct http:// or https:// image URL.");status("Loading cover from URL…");cover=await load(parsed.href);logo=null;original=null;draw();status("Cover loaded from URL. Now add a logo using its URL or a file from your device.");}catch(e){status("Could not load cover URL: "+e.message+" (The image host must allow cross-origin canvas use.)");}};
window.reloadCoverLogoDesigner=loadCurrentCover;
$("coverBookSelect").addEventListener("change",()=>{if($("clBookSelect"))$("clBookSelect").value=$("coverBookSelect").value;logo=null;original=null;x=.75;y=.85;loadCurrentCover();});
$("clBookSelect").addEventListener("change",()=>{$("coverBookSelect").value=$("clBookSelect").value;$("coverBookSelect").dispatchEvent(new Event("change"));});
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
canvas.onpointerdown=e=>{if(!logo||!cover)return;const [a,b]=pos(e);dx=x-a;dy=y-b;drag=true;canvas.setPointerCapture(e.pointerId);};
canvas.onpointermove=e=>{if(!drag)return;const [a,b]=pos(e);x=Math.max(0,Math.min(1,a+dx));y=Math.max(0,Math.min(1,b+dy));draw();};
canvas.onpointerup=canvas.onpointercancel=()=>drag=false;
$("clReset").onclick=()=>{logo=original;draw();status("Original logo restored.");};
$("clRemove").onclick=()=>{try{if(!original)throw Error("Choose a logo first.");const c=document.createElement("canvas");c.width=original.width;c.height=original.height;const g=c.getContext("2d");g.drawImage(original,0,0);const im=g.getImageData(0,0,c.width,c.height),d=im.data;const bg=[d[0],d[1],d[2]],w=c.width,h=c.height,seen=new Uint8Array(w*h),q=[];function add(i){if(i<0||i>=w*h||seen[i])return;seen[i]=1;const k=i*4;if(d[k+3]<20||Math.max(Math.abs(d[k]-bg[0]),Math.abs(d[k+1]-bg[1]),Math.abs(d[k+2]-bg[2]))<48){d[k+3]=0;q.push(i);}}for(let a=0;a<w;a++){add(a);add((h-1)*w+a);}for(let a=0;a<h;a++){add(a*w);add(a*w+w-1);}for(let j=0;j<q.length;j++){const i=q[j];if(i%w)add(i-1);if(i%w<w-1)add(i+1);add(i-w);add(i+w);}g.putImageData(im,0,0);logo=c;draw();status("Background removed where connected to the edges. Check the preview; reset if needed.");}catch(e){status(e.message);}};
$("clApply").onclick=async()=>{if(!cover||!logo){status("Load a cover and logo first.");return;}draw();canvas.toBlob(blob=>{if(!blob){status("Could not export cover.");return;}const f=new File([blob],"cover-with-logo.png",{type:"image/png"});const dt=new DataTransfer();dt.items.add(f);$("coverDesignUpload").files=dt.files;status("Logo applied to preview. Tap “Save edited cover to this book” to save it.");},"image/png");};
$("clSave").onclick=async()=>{
 try{
  const b=designerBook();
  if(!b)throw Error("Select a book in the Book field above first.");
  if(!cover||!logo)throw Error("Load the current cover and add the logo first.");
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