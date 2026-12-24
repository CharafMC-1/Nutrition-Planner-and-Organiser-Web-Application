import { AppleIcon, GoogleIcon } from '../../pages/Login/icons'

export type SocialProvider = 'Google' | 'Apple'

/** Google / Apple sign-up buttons followed by the "or" divider. */
export function SocialSignUpButtons({ onSelect }: { onSelect: (provider: SocialProvider) => void }) {
  return (
    <>
      <div className="login-social">
        <button type="button" className="login-social__btn" onClick={() => onSelect('Google')}>
          <GoogleIcon size={17} />
          Google
        </button>
        <button type="button" className="login-social__btn" onClick={() => onSelect('Apple')}>
          <AppleIcon size={17} />
          Apple
        </button>
      </div>

      <div className="login-divider" role="separator">
        <span>or</span>
      </div>
    </>
  )
}
