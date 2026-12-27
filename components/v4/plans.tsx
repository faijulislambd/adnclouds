"use client";

import { HostingPlans, ProductPlans } from "@/components/shared/plan-sections";
import { PlanSlider } from "@/components/shared/plan-slider";
import { PlanGrid } from "@/components/shared/pricing-card";
import { products, type Plan, type Product } from "@/lib/data/plans";
import { CompareButton } from "./plan-dock";

/* The shared sliders and grids, with "+ Compare" under each card. */
const compare = (plan: Plan) => <CompareButton plan={plan} />;

export const SliderWithCompare = (props: { only?: Product[]; both?: boolean }) => <PlanSlider {...props} cardFooter={compare} />;
export const HostingWithCompare = () => <HostingPlans footer={compare} />;
export const ProductsWithCompare = ({ only }: { only: Product[] }) => <ProductPlans only={only} footer={compare} />;
export const GridWithCompare = ({ product }: { product: Product }) => <PlanGrid plans={products[product].plans} footer={compare} />;
