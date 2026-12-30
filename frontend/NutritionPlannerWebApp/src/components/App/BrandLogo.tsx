import logo from '../../assets/afiya-logo.jpg'

/** The official عافية (Afiya) logo, shown unchanged (original 1125 × 689 ratio, sized by CSS width only). */
export function BrandLogo({ className = '' }: { className?: string }) {
  return <img className={`brand-logo ${className}`.trim()} src={logo} width={1125} height={689} alt="عافية (Afiya)" />
}
