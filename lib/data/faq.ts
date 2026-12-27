export type Faq = { q: string; a: string };

export const cloudFaqs: Faq[] = [
  // ADN still has to supply this answer.
  { q: "Which server to choose: Traditional or Cloud?", a: "[Answer to be supplied by ADN]" },
  { q: 'What does "dedicated core" mean?', a: 'A "dedicated core" refers to a physical CPU core reserved exclusively for your hosting needs, ensuring optimal performance and consistent reliability.' },
  { q: "Why is my website running slowly?", a: "Your website may run slowly due to high traffic, large file sizes, outdated software, or insufficient server resources. Optimizing these factors can improve speed." },
  { q: "What add-ons do you offer?", a: "We offer a range of add-ons, including SSL certificates, additional storage, advanced security features, and backup solutions to enhance your hosting experience." },
  { q: "What is a data center?", a: "A data center is a secure facility that houses servers and network equipment to store, manage, and deliver data for websites and applications." },
  { q: "Where are your data center locations?", a: "Our data centers are strategically located across multiple regions to ensure high availability, low latency, and improved performance worldwide." },
];

export const domainFaqs: Faq[] = [
  { q: "How do I register a domain name?", a: "Choose a domain name, check availability, and follow the steps to purchase and register it." },
  { q: "What is the cost of domain registration?", a: "Prices vary by domain extension. We offer affordable options for all budgets." },
  { q: "Can I transfer my domain to your platform?", a: "Yes, you can transfer your domain easily using our simple transfer process." },
  { q: "How can I check the expiry date of my domain?", a: "Use our domain expiry check tool to track your domain's registration and renewal status." },
  { q: "Do you provide domain registration in Bangladesh?", a: "Yes, we offer domain registration in Bangladesh with local support for easy management." },
];
