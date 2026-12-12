/**
 * Centralized schema.org builders for Triguna Healthcare.
 *
 * All URLs use the canonical www host so entities stay consistent across pages
 * (canonical tags and index.html already use https://www.trigunahealthcare.com).
 */

export const SITE = {
  url: "https://www.trigunahealthcare.com",
  name: "Triguna Healthcare",
  logo: "https://www.trigunahealthcare.com/assets/triguna_healthcare/Thyrocare.png",
  description:
    "Triguna Healthcare is an official online partner of Thyrocare Technologies Limited, offering blood tests, urine tests, full body health checkups, and home sample collection services across India.",
  telephone: "+91-9611011266",
  email: "",
  address: {
    streetAddress:
      "Sy No, 373/3, Site No 5, Shop No 6, 10th Cross, Classic Paradise Layout, Begur Hulimavu Road, Begur",
    addressLocality: "Bangalore",
    addressRegion: "Karnataka",
    postalCode: "560068",
    addressCountry: "IN",
  },
  sameAs: [
    "https://www.facebook.com/trigunahealthcares",
    "https://www.instagram.com/trigunahealthcare/",
    "https://www.linkedin.com/company/triguna-healthcare/",
    "https://www.youtube.com/@trigunahealthcares",
    "https://medium.com/@trigunahealthcare",
    "https://x.com/Trigunahealth",
  ],
  langs: ["English", "Hindi", "Kannada"],
};

export const ORG_ID = `${SITE.url}/#organization`;
export const WEBSITE_ID = `${SITE.url}/#website`;
export const MEDICAL_BUSINESS_ID = `${SITE.url}/#medicalbusiness`;

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE.name,
    alternateName:
      "Triguna Healthcare Online Pathology & Online Diagnostics Services",
    url: `${SITE.url}/`,
    logo: SITE.logo,
    description: SITE.description,
    telephone: SITE.telephone,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE.telephone,
      contactType: "Customer Service",
      areaServed: "IN",
      availableLanguage: SITE.langs,
    },
    areaServed: { "@type": "Country", name: "India" },
    parentOrganization: {
      "@type": "Organization",
      name: "Thyrocare Technologies Limited",
      url: "https://thyrocare.com",
    },
    sameAs: SITE.sameAs,
  };
}

export function medicalBusinessSchema() {
  return {
    "@type": "MedicalBusiness",
    "@id": MEDICAL_BUSINESS_ID,
    name: SITE.name,
    url: `${SITE.url}/`,
    image: SITE.logo,
    description:
      "Diagnostic services including blood tests, urine tests and full body health checkups with home sample collection.",
    telephone: SITE.telephone,
    medicalSpecialty: "https://schema.org/Pathology",
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.streetAddress,
      addressLocality: SITE.address.addressLocality,
      addressRegion: SITE.address.addressRegion,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.addressCountry,
    },
    areaServed: { "@type": "Country", name: "India" },
    sameAs: SITE.sameAs,
    parentOrganization: { "@id": ORG_ID },
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE.url}/`,
    name: SITE.name,
    description:
      "Online booking platform for preventive health checkups, blood tests, urine tests, and home sample collection across India.",
    publisher: { "@id": ORG_ID },
    inLanguage: "en-IN",
  };
}

/**
 * Build a BreadcrumbList from ordered items.
 * @param {{ name: string, url?: string }[]} items
 */
export function breadcrumbSchema(items = []) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

/**
 * Sitewide graph injected once on every page (Organization, MedicalBusiness, WebSite).
 */
export function siteGraphSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationSchema(),
      medicalBusinessSchema(),
      websiteSchema(),
    ],
  };
}

export function faqPageSchema(faqs = [], url = `${SITE.url}/FAQs`) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function productOfferSchema(pkg = {}) {
  const price = pkg.discounted_price || pkg.actual_price;
  const url = `${SITE.url}/${pkg.url || ""}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: pkg.name1 || pkg.package_name || pkg.name,
    description: pkg.short_description || pkg.description,
    url,
    brand: { "@id": ORG_ID },
    category: "Diagnostic Test Package",
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      ...(price ? { price: String(price) } : {}),
      availability: "https://schema.org/InStock",
      seller: { "@id": MEDICAL_BUSINESS_ID },
      eligibleRegion: { "@type": "Country", name: "India" },
    },
  };
}

export function howToSchema(packageName, steps = []) {
  const url = `${SITE.url}/`;
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to book ${packageName || "a health test"} at home`,
    description: "Book a diagnostic test and arrange doorstep sample collection.",
    totalTime: "PT24H",
    step: steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step,
      text: step,
      url,
    })),
  };
}

export function blogPostingSchema(blog = {}) {
  const slug = blog.url || blog.name;
  const url = `${SITE.url}/blogdetails/${slug || ""}`;
  const dateModified = blog.modified || blog.last_reviewed || blog.creation;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: blog.meta_title || blog.title || blog.name,
    description: blog.meta_description || blog.short_description,
    image: blog.header_image ? absoluteSchemaUrl(blog.header_image) : undefined,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: blog.author || SITE.name,
    },
    publisher: { "@id": ORG_ID },
    ...(dateModified ? { datePublished: dateModified, dateModified } : {}),
  };
}

function absoluteSchemaUrl(value) {
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE.url}/${String(value).replace(/^\//, "")}`;
}
