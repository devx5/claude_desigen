// Per-page SEO tags. React 19 moves <title>, <meta> and <link> into <head> by itself.
// <Seo title="من نحن" description="..." path="/about" />
const SITE_NAME = 'مكه ستور';
const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://lasttestmkstore-vutm.vercel.app').replace(/\/$/, '');
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

export default function Seo({ title, description, path = '', image = DEFAULT_IMAGE, noindex = false }) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const url = `${SITE_URL}${path}`;

  return (
    <>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="ar_EG" />
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={image} />
    </>
  );
}
