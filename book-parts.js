/* Optional serial parts: no controls for standalone books. */
window.MPParts={
 async list(db,id){
  const {data,error}=await db.from("book_parts").select("id,part_number,status").eq("book_id",id).eq("status","published").order("part_number");
  if(error){console.warn("Parts unavailable",error);return [];}return data||[];
 },
 label(n){const names=["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten"];return "Part "+(names[n]||n);},
 async attach(db,book,card){
  const parts=await this.list(db,book.id);
  if(!parts.length)return false;
  const nav=document.createElement("nav");nav.setAttribute("aria-label","Book parts");
  nav.style.cssText="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0";
  for(const n of [1,...parts.map(p=>p.part_number)]){
   const a=document.createElement("a");a.textContent=this.label(n);
   a.href="read.html?id="+encodeURIComponent(book.id)+"&part="+n;
   a.style.cssText="display:inline-block;padding:8px 14px;background:#243c33;color:#fff;text-decoration:none;border-radius:4px;font:14px Arial";
   nav.appendChild(a);
  }
  const button=card.querySelector('a[href^="read.html?id="]');
  if(button)button.replaceWith(nav);else card.appendChild(nav);
  return true;
 }
};