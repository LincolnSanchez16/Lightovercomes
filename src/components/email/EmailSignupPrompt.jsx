import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { isEmailSignupVisible } from '../../lib/emailSubscribers'
import EmailSignupForm from './EmailSignupForm'

const EXCLUDED_PATHS = new Set(['/privacy', '/privacy-policy', '/terms', '/tos'])

function captureLauncherAppearance(element) {
  if (!element) {
    return null
  }

  const bounds = element.getBoundingClientRect()
  const style = window.getComputedStyle(element)
  return {
    bounds,
    backgroundColor: style.backgroundColor,
    borderRadius: style.borderRadius,
    boxShadow: style.boxShadow,
    color: style.color,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    padding: style.padding,
  }
}

function EmailSignupPrompt() {
  const { pathname } = useLocation()
  const [isExpanded, setIsExpanded] = useState(false)
  const [footerSlot, setFooterSlot] = useState(null)
  const [isFooterDocked, setIsFooterDocked] = useState(false)
  const footerLauncherRef = useRef(null)
  const dockOriginRef = useRef(null)
  const isPromptAvailable = isEmailSignupVisible && !EXCLUDED_PATHS.has(pathname)

  useEffect(() => {
    setFooterSlot(document.getElementById('email-signup-footer-slot'))
  }, [pathname])

  useEffect(() => {
    if (!isPromptAvailable || !footerSlot) {
      return undefined
    }

    const footer = footerSlot.closest('.site-footer')
    if (!footer) {
      return undefined
    }

    let animationFrame = 0
    let previousScrollY = window.scrollY
    let docked = false

    const updateDockState = () => {
      const currentScrollY = window.scrollY
      const scrollingDown = currentScrollY > previousScrollY
      const footerBounds = footer.getBoundingClientRect()
      const slotBounds = footerSlot.getBoundingClientRect()
      const slotHasEntered = slotBounds.top < window.innerHeight - 8 && slotBounds.bottom > 0
      const footerIsAboveView = footerBounds.top >= window.innerHeight - 8

      if (!docked && slotHasEntered) {
        const floatingLauncher = document.querySelector('.email-signup-launcher')
        dockOriginRef.current = captureLauncherAppearance(floatingLauncher)
        docked = true
        setIsFooterDocked(true)
      } else if (docked && !scrollingDown && footerIsAboveView) {
        dockOriginRef.current = captureLauncherAppearance(footerLauncherRef.current)
        docked = false
        setIsFooterDocked(false)
      }

      previousScrollY = currentScrollY
    }

    const scheduleUpdate = () => {
      window.cancelAnimationFrame(animationFrame)
      animationFrame = window.requestAnimationFrame(updateDockState)
    }

    scheduleUpdate()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [footerSlot, isPromptAvailable, pathname])

  useLayoutEffect(() => {
    const origin = dockOriginRef.current
    const destination = footerLauncherRef.current
    dockOriginRef.current = null

    if (
      !origin ||
      !destination ||
      !destination.animate ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined
    }

    const destinationBounds = destination.getBoundingClientRect()
    const destinationStyle = window.getComputedStyle(destination)
    const animation = destination.animate(
      [
        {
          transform: `translate(${origin.bounds.left - destinationBounds.left}px, ${origin.bounds.top - destinationBounds.top}px) scale(${origin.bounds.width / destinationBounds.width}, ${origin.bounds.height / destinationBounds.height})`,
          transformOrigin: 'top left',
          backgroundColor: origin.backgroundColor,
          borderRadius: origin.borderRadius,
          boxShadow: origin.boxShadow,
          color: origin.color,
          fontSize: origin.fontSize,
          fontWeight: origin.fontWeight,
          padding: origin.padding,
        },
        {
          transform: 'translate(0, 0) scale(1, 1)',
          transformOrigin: 'top left',
          backgroundColor: destinationStyle.backgroundColor,
          borderRadius: destinationStyle.borderRadius,
          boxShadow: destinationStyle.boxShadow,
          color: destinationStyle.color,
          fontSize: destinationStyle.fontSize,
          fontWeight: destinationStyle.fontWeight,
          padding: destinationStyle.padding,
        },
      ],
      { duration: 620, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )

    return () => animation.cancel()
  }, [isFooterDocked])

  useEffect(() => {
    if (!isExpanded) {
      return undefined
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsExpanded(false)
      }
    }

    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isExpanded])

  if (!isPromptAvailable) {
    return null
  }

  const close = () => {
    setIsExpanded(false)
  }

  const footerLauncher = footerSlot
    ? createPortal(
        <button
          ref={footerLauncherRef}
          className={isFooterDocked ? 'footer-signup-trigger footer-link' : 'email-signup-launcher'}
          type="button"
          aria-expanded={isExpanded}
          aria-controls="email-signup-prompt"
          onClick={() => setIsExpanded(true)}
        >
          Stay connected
        </button>,
        isFooterDocked ? footerSlot : document.body,
      )
    : null

  if (!isExpanded) {
    return footerLauncher
  }

  return (
    <>
      <div className="email-signup-prompt-backdrop" onClick={close}>
        <aside
          id="email-signup-prompt"
          className="email-signup-prompt"
          role="dialog"
          aria-modal="true"
          aria-labelledby="email-signup-prompt-title"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="email-signup-prompt-header">
            <div>
              <span className="email-signup-eyebrow">Stay connected</span>
              <h2 id="email-signup-prompt-title">Keep up with Light Overcomes.</h2>
            </div>
            <button className="email-signup-dismiss" type="button" onClick={close}>
              Close
            </button>
          </div>

          <p className="email-signup-prompt-copy">
            Get new resources, ministry updates, and future releases in your inbox.
          </p>

          <EmailSignupForm pagePath={pathname} source="scroll-invitation" />
        </aside>
      </div>
      {footerLauncher}
    </>
  )
}

export default EmailSignupPrompt
