/* Diduba Blogs: loads posts written in Pages CMS from GitHub and shows them on the site. */
(() => {
  // ---------- SETTINGS (only change these if your repo changes) ----------
  const CONFIG = {
    owner: "krrishray55-cell",
    repo: "DIDUBA",
    branch: "main",
    postsPath: "content/posts",
    // Where blog images are loaded from.
    // Default loads them straight from GitHub, so they work on any domain and appear instantly.
    // To load from your own site instead, use "" (custom domain / username.github.io)
    // or "/DIDUBA" (if your site address ends in /DIDUBA).
    imageBase: "https://raw.githubusercontent.com/krrishray55-cell/DIDUBA/main",
    cacheMinutes: 5, // avoids hitting GitHub's free request limit
  };

  const LIBS = [
    "https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js",
    "https://cdn.jsdelivr.net/npm/dompurify@3.1.6/dist/purify.min.js",
    "https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/dist/js-yaml.min.js",
  ];
  const CACHE_KEY = "diduba-posts-v1";
  const BASE_TITLE = document.title;

  // ---------- HELPERS ----------
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error("Could not load " + src));
      document.head.appendChild(s);
    });
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function resolveImage(src) {
    if (!src) return "";
    src = String(src).trim().replace(/^['"]|['"]$/g, "");
    if (/^(https?:)?\/\/|^data:/i.test(src)) return src;
    return CONFIG.imageBase + "/" + src.replace(/^\.?\//, "");
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return String(iso);
    return d.toLocaleDateString("en-GB", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    });
  }

  function toIso(value) {
    if (!value) return "";
    const d = value instanceof Date ? value : new Date(value);
    return isNaN(d) ? "" : d.toISOString();
  }

  // ---------- LOAD + PARSE POSTS ----------
  function parsePost(fileName, raw) {
    const slug = fileName.replace(/\.md$/i, "");
    const text = raw.replace(/\r\n/g, "\n");
    const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

    let meta = {};
    let body = text;
    if (match) {
      try { meta = jsyaml.load(match[1]) || {}; } catch (e) { console.warn("Bad front matter in", fileName, e); }
      body = match[2];
    }

    return {
      slug,
      title: String(meta.title ?? slug),
      description: meta.description ? String(meta.description) : "",
      image: meta.image ? String(meta.image) : "",
      author: meta.author ? String(meta.author) : "",
      category: meta.category ? String(meta.category) : "",
      date: toIso(meta.date),
      body: body.trim(),
    };
  }

  async function fetchPosts() {
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY));
      if (cached && Date.now() - cached.time < CONFIG.cacheMinutes * 60000) return cached.posts;
    } catch (e) { /* no cache, carry on */ }

    const api = `https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/contents/${CONFIG.postsPath}?ref=${CONFIG.branch}`;
    const res = await fetch(api);
    if (res.status === 404) return []; // folder doesn't exist yet = no posts yet
    if (!res.ok) throw new Error("GitHub responded with " + res.status);

    const files = (await res.json()).filter((f) => f.type === "file" && /\.md$/i.test(f.name));

    const posts = (
      await Promise.all(
        files.map(async (f) => {
          try {
            const r = await fetch(f.download_url);
            return r.ok ? parsePost(f.name, await r.text()) : null;
          } catch (e) { return null; }
        })
      )
    ).filter(Boolean);

    // newest first, posts without a date go last
    posts.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), posts })); } catch (e) {}
    return posts;
  }

  // ---------- VIEWS ----------
  function showList(main, posts) {
    document.title = BASE_TITLE;
    main.innerHTML = "";

    const section = el("section", "container py-5");
    section.appendChild(el("h1", "mb-4", "Diduba Blogs"));
    const list = el("div", "row g-4");
    section.appendChild(list);
    main.appendChild(section);

    if (!posts.length) {
      list.textContent = "No blogs published yet.";
      return;
    }

    posts.forEach((post) => {
      const col = el("div", "col-md-6 col-lg-4");
      const card = el("article", "card h-100 shadow-sm p-3");

      if (post.image) {
        const img = el("img", "card-img-top");
        img.src = resolveImage(post.image);
        img.alt = post.title;
        img.loading = "lazy";
        img.style.height = "200px";
        img.style.objectFit = "cover";
        card.appendChild(img);
      }

      const info = [post.category, formatDate(post.date)].filter(Boolean).join(" • ");
      if (info) card.appendChild(el("small", "text-muted mt-3", info));

      card.appendChild(el("h2", "h4 mt-2", post.title));
      if (post.description) card.appendChild(el("p", "text-muted", post.description));

      const link = el("a", "btn btn-primary mt-auto align-self-start", "Read More");
      link.href = "#" + encodeURIComponent(post.slug);
      card.appendChild(link);

      col.appendChild(card);
      list.appendChild(col);
    });
  }

  function showPost(main, post) {
    document.title = post.title + " | " + BASE_TITLE;
    main.innerHTML = "";

    const section = el("section", "container py-5");
    const back = el("a", "", "← All Blogs");
    back.href = "#";
    section.appendChild(back);

    section.appendChild(el("h1", "mt-3", post.title));

    const info = [post.author && "By " + post.author, post.category, formatDate(post.date)]
      .filter(Boolean)
      .join(" • ");
    if (info) section.appendChild(el("p", "text-muted", info));

    if (post.image) {
      const img = el("img", "img-fluid rounded mb-4");
      img.src = resolveImage(post.image);
      img.alt = post.title;
      section.appendChild(img);
    }

    // Markdown -> safe HTML. A <template> keeps images from loading before we fix their paths.
    const tpl = document.createElement("template");
    tpl.innerHTML = DOMPurify.sanitize(marked.parse(post.body));
    tpl.content.querySelectorAll("img").forEach((img) => {
      img.setAttribute("src", resolveImage(img.getAttribute("src")));
      img.classList.add("img-fluid");
    });
    tpl.content.querySelectorAll("a[href^='http']").forEach((a) => {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });

    const body = el("div", "blog-body");
    body.appendChild(tpl.content);
    section.appendChild(body);

    main.appendChild(section);
  }

  // ---------- START ----------
  document.addEventListener("DOMContentLoaded", async () => {
    const main = document.getElementById("main");
    if (!main) return;

    main.classList.remove("blog-page-empty");
    main.innerHTML = `
      <section class="container py-5">
        <h1>Diduba Blogs</h1>
        <p>Loading blogs...</p>
      </section>
    `;

    try {
      await Promise.all(LIBS.map(loadScript));
      const posts = await fetchPosts();

      const render = () => {
        const slug = decodeURIComponent(location.hash.slice(1));
        const post = slug && posts.find((p) => p.slug === slug);
        if (post) showPost(main, post);
        else showList(main, posts);
        window.scrollTo(0, 0);
      };

      window.addEventListener("hashchange", render);
      render();
    } catch (error) {
      console.error(error);
      main.innerHTML = `
        <section class="container py-5">
          <h1>Diduba Blogs</h1>
          <p>Unable to load blogs. Please try again in a few minutes.</p>
        </section>
      `;
    }
  });
})();
