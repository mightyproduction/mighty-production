
(function () {
"use strict";

const SUPABASE_URL =
"https://alqysyohqwpdfdpgacmc.supabase.co";

const SUPABASE_KEY =
"sb_publishable_om9NCvaeT8ZBXp-YuncUSA_4x1mDr8Q";

const db = window.supabase.createClient(
SUPABASE_URL,
SUPABASE_KEY
);

const filename =
window.location.pathname.split("/").pop() || "index.html";

const pageMap = {
"index.html": "home",
"about.html": "about",
"authors.html": "authors",
"storybooks.html": "storybooks",
"contact.html": "contact",
"officials.html": "officials",
"read.html": "reader"
};

const pageKey = pageMap[filename];

if (!pageKey) return;

const selectors = {
home: {
title: ".hero h1",
subtitle: ".hero .tagline",
intro: "#about .about-content",
sections: "#about"
},
about: {
title: ".hero h1",
subtitle: ".hero p",
intro: "main .content p",
sections: "main"
},
authors: {
title: ".hero h1",
subtitle: ".hero p",
intro: "main .intro",
sections: "main"
},
storybooks: {
title: ".hero h1",
subtitle: ".hero p",
intro: "main .intro",
sections: "main"
},
contact: {
title: ".hero h1",
subtitle: ".hero p",
intro: "main .intro",
sections: "main"
},
officials: {
title: "main h1",
subtitle: "main p",
intro: "main",
sections: "main"
},
reader: {
title: ".book-info h1",
subtitle: ".book-info p",
intro: null,
sections: null
}
};

function setText(selector, value) {
if (!selector || value === undefined || value === null) return;

const element = document.querySelector(selector);

if (element) {
element.textContent = value;
}
}

function setImage(url, alt) {
if (!url) return;

const existing = document.getElementById("managed-banner");

if (existing) {
existing.remove();
}

const image = document.createElement("img");

if(pageKey==="home"){
try{localStorage.setItem("mp-home-banner",JSON.stringify({url,alt:alt||"Mighty Productions banner",background:window.__mpSecondLogoBackground||"transparent"}));}catch(e){}
}
image.id = "managed-banner";
image.loading = "eager";
image.decoding = "async";
image.setAttribute("fetchpriority","high");
image.src = url;
image.alt = alt || "Mighty Productions banner";

image.style.cssText =
"display:block;width:100%;max-height:420px;" +
"object-fit:contain;margin:0 auto;";
if(pageKey==="home"){
 const bg=window.__mpSecondLogoBackground||"transparent";
 image.style.backgroundColor=bg;
}

const hero = pageKey === "reader" ? document.querySelector(".book-info") : document.querySelector(".hero");

if (hero) {
hero.insertAdjacentElement("afterbegin", image);
}
}

function setAnnouncement(message) {
let announcement =
document.getElementById("managed-announcement");

if (!message) {
if (announcement) announcement.remove();
return;
}

if (!announcement) {
announcement = document.createElement("div");
announcement.id = "managed-announcement";

announcement.style.cssText =
"background:#e4c17b;color:#172b27;" +
"text-align:center;padding:12px 15px;" +
"font-family:Arial,sans-serif;font-weight:bold;";

const header = document.querySelector("header");

if (header) {
header.insertAdjacentElement("afterend", announcement);
} else {
document.body.prepend(announcement);
}
}

announcement.textContent = message;
}

function setFooterText(value) {
if (!value) return;

let element = document.getElementById("managed-footer-text");

if (!element) {
element = document.createElement("p");
element.id = "managed-footer-text";

const footer = document.querySelector("footer");

if (footer) {
footer.appendChild(element);
}
}

element.textContent = value;
}

function setNavigationLabel(value) {
if (!value) return;

const link = document.querySelector(
".portal a, footer a[href='officials.html']"
);

if (link) {
link.textContent = value;
}
}

function renderSections(sections) {
if (!Array.isArray(sections)) return;

const config = selectors[pageKey];

if (!config || !config.sections) return;

let container = document.getElementById("managed-sections");

if (!container) {
container = document.createElement("div");
container.id = "managed-sections";

const parent = document.querySelector(config.sections);

if (!parent) return;

parent.appendChild(container);
}

container.replaceChildren();

sections.forEach(section => {
if (!section) return;

const article = document.createElement("article");

article.style.cssText =
"background:#fff;padding:25px;margin:20px auto;" +
"max-width:1000px;border:1px solid #e8e1d3;" +
"line-height:1.8;";

if (section.title) {
const heading = document.createElement("h2");

heading.textContent = section.title;

heading.style.cssText =
"color:#263c32;margin-bottom:12px;";

article.appendChild(heading);
}

if (section.image) {
const image = document.createElement("img");

image.src = section.image;
image.alt = section.title || "Section image";

image.style.cssText =
"display:block;width:100%;max-height:400px;" +
"object-fit:cover;margin:15px 0;";

article.appendChild(image);
}

if (section.body) {
const paragraph = document.createElement("p");

paragraph.textContent = section.body;
paragraph.style.whiteSpace = "pre-wrap";

article.appendChild(paragraph);
}

container.appendChild(article);
});
}

function applyHomepageLayout(layout) {
if(pageKey!=="home"||!layout||typeof layout!=="object")return;
const main=document.querySelector("main");
if(!main)return;
const defaultOrder=["home","featured-authors","author-of-month","books","submit-book","about","authors","contact"];
const valid=new Set(defaultOrder);
const requested=Array.isArray(layout.section_order)?layout.section_order.filter(id=>valid.has(id)):[];
const order=[...requested,...defaultOrder.filter(id=>!requested.includes(id))];
const nodes=order.map(id=>document.getElementById(id)).filter(Boolean);
if(nodes.length){
const firstManaged=main.querySelector("#home,#featured-authors,#author-of-month,#books,#submit-book,#about,#authors,#contact");
if(firstManaged){
const marker=document.createComment("homepage-section-order");
main.insertBefore(marker,firstManaged);
const fragment=document.createDocumentFragment();
nodes.forEach(node=>fragment.appendChild(node));
main.insertBefore(fragment,marker);
marker.remove();
}
}
let style=document.getElementById("mp-home-layout-style");
if(!style){
style=document.createElement("style");
style.id="mp-home-layout-style";
style.textContent=".mp-home-layout-hidden{display:none!important}";
document.head.appendChild(style);
}
const hidden=new Set(Array.isArray(layout.hidden_sections)?layout.hidden_sections:[]);
defaultOrder.forEach(id=>{
const section=document.getElementById(id);
if(section)section.classList.toggle("mp-home-layout-hidden",hidden.has(id));
});
}

function applyContent(content) {
if (!content || typeof content !== "object") return;

const config = selectors[pageKey];

if (!config) return;

if(pageKey==="home") applyHomepageLayout(content.homepage_layout);

if (pageKey === "home") {
const logo = document.getElementById("homepage-logo-image");
const band = document.getElementById("homepage-brand-logo");
if (logo && content.homepage_logo_url) {
try {
const url = new URL(content.homepage_logo_url);
if (url.protocol === "https:" || url.protocol === "http:") {
logo.src = url.href;
logo.onerror = function(){ this.onerror = null; this.src = "logo.jpg"; };
}
} catch (error) { console.warn("Invalid homepage logo URL", error); }
}
if (band) {
const logoBackground = content.homepage_logo_background || "transparent";
if (logoBackground === "transparent") {
band.style.backgroundColor = "transparent";
band.style.borderBottom = "none";
} else if (/^#[0-9a-f]{6}$/i.test(logoBackground)) {
band.style.backgroundColor = logoBackground;
band.style.borderBottom = "3px solid #e4c17b";
}
}
}

if (content.page_title) {
document.title =
content.page_title + " | Mighty Productions";

setText(config.title, content.page_title);
}

if (content.page_subtitle) {
setText(config.subtitle, content.page_subtitle);
}

if (content.intro) {
setText(config.intro, content.intro);
}

if(pageKey==="home"&&!content.banner_image){
 const old=document.getElementById("managed-banner");if(old)old.remove();
 try{localStorage.removeItem("mp-home-banner");}catch(e){}
}
if (content.banner_image) {
if(pageKey==="home") window.__mpSecondLogoBackground=/^#[0-9a-f]{6}$/i.test(content.second_logo_background||"")?content.second_logo_background:"transparent";
setImage(content.banner_image, content.banner_alt);
}

if (pageKey === "home") {
const features = content.homepage_features || {};
setAnnouncement(features.announcement_enabled === true ? content.announcement : "");
} else {
setAnnouncement(content.announcement);
}

if (Array.isArray(content.sections)) {
renderSections(content.sections);
}

setFooterText(content.footer_text);

setNavigationLabel(content.navigation_label);
}

// Reuse the last saved homepage banner immediately on repeat visits.
if(pageKey==="home"){
try{
 const cached=JSON.parse(localStorage.getItem("mp-home-banner")||"null");
 if(cached&&cached.url&&document.querySelector(".hero")){
  window.__mpSecondLogoBackground=cached.background;
  setImage(cached.url,cached.alt);
 }
}catch(e){}
}
async function loadContent() {
try {

const {data,error} = await db
.from("website_content")
.select("content")
.eq("page_key",pageKey)
.maybeSingle();

if (error) {
console.error("Website content error:",error);
return;
}

if (data && data.content) {
applyContent(data.content);
}

} catch(error) {
console.error("Unable to load website content:",error);
}
}

if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded",loadContent);
} else {
loadContent();
}

})();
