/** The support hotline: the one number for calls, shown in every header, footer and support page, and on the
    "To inquire, call" buttons. Change it here only. */
export const SUPPORT_PHONE = "09610-770 555";
/** The same number for tel: links, in international format. */
export const SUPPORT_PHONE_TEL = "tel:+8809610770555";

/** Where a free domain (any extension except .bd and .com.bd) is registered: the portal's cart. */
export const DOMAIN_REGISTER_URL = "https://portal.adndiginet.com/cart.php?a=add&domain=register";
/** The cart with the name already filled in, so the buyer lands on that domain. */
export const domainRegisterUrl = (domain: string) => `${DOMAIN_REGISTER_URL}&query=${encodeURIComponent(domain)}`;
