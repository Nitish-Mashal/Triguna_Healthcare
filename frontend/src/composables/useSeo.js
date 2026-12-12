/**
 * Centralized head / SEO manager for the Triguna Healthcare SPA.
 *
 * Replaces the ad-hoc `updatePageSEO` helpers scattered across components so
 * title, description, canonical, Open Graph, Twitter and JSON-LD are managed in
 * one place. Safe to call from the router and from components.
 */

const DEFAULT_IMAGE =
  "https://www.trigunahealthcare.com/files/working-lab.jpg";
const DEFAULT_TITLE = "Triguna Healthcare | Blood Tests & Full Body Health Checkups";
const DEFAULT_DESCRIPTION =
  "Book blood tests and full body health checkups at home in Bangalore with free sample collection and reports from Thyrocare's trusted labs.";
const SITE_NAME = "Triguna Healthcare";

export const SITE_URL = "https://www.trigunahealthcare.com";

function setMeta(attr, key, content) {
  if (content === undefined || content === null || content === "") return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function setTitle(title) {
  document.title = title || DEFAULT_TITLE;
}

export function setDescription(description) {
  setMeta("name", "description", description || DEFAULT_DESCRIPTION);
}

export function setRobots(content) {
  setMeta("name", "robots", content);
}

export function setCanonical(url) {
  if (!url) return;
  let link = document.head.querySelector("link[rel='canonical']");
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", url);
}

export function setOpenGraph({ title, description, url, image, type } = {}) {
  setMeta("property", "og:title", title || DEFAULT_TITLE);
  setMeta("property", "og:description", description || DEFAULT_DESCRIPTION);
  setMeta("property", "og:type", type || "website");
  setMeta("property", "og:url", url || SITE_URL + "/");
  setMeta("property", "og:image", image || DEFAULT_IMAGE);
  setMeta("property", "og:site_name", SITE_NAME);
  setMeta("property", "og:locale", "en_IN");
}

export function setTwitter({ title, description, image } = {}) {
  setMeta("name", "twitter:card", "summary_large_image");
  setMeta("name", "twitter:title", title || DEFAULT_TITLE);
  setMeta("name", "twitter:description", description || DEFAULT_DESCRIPTION);
  setMeta("name", "twitter:image", image || DEFAULT_IMAGE);
}

function absoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return SITE_URL + "/";
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return SITE_URL + (pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`);
}

/**
 * Apply the full set of head tags for a route/page in one call.
 */
export function applySeo({
  title,
  description,
  canonical,
  image,
  type,
} = {}) {
  const url = absoluteUrl(canonical);
  setTitle(title);
  setDescription(description);
  setCanonical(url);
  setOpenGraph({ title, description, url, image, type });
  setTwitter({ title, description, image });
}

/**
 * Insert or replace a JSON-LD script block by id.
 */
export function upsertJsonLd(id, data) {
  if (!id || !data) return;
  let script = document.getElementById(id);
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function removeJsonLd(id) {
  const script = document.getElementById(id);
  if (script) script.remove();
}
