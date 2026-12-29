(()=>{
const key="mp-favourites";function get(){try{return JSON.parse(localStorage.getItem(key)||"[]");}catch{return [];}}
function has(id){return get().includes(id);}
function toggle(id){let a=get();a=has(id)?a.filter(x=>x!==id):[...a,id];localStorage.setItem(key,JSON.stringify(a));}
window.MPLibrary={has,toggle};
})();