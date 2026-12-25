import { InfoIcon } from '../../pages/Login/icons'

/** Same notice the Profile page shows: the page runs on sample data, nothing is sent to a server. */
export function DemoNote({ children }: { children: string }) {
  return (
    <div className="pf-banner pf-banner--info ap-demo" role="note">
      <InfoIcon />
      <p>
        <strong>Demo mode.</strong> {children}
      </p>
    </div>
  )
}
