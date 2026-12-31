import { BellIcon } from '../../pages/Profile/icons'

/** Reminder row with an on/off switch. The choice is saved to the account; notifications themselves aren't sent yet. */
export function ReminderCard({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <div className="wat-remind">
      <span className="wat-remind__icon">
        <BellIcon size={16} />
      </span>
      <div>
        <strong>Remind me every 90 min</strong>
        <span>8 AM – 9 PM · notifications coming soon</span>
      </div>
      <button type="button" role="switch" aria-checked={enabled} aria-label="Water reminders" className="ap-switch" onClick={onToggle} />
    </div>
  )
}
