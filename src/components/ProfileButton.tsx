import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { useAccount } from '../progress/account'

/** The round profile button (account and settings): the email's initial once signed in, a person icon before. */
export function ProfileButton() {
  const account = useAccount()
  const initial = account.status === 'signed-in' ? account.email.charAt(0).toUpperCase() : null
  return (
    <Round to="/profile" aria-label={account.status === 'signed-in' ? `Profile: ${account.email}` : 'Profile and sign in'} $signedIn={initial !== null}>
      {initial ?? (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
        </svg>
      )}
    </Round>
  )
}

const Round = styled(Link)<{ $signedIn: boolean }>`
  flex: none;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 2px solid ${({ theme, $signedIn }) => ($signedIn ? theme.color.accent : theme.color.line)};
  background: ${({ theme, $signedIn }) => ($signedIn ? theme.color.accent : theme.color.surface)};
  color: ${({ theme, $signedIn }) => ($signedIn ? theme.color.surface : theme.color.muted)};
  font-weight: 700;
  text-decoration: none;
`
