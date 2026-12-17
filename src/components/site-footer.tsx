import { Link } from '@tanstack/react-router'
import wordmarkImage from '../assets/header-wordmark.jpg'
import facebookLogo from '../assets/facebook-logo.svg'
import instagramLogo from '../assets/instagram-logo.svg'
import linkedinLogo from '../assets/linkedin-logo.svg'
import youtubeLogo from '../assets/youtube-logo.svg'

const socialLinks = [
  { label: 'Instagram', image: instagramLogo, link: 'https://www.instagram.com/swatimagazine?cnvx=aWVndGl1aGtxZmFx' },
  { label: 'Facebook', image: facebookLogo, link: '' },
  { label: 'YouTube', image: youtubeLogo, link: 'https://youtube.com/@swatipublications4565?si=oNFkDz2NEf_wd7si' },
  { label: 'LinkedIn', image: linkedinLogo, link: '' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-white/15 bg-brand-crimson text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-5 pt-4 sm:grid-cols-3">
        <Link to="/" className="justify-self-center sm:justify-self-start" aria-label="Swati home">
          <img
            src={wordmarkImage}
            alt="Swati Publications"
            className="h-auto max-h-12 w-40 object-contain sm:max-h-14"
          />
        </Link>

        <nav
          aria-label="Social media"
          className="flex items-center justify-center gap-3"
        >
          {socialLinks.map(({ label, image, link }) => {
            const logo = <img src={image} alt="" className="h-7 w-7 object-contain" />
            const className =
              'flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white/90'

            return link.trim() ? (
              <a
                key={label}
                aria-label={label}
                title={label}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
              >
                {logo}
              </a>
            ) : (
              <span key={label} aria-label={label} title={label} className={className}>
                {logo}
              </span>
            )
          })}
        </nav>

        <div className="text-center font-telugu text-3xl font-bold leading-tight sm:justify-self-end sm:text-right">
          స్వాతి
          <span className="mt-1 block text-xs font-medium tracking-wide text-red-100">
            స్వాతి సచిత్ర సపరివార పత్రిక
          </span>
        </div>
      </div>

      <div className="px-5 pb-2 text-center text-xs text-red-100/80">
        <nav aria-label="Legal" className="mb-2 flex justify-center gap-5">
          <Link to="/privacy-policy" className="font-bold uppercase hover:text-white hover:underline">
            Privacy Policy
          </Link>
          <Link to="/terms-and-conditions" className="font-bold uppercase hover:text-white hover:underline">
            Terms and Conditions
          </Link>
          <Link to="/refund-and-cancellation" className="font-bold uppercase hover:text-white hover:underline">
            Refund and Cancellation
          </Link>
          <Link to="/about" className="font-bold uppercase hover:text-white hover:underline">
            About Us
          </Link>
        </nav>
        © 2026 Swati Publications. All rights reserved.
      </div>
    </footer>
  )
}
