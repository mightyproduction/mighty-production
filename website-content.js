
(function () {
"use strict";

const SUPABASE_URL =
"https://alqysyohqwpdfdpgacmc.supabase.co";

const SUPABASE_KEY =
"sb_publishable_om9NCvaeT8ZBXp-YuncUSA_4x1mDr8Q";

const PAGE_MAP = {
"index.html": "home",
"about.html": "about",
"authors.html": "authors",
"storybooks.html": "storybooks",
"contact.html": "contact",
"officials.html": "officials",
"read.html": "reader"
};

const pathname = window.location.pathname;
const filename = pathname.substring(pathname.lastIndexOf("/") + 1)
|| "index.html";

const pageKey = PAGE_MAP[filename] || "home";

function setText(selectors, value) {
if (value === undefined || value === null || value === "") return;

for (const selector of selectors) {
const elements = document.querySelectorAll(selector);

if (elements.length) {
elements.forEach(element => {
element.textContent = value;
});
return;
}
}
}

function setImage(selectors, url, alt) {
if (!url) return;

for (const selector of selectors) {
const elements = document.querySelectorAll(selector);

if (elements.length) {
elements.forEach(element => {
if (element.tagName === "IMG") {
element.src = url;
if (alt) element.alt = alt;
} else {
element.style.backgroundImage = `url("${url}")`;
element.style.backgroundSize = "cover";
element.style.backgroundPosition = "center";
}
});
return;
}
}
}

function createAnnouncement(message) {
if (!message) return;

let element = document.getElementById("managed-announcement");

if (!element) {
element = document.createElement("div");
element.id = "managed-announcement";

element.style.cssText =
"padding:12px 18px;text-align:center;" +
"background:#173c35;color:#f1d69d;" +
"font-family:Arial,sans-serif;font-weight:bold;";

const header = document.querySelector("header");

if (header) {
header.insertAdjacentElement("afterend", element);
} else {
document.body.prepend(element);
}
}

element.textContent = message;
}

function createManagedSections(sections) {
if (!Array.isArray(sections)) return;

let container = document.getElementById("managed-sections");

if (!container) {
container = document.createElement("div");
container.id = "managed-sections";

const main = document.querySelector("main");

if (main) {
main.appendChild(container);
} else {
document.body.appendChild(container);
}
}

container.replaceChildren();

sections.forEach(section => {
if (!section) return;

const article = document.createElement("article");

article.style.cssText =
"max-width:1000px;margin:25px auto;padding:25px;" +
"background:#fffaf0;border-radius:8px;" +
"line-height:1.8;color:#292820;";

if (section.title) {
const heading = document.createElement("h2");
heading.textContent = section.title;

heading.style.cssText =
"color:#96702f;margin-bottom:14px;";

article.appendChild(heading);
}

if (section.image) {
const image = document.createElement("img");
image.src = section.image;
image.alt = section.title || "Website section image";

image.style.cssText =
"display:block;width:100%;max-height:400px;" +
"object-fit:cover;border-radius:6px;margin:12px 0;";

article.appendChild(image);
}

if (section.body) {
const body = document.createElement("p");
body.textContent = section.body;

body.style.whiteSpace = "pre-wrap";
article.appendChild(body);
}

container.appendChild(article);
});
}

function applyContent(content) {
if (!content || typeof content !== "object") return;

if (content.page_title) {
document.title =
content.page_title + " | Mighty Productions";

setText([
"[data-managed='page-title']",
"#page-title",
".page-title",
".hero h1",
"main > h1"
], content.page_title);
}

setText([
"[data-managed='page-subtitle']",
"#page-subtitle",
".page-subtitle",
".hero p"
], content.page_subtitle);

if (content.announcement) {
createAnnouncement(content.announcement);
}

setText([
"[data-managed='intro']",
"#page-intro",
".page-intro",
".intro-text"
], content.intro);

setImage([
"[data-managed='banner-image']",
"#banner-image",
".managed-banner",
".page-banner img"
], content.banner_image, content.banner_alt);

if (content.banner_alt) {
const banner = document.querySelector(
"[data-managed='banner-image'], #banner-image, .managed-banner img, .page-banner img"
);

if (banner && banner.tagName === "IMG") {
banner.alt = content.banner_alt;
}
}

if (Array.isArray(content.sections)) {
createManagedSections(content.sections);
}

setText([
"[data-managed='footer-text']",
"#footer-text",
".footer-text"
], content.footer_text);

setText([
"[data-managed='navigation-label']",
"#navigation-label",
".navigation-label"
], content.navigation_label);

}

async function loadWebsiteContent() {
try {

if (!window.supabase || !window.supabase.createClient) {
console.error("Supabase library is unavailable.");
return;
}

const client = window.supabase.createClient(
SUPABASE_URL,
SUPABASE_KEY
);

const { data, error } = await client
.from("website_content")
.select("content")
.eq("page_key", pageKey)
.maybeSingle();

if (error) {
console.error("Website content loading failed:", error);
return;
}

if (data && data.content) {
applyContent(data.content);
}

} catch (error) {
console.error("Website content error:", error);
}
}

if (document.readyState === "loading") {
document.addEventListener(
"DOMContentLoaded",
loadWebsiteContent
);
} else {
loadWebsiteContent();
}

})();
