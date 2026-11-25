import { createCn } from "cn/config"

/**
 * Class merger aware of the ADN Cloud type scale (globals.css `@utility text-*`).
 * Without this, `cn("text-h2", "text-white")` treats `text-h2` as a colour and drops it.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["display", "h1", "h2", "h3", "price", "eyebrow", "body-lg", "body", "body-sm", "label", "caption"] },
      ],
    },
  },
})
