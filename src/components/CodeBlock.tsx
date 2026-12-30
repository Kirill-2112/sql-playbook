import styled from 'styled-components'

/** `wrap` breaks long lines instead of scrolling sideways: for short queries that must be seen whole on a phone. */
export function CodeBlock({ sql, wrap = false }: { sql: string; wrap?: boolean }) {
  return (
    <Pre $wrap={wrap}>
      <code>{sql}</code>
    </Pre>
  )
}

const Pre = styled.pre<{ $wrap: boolean }>`
  margin: 0;
  white-space: ${({ $wrap }) => ($wrap ? 'pre-wrap' : 'pre')};
  padding: ${({ theme }) => theme.space.md};
  background: ${({ theme }) => theme.color.codeBg};
  color: ${({ theme }) => theme.color.codeInk};
  border-radius: ${({ theme }) => theme.radius.md};
  overflow-x: auto;
  font-size: ${({ theme }) => theme.size.sm};
  line-height: 1.55;

  code {
    background: none;
    padding: 0;
    color: inherit;
    font-size: inherit;
  }
`
