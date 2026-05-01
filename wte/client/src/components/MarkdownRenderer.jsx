import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function MarkdownRenderer({ content, className = '' }) {
  return (
    <div className={`prose prose-sm max-w-none dark:prose-invert ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, inline, className, children, ...props }) {
            return (
              <code
                className={`${inline
                  ? 'bg-[var(--color-border)] px-1 py-0.5 rounded text-sm'
                  : 'block bg-[var(--color-border)] p-3 rounded-lg text-sm overflow-x-auto'
                } ${className || ''}`}
                {...props}
              >
                {children}
              </code>
            )
          },
          pre({ children }) {
            return <pre className="bg-transparent p-0">{children}</pre>
          },
          a({ href, children, ...props }) {
            return (
              <a
                href={href}
                className="text-red-500 hover:text-red-600 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
                {...props}
              >
                {children}
              </a>
            )
          },
          blockquote({ children }) {
            return (
              <blockquote className="border-l-4 border-red-500 pl-4 italic text-[var(--color-text-secondary)]">
                {children}
              </blockquote>
            )
          },
          ul({ children }) {
            return <ul className="list-disc pl-5 space-y-1">{children}</ul>
          },
          ol({ children }) {
            return <ol className="list-decimal pl-5 space-y-1">{children}</ol>
          },
          h1({ children }) {
            return <h1 className="text-xl font-bold mt-4 mb-2">{children}</h1>
          },
          h2({ children }) {
            return <h2 className="text-lg font-bold mt-3 mb-2">{children}</h2>
          },
          h3({ children }) {
            return <h3 className="text-base font-bold mt-2 mb-1">{children}</h3>
          },
          p({ children }) {
            return <p className="mb-2 last:mb-0">{children}</p>
          },
          hr() {
            return <hr className="border-[var(--color-border)] my-4" />
          },
          table({ children }) {
            return (
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse border border-[var(--color-border)]">
                  {children}
                </table>
              </div>
            )
          },
          thead({ children }) {
            return <thead className="bg-[var(--color-border)]">{children}</thead>
          },
          th({ children }) {
            return (
              <th className="border border-[var(--color-border)] px-3 py-2 text-left font-semibold">
                {children}
              </th>
            )
          },
          td({ children }) {
            return (
              <td className="border border-[var(--color-border)] px-3 py-2">
                {children}
              </td>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
