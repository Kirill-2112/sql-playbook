import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import styled, { css } from 'styled-components'
import { setGuest, useAccess } from '../progress/access'
import { useAccount } from '../progress/account'
import { finishOnboarding, useProgress, type Dialect } from '../progress/store'
import { Mascot } from './Mascot'
import { SignInOptions } from './SignInOptions'

const DIALECT: readonly (readonly [string, string, Dialect])[] = [
  ['PostgreSQL', 'Popular for new projects', 'postgres'],
  ['MySQL', 'Common in web apps', 'mysql'],
  ['Not sure yet', 'We will start you with PostgreSQL', 'postgres'],
]

type Step = 0 | 1 | 2
const LAST: Step = 2

/**
 * First launch: a welcome, the dialect (every task is shown in it), then "Create your profile" (Apple or an email
 * code; "Try without an account" keeps everything on this phone), then home. "I already have an account" goes to the
 * sign-in screen instead. Everyone starts at Level 1; the daily goal is asked after the first lesson.
 */
export function WelcomePage() {
  const navigate = useNavigate()
  const progress = useProgress()
  const account = useAccount()
  const { guest } = useAccess()
  const signedIn = account.status === 'signed-in'
  const asked = (useLocation().state as { step?: Step } | null)?.step
  // Someone who learnt before accounts were asked for (or signed out) goes straight to the profile step.
  const [step, setStep] = useState<Step>(asked ?? (progress.onboarded && !signedIn && !guest ? 2 : 0))
  const [dialect, setDialectChoice] = useState<number | null>(null)
  const done = progress.onboarded && (signedIn || guest)

  function finish(choice: number | null) {
    finishOnboarding(choice === null ? progress.dialect : (DIALECT[choice]?.[2] ?? 'postgres'))
    navigate('/', { replace: true })
  }

  // Signed in on the profile step: the first launch is done.
  useEffect(() => {
    if (step === 2 && signedIn) finish(dialect)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, signedIn])

  // Nothing to set up any more (e.g. a bookmark of this page).
  if (done && step !== 2) return <Navigate to="/" replace />

  if (step === 0) {
    return (
      <Screen>
        <Hero>
          <Mascot size={88} />
          <h1>Learn SQL a few minutes a day</h1>
          <p>Short lessons on real databases.</p>
        </Hero>
        <Footer>
          <Primary type="button" onClick={() => setStep(1)}>
            Get started
          </Primary>
          <Ghost type="button" onClick={() => navigate('/sign-in', { state: { from: '/welcome' } })}>
            I already have an account
          </Ghost>
        </Footer>
      </Screen>
    )
  }

  const top = (
    <Top>
      <Back type="button" aria-label="Back" onClick={() => setStep((step - 1) as Step)}>
        ←
      </Back>
      <Bar role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={LAST + 1} aria-valuenow={step}>
        <Fill style={{ width: `${(100 * step) / (LAST + 1)}%` }} />
      </Bar>
    </Top>
  )

  if (step === 2) {
    return (
      <Screen>
        {top}
        <Body>
          <Mascot size={64} />
          <h1>Create your profile</h1>
          <Sub>Keep your progress if you delete the app or change phones.</Sub>
          <SignInOptions
            onGuest={() => {
              setGuest(true)
              finish(dialect)
            }}
          />
        </Body>
      </Screen>
    )
  }

  // The answer moves straight on (a short pause shows the pick); the back arrow undoes it. Signed in or a guest
  // already (back from the sign-in screen): no profile step.
  function pick(i: number) {
    setDialectChoice(i)
    window.setTimeout(() => (signedIn || guest ? finish(i) : setStep(2)), 220)
  }

  return (
    <Screen>
      {top}
      <Body>
        <h1 id="welcome-question">Which SQL do you want to learn?</h1>
        <Sub>You can change this later.</Sub>
        <Options role="group" aria-labelledby="welcome-question">
          {DIALECT.map(([title, detail], i) => (
            <Option key={title} type="button" aria-pressed={dialect === i} $on={dialect === i} onClick={() => pick(i)}>
              <span>
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
              {dialect === i && <Check />}
            </Option>
          ))}
        </Options>
      </Body>
    </Screen>
  )
}

const Screen = styled.div`
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  /* The iOS app draws under the status bar and the Dynamic Island. */
  padding-top: env(safe-area-inset-top);
  background: ${({ theme }) => theme.color.surface};
`

const Hero = styled.main`
  flex: 1;
  max-width: 520px;
  width: 100%;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space.xl} ${({ theme }) => theme.space.md};
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: ${({ theme }) => theme.space.md};

  h1 {
    font-size: ${({ theme }) => theme.size.xxl};
    line-height: 1.1;
  }

  p {
    font-size: ${({ theme }) => theme.size.lg};
    color: ${({ theme }) => theme.color.muted};
  }
`

const Top = styled.header`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  max-width: 560px;
  width: 100%;
  margin: 0 auto;
`

const Back = styled.button`
  width: 44px;
  height: 44px;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.color.muted};
  font-size: ${({ theme }) => theme.size.lg};
  cursor: pointer;
`

const Bar = styled.div`
  flex: 1;
  height: 12px;
  border-radius: 999px;
  background: ${({ theme }) => theme.color.locked};
  overflow: hidden;
`

const Fill = styled.div`
  height: 100%;
  background: ${({ theme }) => theme.color.accent};
  transition: width 0.3s;
`

const Body = styled.main`
  flex: 1;
  max-width: 560px;
  width: 100%;
  margin: 0 auto;
  /* The question sits a little above the middle of the screen, not at the top with empty space below. */
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md} 12vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: ${({ theme }) => theme.space.md};

  h1 {
    font-size: ${({ theme }) => theme.size.xl};
  }
`

const Options = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
`

const Option = styled.button<{ $on: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  min-height: 76px;
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 2px solid ${({ theme }) => theme.color.line};
  border-bottom-width: 4px;
  background: ${({ theme }) => theme.color.surface};
  color: ${({ theme }) => theme.color.ink};
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 0.08s;

  /* A pressed key: the card sinks into its thicker bottom edge. */
  &:active {
    transform: translateY(2px);
    border-bottom-width: 2px;
    margin-bottom: 2px;
  }

  > span:first-child {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  strong {
    font-size: ${({ theme }) => theme.size.md};
  }

  small {
    font-size: ${({ theme }) => theme.size.sm};
    color: ${({ theme }) => theme.color.muted};
  }

  ${({ theme, $on }) =>
    $on &&
    css`
      border-color: ${theme.color.accent};
      background: ${theme.color.accentSoft};
    `}
`

const Sub = styled.p`
  margin-top: -${({ theme }) => theme.space.sm};
  color: ${({ theme }) => theme.color.muted};
`

/** The picked answer, shown when the learner comes back to a question. */
function Check() {
  return (
    <Tick aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m5 12 5 5 9-10" />
      </svg>
    </Tick>
  )
}

const Tick = styled.span`
  flex: none;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: ${({ theme }) => theme.color.accent};
  color: ${({ theme }) => theme.color.surface};
`




const Footer = styled.footer`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
  max-width: 560px;
  width: 100%;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md} calc(${({ theme }) => theme.space.lg} + env(safe-area-inset-bottom));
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
    background: ${({ theme }) => theme.color.locked};
    box-shadow: none;
    color: ${({ theme }) => theme.color.muted};
    cursor: default;
  }
`

const Ghost = styled.button`
  min-height: 44px;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.color.accent};
  font: inherit;
  font-weight: 600;
  cursor: pointer;
`
