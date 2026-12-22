(() => {
  "use strict";

  const SUPABASE_URL = "https://alqysyohqwpdfdpgacmc.supabase.co";
  const SUPABASE_KEY = "sb_publishable_om9NCvaeT8ZBXp-YuncUSA_4x1mDr8Q";

  const filename = location.pathname.split("/").pop().toLowerCase();

  const pageKeys = {
    "index.html": "home",
    "": "home",
    "about.html": "about",
    "authors.html": "authors",
    "storybooks.html": "storybooks",
    "contact.html": "contact",
    "officials.html": "officials",
    "read.html": "reader"
  };

  const pageKey = pageKeys[filename];
  if (!pageKey) return;

  function loadSupabase() {
    return new Promise((resolve, reject) => {
      if (window.supabase) {
        resolve(window.supabase);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      script.onload = () => resolve(window.supabase);
      script.onerror = () => reject(new Error("Supabase library could not load."));
      document.head.appendChild(script);
    });
  }

  function setText(selector, value) {
    if (typeof value !== "string" || !value.trim()) return;

    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  }

  function setFirstText(selectors, value) {
    if (typeof value !== "string" || !value.trim()) return;

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        element.textContent = value;
        return;
      }
    }
  }

  function safeImageUrl(value) {
    try {
      const url = new URL(value);
      return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  }

  function applyHero(content) {
    setText(".hero h1", content.page_title);

    setFirstText(
      [".hero .tagline", ".hero p"],
      content.page_subtitle
    );

    if (content.announcement) {
      setFirstText(
        [".hero .welcome", ".hero small"],
        content.announcement
      );
    }

    if (content.banner_image) {
      const image = safeImageUrl(content.banner_image);

      if (image) {
        const hero = document.querySelector(".hero");
        if (hero) {
          hero.style.backgroundImage =
            "linear-gradient(rgba(23,43,39,.78),rgba(23,43,39,.78)),url('" +
            image.replace(/'/g, "%27") + "')";
          hero.style.backgroundSize = "cover";
          hero.style.backgroundPosition = "center";
        }
      }
    }
  }

  function applyIntro(content) {
    if (!content.intro) return;

    const selectors = {
      home: ".hero p:not(.tagline)",
      about: "main .content p",
      authors: "main > .intro",
      storybooks: "main > .intro",
      contact: "main > .intro"
    };

    setText(selectors[pageKey] || "main .intro", content.intro);
  }

  function applyHomeSections(sections) {
    const targets = [
      {
        heading: "#featured-authors .section-title h2",
        body: "#featured-authors > .intro"
      },
      {
        heading: "#books .section-title h2",
        body: "#books > .intro"
      },
      {
        heading: "#about .section-title h2",
        body: "#about .about-content p"
      },
      {
        heading: "#authors .section-title h2",
        body: "#authors > .intro"
      }
    ];

    targets.forEach((target, index) => {
      const section = sections[index];
      if (!section) return;

      setText(target.heading, section.title);
      setText(target.body, section.body);
      applySectionImage(target.body, section);
    });
  }

  function applySectionImage(selector, section) {
    if (!section || !section.image) return;

    const url = safeImageUrl(section.image);
    const target = document.querySelector(selector);

    if (!url || !target) return;

    const parent = target.parentElement;
    if (!parent) return;

    let image = parent.querySelector(":scope > img.website-content-image");

    if (!image) {
      image = document.createElement("img");
      image.className = "website-content-image";
      image.style.cssText =
        "display:block;max-width:100%;height:auto;max-height:420px;" +
        "object-fit:contain;margin:18px auto;border-radius:5px;";
      parent.insertBefore(image, target);
    }

    image.src = url;
    image.alt = section.title || "Website image";
  }

  function applyAboutSections(sections) {
    const blocks = document.querySelectorAll("main .content");

    sections.slice(0, 3).forEach((section, index) => {
      const block = blocks[index];
      if (!block) return;

      setText("h2", section.title);
      const heading = block.querySelector("h2");
      if (heading && section.title) heading.textContent = section.title;

      const paragraph = block.querySelector("p");
      if (paragraph && section.body) paragraph.textContent = section.body;

      applySectionImage("main .content:nth-of-type(" + (index + 1) + ") p", section);
    });
  }

  function applySimpleSections(sections) {
    const maps = {
      authors: [
        { heading: "main .heading h2", body: "main > .intro" },
        { heading: ".note h2", body: ".note p" }
      ],
      storybooks: [
        { heading: "main .heading h2", body: "main > .intro" },
        { heading: ".note h2", body: ".note p" }
      ],
      contact: [
        { heading: ".contact-box:first-of-type h2", body: "#publicMessage" },
        { heading: ".contact-box:last-of-type h2", body: ".contact-box:last-of-type .intro" }
      ]
    };

    (maps[pageKey] || []).forEach((target, index) => {
      const section = sections[index];
      if (!section) return;

      setText(target.heading, section.title);
      setText(target.body, section.body);
      applySectionImage(target.body, section);
    });
  }

  function applyFooter(content) {
    if (!content.footer_text) return;

    const footer = document.querySelector("footer");
    if (!footer) return;

    let paragraph = footer.querySelector(".website-managed-footer");

    if (!paragraph) {
      paragraph = document.createElement("p");
      paragraph.className = "website-managed-footer";
      footer.appendChild(paragraph);
    }

    paragraph.textContent = content.footer_text;
  }

  function applyNavigation(content) {
    if (content.navigation_label) {
      const currentFile = filename || "index.html";

      document.querySelectorAll("nav a").forEach(link => {
        const href = (link.getAttribute("href") || "").split("?")[0];
        if (href === currentFile) {
          link.textContent = content.navigation_label;
        }
      });
    }

    document.querySelectorAll("a").forEach(link => {
      const label = (link.textContent || "").trim().toLowerCase();

      if (label.includes("officials' portal")) {
        link.href = "officials.html";
      }
    });
  }

  function applyContent(content) {
    if (!content || typeof content !== "object") return;

    applyHero(content);
    applyIntro(content);

    const sections = Array.isArray(content.sections)
      ? content.sections
      : [];

    if (pageKey === "home") {
      applyHomeSections(sections);
    } else if (pageKey === "about") {
      applyAboutSections(sections);
    } else {
      applySimpleSections(sections);
    }

    applyFooter(content);
    applyNavigation(content);
  }

  async function start() {
    try {
      const library = await loadSupabase();
      const db = library.createClient(SUPABASE_URL, SUPABASE_KEY);

      const { data, error } = await db
        .from("website_content")
        .select("content")
        .eq("page_key", pageKey)
        .maybeSingle();

      if (error) throw error;

      if (data && data.content) {
        applyContent(data.content);
      }

      applyNavigation({});
    } catch (error) {
      console.error("Website content connection error:", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();