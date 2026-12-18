import { STORE_SOCIAL } from '../lib/social';
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from './ui/SocialIcons';
import lcar from '../assets/img/best_seler_img/lcar.webp';
import shia from '../assets/img/best_seler_img/shia.webp';
import green from '../assets/img/best_seler_img/green.webp';
import creem from '../assets/img/best_seler_img/creem.webp';
import meso from '../assets/img/best_seler_img/meso.webp';
import frute from '../assets/img/best_seler_img/frute.webp';

const FEED = [lcar, shia, green, creem, meso, frute];

const CHANNELS = [
  { href: STORE_SOCIAL.instagram, label: 'إنستجرام', Icon: InstagramIcon },
  { href: STORE_SOCIAL.facebook, label: 'فيسبوك', Icon: FacebookIcon },
  { href: STORE_SOCIAL.whatsapp, label: 'واتساب', Icon: WhatsAppIcon },
];

/** "Follow us" block before the footer: an Instagram-style feed + quiet channel links. */
export default function SocialFollow() {
  return (
    <section aria-labelledby="social-follow-title" className="bg-gradient-to-b from-brand-500 to-brand-light py-14 md:py-20">
      <div className="container-page">
        <div className="flex flex-col items-center text-center">
          <a
            href={STORE_SOCIAL.instagram}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            className="text-xs font-semibold tracking-[0.2em] text-gray-800 hover:text-gray-950 transition-colors"
          >
            @MEKKA_COSMETICS
          </a>
          <h2 id="social-follow-title" className="mt-3 text-[clamp(1.6rem,1.2rem+1.6vw,2.5rem)] font-semibold text-ink">
            انضمي لمجتمع مكه
          </h2>
          <p className="mt-3 max-w-md text-gray-800 leading-[1.9]">
            نصايح عناية يومية، وأحدث المنتجات، وعروض بنعلن عنها على صفحاتنا الأول.
          </p>
        </div>

        {/* Feed */}
        <ul className="mt-10 grid grid-cols-3 md:grid-cols-6 gap-2 sm:gap-3">
          {FEED.map((src, i) => (
            <li key={src}>
              <a
                href={STORE_SOCIAL.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`منشور ${i + 1} على إنستجرام`}
                className="group relative block aspect-square overflow-hidden rounded-xl bg-[#EADFD2]"
              >
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-night/0 group-hover:bg-night/35 transition-colors duration-300">
                  <InstagramIcon className="w-7 h-7 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </span>
              </a>
            </li>
          ))}
        </ul>

        {/* Channels */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {CHANNELS.map(({ href, label, Icon }) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-gray-900/15 px-5 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-colors"
            >
              <Icon className="w-4 h-4" />
              {label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
