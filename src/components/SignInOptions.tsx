import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { APPLE_AVAILABLE, sendSignInEmail, signInWithApple, startAccounts, useAccount, verifyEmailCode } from '../progress/account'
import { Loader } from './Loader'
import { TurnstileWidget } from './TurnstileWidget'

/**
 * The ways in, shared by "Create your profile" (first launch), "Welcome back" and the reminder after a lesson:
 * Continue with Apple (iPhone app), Continue with email (a code from the email), and, when `onGuest` is given,
 * "Try without an account". Signing in and creating an account are the same step: a new address gets an account.
 */
export function SignInOptions({ onGuest }: { onGuest?: () => void }) {
  const account = useAccount()
  const emailId = useId()
  const codeId = useId()
  const [mode, setMode] = useState<'buttons' | 'email' | 'code'>('buttons')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [captcha, setCaptcha] = useState<string | null>(null)
  // A Turnstile token works once: a new widget after every attempt.
  const [captchaRound, setCaptchaRound] = useState(0)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    void startAccounts()
  }, [])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const guest = onGuest && (
    <Quiet type="button" onClick={onGuest}>
      Try without an account
    </Quiet>
  )

  if (account.status === 'loading') return <Loader />
  if (account.status === 'signed-in') return <Loader label="Signing in" />
  if (account.status === 'unavailable')
    return (
      <Box>
        <Note>Signing in needs the internet. Try again when you are online.</Note>
        {guest}
      </Box>
    )

  return (
    <Box>
      {account.notice && <Note role="status">{account.notice}</Note>}

      {mode === 'buttons' && (
        <>
          {APPLE_AVAILABLE && (
            <Apple type="button" disabled={busy} onClick={() => void run(signInWithApple)}>
              <svg width="18" height="22" viewBox="0 0 17 20" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.5 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4zM11.6 3c.7-.9 1.2-2 1-3.2-1 .1-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"
                />
              </svg>
              Continue with Apple
            </Apple>
          )}
          <Secondary type="button" onClick={() => setMode('email')}>
            Continue with email
          </Secondary>
          {guest}
        </>
      )}

      {mode === 'email' && (
        <Form
          onSubmit={(e) => {
            e.preventDefault()
            const to = email.trim()
            void run(async () => {
              try {
                await sendSignInEmail(to, captcha ?? undefined)
                setEmail(to)
                setMode('code')
              } finally {
                setCaptcha(null)
                setCaptchaRound((n) => n + 1)
              }
            })
          }}
        >
          <label htmlFor={emailId}>Email</label>
          <input id={emailId} type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoFocus />
          {account.captchaSiteKey && <TurnstileWidget key={captchaRound} siteKey={account.captchaSiteKey} onToken={setCaptcha} />}
          <Primary type="submit" disabled={busy || !email.trim() || (account.captchaSiteKey !== null && !captcha)}>
            {busy ? 'Sending…' : 'Email me a code'}
          </Primary>
          <Quiet type="button" onClick={() => setMode('buttons')}>
            Other ways
          </Quiet>
        </Form>
      )}

      {mode === 'code' && (
        <Form
          onSubmit={(e) => {
            e.preventDefault()
            void run(() => verifyEmailCode(email, code.trim()))
          }}
        >
          <Note>
            We sent a code to <strong>{email}</strong>.
          </Note>
          <label htmlFor={codeId}>Code from the email</label>
          <input id={codeId} inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} placeholder="12345678" autoFocus />
          <Primary type="submit" disabled={busy || code.trim().length < 6}>
            {busy ? 'Checking…' : 'Continue'}
          </Primary>
          <Quiet type="button" onClick={() => setMode('email')}>
            Use another email
          </Quiet>
        </Form>
      )}

      {message && <Note role="status">{message}</Note>}
      <Small>
        By continuing you agree to the <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link>.
      </Small>
    </Box>
  )
}

const Box = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
`

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};

  label {
    font-size: ${({ theme }) => theme.size.sm};
    font-weight: 600;
  }

  input {
    min-height: 52px;
    padding: 0 ${({ theme }) => theme.space.md};
    border-radius: ${({ theme }) => theme.radius.lg};
    border: 2px solid ${({ theme }) => theme.color.line};
    background: ${({ theme }) => theme.color.surface};
    color: ${({ theme }) => theme.color.ink};
    font: inherit;
    font-size: ${({ theme }) => theme.size.lg};
  }

  input:focus {
    border-color: ${({ theme }) => theme.color.accent};
    outline: none;
  }
`

// Apple's own style for its button: black, white logo and text.
const Apple = styled.button`
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.color.ink};
  color: ${({ theme }) => theme.color.surface};
  font: inherit;
  font-size: ${({ theme }) => theme.size.md};
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
  }
`

const Primary = styled.button`
  min-height: 52px;
  border: 0;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.color.accent};
  box-shadow: 0 4px 0 ${({ theme }) => theme.color.accentStrong};
  color: ${({ theme }) => theme.color.surface};
  font: inherit;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    background: ${({ theme }) => theme.color.lockedStrong};
    box-shadow: none;
    cursor: default;
  }
`

const Secondary = styled.button`
  min-height: 52px;
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 2px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.surface};
  color: ${({ theme }) => theme.color.ink};
  font: inherit;
  font-size: ${({ theme }) => theme.size.md};
  font-weight: 600;
  cursor: pointer;
`

// A way out that should not compete with the two buttons above it.
const Quiet = styled.button`
  min-height: 44px;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.color.muted};
  font: inherit;
  font-size: ${({ theme }) => theme.size.sm};
  font-weight: 600;
  cursor: pointer;
`

const Note = styled.p`
  font-size: ${({ theme }) => theme.size.sm};
  color: ${({ theme }) => theme.color.ink};
`

const Small = styled.p`
  margin-top: ${({ theme }) => theme.space.xs};
  font-size: ${({ theme }) => theme.size.xs};
  color: ${({ theme }) => theme.color.muted};
  text-align: center;
`
