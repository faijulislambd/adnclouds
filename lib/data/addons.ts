export const CALL_FOR_PRICE = "Call for Updated Price";
export const addOnsNote = "To Add These Items, Please First Select A Package From The Options Above, And Then Proceed To Add The Desired Items From Your Cart";

export const addOns = [
  { item: "Extra Storage- 10GB (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳156" },
  { item: "Extra Storage- 20GB (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳310" },
  { item: "Extra Storage- 50GB (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳774" },
  { item: "Load-Balancer (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳1,547" },
  { item: "cPanel - 1 Account (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳2,320" },
  { item: "cPanel - 2 to 5 Accounts (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳3,401" },
  { item: "SSL Certificate (Yearly)", shared: CALL_FOR_PRICE, dedicated: "৳4,640" },
];

export const addOnTabs = [
  { value: "shared", label: "Paid Add-ons for Shared", tagline: "Boost Your Experience With Shared Paid Add-Ons for Enhanced Features" },
  { value: "dedicated", label: "Paid Add-ons for Dedicated", tagline: "Enhance Your Experience With Dedicated Paid Add-Ons for Advanced Features" },
] as const;

/** The three extra-storage add-ons, for the storage slider. */
export const storageSteps = [10, 20, 50].map((amount, i) => ({ amount, ...addOns[i] }));
