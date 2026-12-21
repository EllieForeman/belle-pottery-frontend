import ReactMarkdown from "react-markdown";

// Renders Markdown from Strapi: **bold**, ## headings, - lists, [links](url).
export default function RichText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  // Markdown ignores single line breaks. Two trailing spaces keep them.
  const withBreaks = text
    .replace(/\r\n/g, "\n")
    .replace(/([^\n])\n(?!\n)/g, "$1  \n");

  return (
    <div
      className={`prose text-[var(--foreground)] [--tw-prose-bold:var(--foreground)] [--tw-prose-bullets:var(--foreground)] [--tw-prose-counters:var(--foreground)] [--tw-prose-headings:var(--foreground)] [--tw-prose-links:var(--foreground)] prose-headings:font-bagnard prose-headings:font-normal prose-a:underline-offset-4 [&>:first-child]:mt-0 [&>:last-child]:mb-0 ${className}`}
    >
      <ReactMarkdown
        components={{
          // The page title is already the h1
          h1: ({ node, ...props }) => <h2 {...props} />,
        }}
      >
        {withBreaks}
      </ReactMarkdown>
    </div>
  );
}
