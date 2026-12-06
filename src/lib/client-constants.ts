export const SITE_URL = "https://quietofficeguide.com";
export const SITE_NAME = "QuietOfficeGuide";
export const DOMAIN_ID = "quietofficeguide.com";

export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/quietofficeguide-chat";

export const OPEN_CHAT_EVENT = "qog:open-chat";

export const AMAZON_TAG_US = "quietofficeguide.com-20";
export const AMAZON_TAG_ES = "quietofficeguide.com-21";

// Replace with your live AdSense Publisher ID when activated
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS LINGAN BORJA",
  location: "Lima, Peru",
  email: "info@charlielingan.com",
  domain: "quietofficeguide.com",
} as const;
