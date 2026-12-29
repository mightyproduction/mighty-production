(()=>{
const dialog=document.createElement("dialog");dialog.id="bookDetails";dialog.style.cssText="width:min(560px,94vw);max-height:85vh;overflow:auto;border:1px solid #d6b45c;border-radius:12px;padding:22px;background:#faf8f2;color:#172b27;font:16px Arial,sans-serif";
document.body.appendChild(dialog);
function show(book){
 dialog.replaceChildren();
 const close=document.createElement("button");close.textContent="Close";close.style.cssText="float:right;padding:8px;cursor:pointer";close.onclick=()=>dialog.close();dialog.append(close);
 if(book.cover_url){const img=document.createElement("img");img.src=book.cover_url;img.alt="Book cover";img.style.cssText="display:block;width:150px;max-width:60%;margin:10px auto;";dialog.append(img);}
 const title=document.createElement("h2");title.textContent=book.title||"Untitled";dialog.append(title);
 const author=document.createElement("p");author.textContent="By "+(book.author_name||"Unknown author");dialog.append(author);
 const desc=document.createElement("p");desc.textContent=book.synopsis||"No synopsis available.";desc.style.lineHeight="1.6";dialog.append(desc);
 const read=document.createElement("a");read.href="read.html?id="+encodeURIComponent(book.id);read.textContent="Start reading →";read.style.cssText="display:inline-block;background:#172b27;color:white;padding:12px 18px;border-radius:6px;text-decoration:none;margin:8px 0";dialog.append(read);
 const parts=document.createElement("div");dialog.append(parts);if(window.MPParts)window.MPParts.attach(db,book,parts);
 dialog.showModal();
}
window.MPBookDetails={show};
})();