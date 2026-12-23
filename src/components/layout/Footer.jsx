import { Link } from 'react-router-dom'
import { footerText, givingUrl, organizationName, shopStoreUrl } from '../../data/siteContent'

const exploreLinks = [
  { label: 'About', to: '/about' },
  { label: 'Resources', to: '/resources' },
  { label: 'Find & Share Hope', to: '/witness-cards' },
]

const actionLinks = [
  { label: 'Give', href: givingUrl },
  { label: 'Store', href: shopStoreUrl },
]

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Link className="footer-logo-link" to="/" aria-label={`${organizationName} home`}>
            <img
              className="footer-logo"
              src="/brand/light-overcomes-logo-main.png"
              alt={organizationName}
              loading="lazy"
              decoding="async"
            />
          </Link>
          <p>{footerText}</p>
          <small className="footer-copyright">
            © {new Date().getFullYear()} {organizationName}
          </small>
        </div>

        <div className="footer-link-group footer-explore-group">
          <h2>Explore</h2>
          {exploreLinks.map((item) => (
            <Link className="footer-link" key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="footer-link-group footer-involved-group">
          <h2>Get involved</h2>
          {actionLinks.map((item) => (
            <a
              className="footer-link"
              href={item.href}
              key={item.label}
              rel="noreferrer"
              target="_blank"
            >
              {item.label}
            </a>
          ))}
          <div className="footer-signup-slot" id="email-signup-footer-slot" />
        </div>

        <div className="footer-link-group footer-information-group">
          <h2>Information</h2>
          <Link className="footer-link" to="/terms">
            Terms of Service
          </Link>
          <Link className="footer-link" to="/privacy">
            Privacy Policy
          </Link>
        </div>
      </div>

      <div className="footer-art-wrap" aria-hidden="true">
        <img
          className="footer-art"
          src="/images/footer-mountain-art.webp"
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>
    </footer>
  )
}

export default Footer
