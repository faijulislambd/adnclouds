import { SUPPORT_PHONE, SUPPORT_PHONE_TEL } from "@/lib/site";

export const contact = {
  hotline: { label: SUPPORT_PHONE, href: SUPPORT_PHONE_TEL },
  mobile: { label: "+8801777 770 555", href: "tel:+8801777770555" },
  email: { label: "info@adndiginet.com", href: "mailto:info@adndiginet.com" },
};

export const offices = [
  { name: "Registered Office", address: "Red Crescent Concord Tower, 19th Floor, 17 Mohakhali C/A, Dhaka-1212." },
  { name: "Corporate Office", address: "Mohakhali Tower (8th Floor), 82, Mohakhali C/A, Bir Uttam AK Khandakar Road, Dhaka-1212." },
];

export const links = {
  order: "https://portal.adndiginet.com/cart.php",
  login: "https://adndiginet.com/portal",
  domainRegister: "https://portal.adndiginet.com/cart.php?a=add&domain=register",
  domainTransfer: "https://portal.adndiginet.com/cart.php?a=add&domain=transfer",
  about: "https://adndiginet.com/about-company",
  terms: "https://adndiginet.com/terms-and-conditions",
  refund: "https://adndiginet.com/return-and-refund-policy",
  privacy: "https://adndiginet.com/privacy-policy",
};
