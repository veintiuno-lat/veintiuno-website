import { Children, isValidElement, type HTMLAttributes, type ImgHTMLAttributes, type ReactNode, type TableHTMLAttributes } from "react";

/**
 * MDX overrides. Typography comes from `.prose` (src/index.css); these only add what CSS can't:
 * heading ids for the "En esta página" list, a scroll wrapper for wide tables, lazy images.
 */

const textOf = (node: ReactNode): string =>
  Children.toArray(node)
    .map((c) => (typeof c === "string" || typeof c === "number" ? String(c) : isValidElement(c) ? textOf((c.props as { children?: ReactNode }).children) : ""))
    .join("");

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const mdxComponents = {
  h2: (props: HTMLAttributes<HTMLHeadingElement>) => <h2 id={slugify(textOf(props.children))} {...props} />,
  h3: (props: HTMLAttributes<HTMLHeadingElement>) => <h3 id={slugify(textOf(props.children))} {...props} />,
  hr: (props: HTMLAttributes<HTMLHRElement>) => <hr className='my-12 border-gray-200' {...props} />,
  table: (props: TableHTMLAttributes<HTMLTableElement>) => (
    <div className='mb-8 overflow-x-auto'>
      <table {...props} className='!mb-0' />
    </div>
  ),
  img: (props: ImgHTMLAttributes<HTMLImageElement>) => (
    <img className='my-8 w-full border border-gray-200' loading='lazy' decoding='async' {...props} />
  ),
};
