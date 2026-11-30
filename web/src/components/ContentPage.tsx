import type { ReactNode } from "react";
import { blocks, type Inline } from "@/lib/blocks";

/**
 * A text page (about, how it works, FAQ, buyers, contact, legal; REV 5 part 3 boards): the drawing-number label, the
 * title at 76px (36px on phones), the intro, a ruled line across the sheet, then the body inside .lk-content (the
 * only place links turn gold on hover). The rule and the body ease in as they scroll into view (CSS only). A page with
 * its own sheets (the FAQ topics) passes `sheets`: the children then follow the header as they are, each with its own
 * rule; `nav` sits under the intro.
 */
export function ContentPage({
  label,
  title,
  intro,
  nav,
  sheets = false,
  children,
}: {
  label: string;
  title: string;
  intro?: string;
  nav?: ReactNode;
  sheets?: boolean;
  children: ReactNode;
}) {
  return (
    <article className="px-gutter-mobile pt-8 pb-section-m md:px-gutter md:pt-16 md:pb-section">
      <header className="flex max-w-4xl flex-col gap-6 md:mt-6">
        <span className="font-mono text-annotation text-text-3" dir="ltr">
          {label}
        </span>
        <h1 className="text-display-m md:text-display">{title}</h1>
        {intro ? <p className="max-w-3xl text-[1.1875rem] leading-[1.85] text-text-2 md:text-[1.375rem]">{intro}</p> : null}
        {nav}
      </header>
      {sheets ? (
        children
      ) : (
        <>
          <SheetRule className="mt-14 md:mt-20" />
          <div className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <div aria-hidden="true" className="hidden lg:block" />
            <div className="lk-content lk-sc-up flex max-w-[46rem] flex-col gap-12 text-lead text-text-2">{children}</div>
          </div>
        </>
      )}
    </article>
  );
}

/** The sheet's rule (REV 5 story boards): a hairline across the page with a tick at each end; it draws in on scroll. */
export function SheetRule({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`lk-sc-line relative h-[13px] ${className}`}>
      <span className="absolute inset-x-0 top-1.5 h-px bg-line-measure" />
      <span className="absolute start-0 top-0 h-[13px] w-px bg-text-3" />
      <span className="absolute end-0 top-0 h-[13px] w-px bg-text-3" />
    </div>
  );
}

/** One text body as blocks (lib/blocks.ts): paragraphs, headings, lists and bold leads; never HTML. */
export function Body({ text, headingLevel = 2 }: { text: string; headingLevel?: 2 | 3 | 4 }) {
  const Heading = headingLevel === 2 ? "h2" : headingLevel === 3 ? "h3" : "h4";

  return (
    <div className="flex flex-col gap-4">
      {blocks(text).map((block, i) => {
        if (block.kind === "heading") {
          return (
            <Heading key={i} className={`${headingLevel === 2 ? "text-h2-m md:text-h2" : "text-h3 font-medium"} pt-4 text-text-1`}>
              {block.text}
            </Heading>
          );
        }
        if (block.kind === "list") {
          const List = block.ordered ? "ol" : "ul";

          return (
            <List key={i} className={`flex flex-col gap-3 ps-6 ${block.ordered ? "list-decimal" : "list-disc"} marker:text-text-3`}>
              {block.items.map((item, j) => (
                <li key={j} className="ps-1">
                  <Lead inline={item} />
                </li>
              ))}
            </List>
          );
        }

        return (
          <p key={i}>
            <Lead inline={block.inline} />
          </p>
        );
      })}
    </div>
  );
}

function Lead({ inline }: { inline: Inline }) {
  return inline.lead === null ? (
    inline.text
  ) : (
    <>
      <strong className="font-medium text-text-1">{inline.lead}</strong> {inline.text}
    </>
  );
}
