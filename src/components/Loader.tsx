import styled, { css, keyframes } from 'styled-components'
import { Mascot } from './Mascot'

/**
 * Something is loading: the guide hops in place, its shadow shrinking as it rises. No words on screen (the owner wants
 * little text); screen readers hear "Loading". `fill` centres it in the space left on the page.
 */
export function Loader({ fill = false, size = 56, label = 'Loading' }: { fill?: boolean; size?: number; label?: string }) {
  return (
    <Wrap role="status" $fill={fill}>
      <Hop>
        <Mascot size={size} />
      </Hop>
      <Shadow style={{ width: size * 0.7 }} />
      <Hidden>{label}</Hidden>
    </Wrap>
  )
}

const hop = keyframes`
  0%, 100% { transform: translateY(0) scale(1.06, 0.94); }
  15% { transform: translateY(0) scale(1, 1); }
  45% { transform: translateY(-22px) scale(0.97, 1.03); }
  75% { transform: translateY(0) scale(1, 1); }
`

const shrink = keyframes`
  0%, 15%, 75%, 100% { transform: scaleX(1); opacity: 0.35; }
  45% { transform: scaleX(0.6); opacity: 0.18; }
`

const Wrap = styled.div<{ $fill: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${({ theme }) => theme.space.lg} 0;

  ${({ $fill }) =>
    $fill &&
    css`
      flex: 1;
      justify-content: center;
      min-height: 50vh;
    `}
`

const Hop = styled.div`
  transform-origin: 50% 100%;
  animation: ${hop} 0.9s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const Shadow = styled.div`
  height: 8px;
  margin-top: 2px;
  border-radius: 50%;
  background: ${({ theme }) => theme.color.ink};
  opacity: 0.35;
  animation: ${shrink} 0.9s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const Hidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`
