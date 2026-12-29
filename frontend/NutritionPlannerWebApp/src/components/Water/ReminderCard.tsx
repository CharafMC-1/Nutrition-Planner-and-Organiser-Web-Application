import { BellIcon } from '../../pages/Profile/icons'

/** Reminder row with an on/off switch. Frontend only: no notification is ever sent. */
export function ReminderCard({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <div className="wat-remind">
      <span className="wat-remind__icon">
        <BellIcon size={16} />
      </span>
      <div>
        <strong>Remind me every 90 min</strong>
        <span>8 AM – 9 PM · next at 2:40 PM</span>
      </div>
      <button type="button" role="switch" aria-checked={enabled} aria-label="Water reminders" className="ap-switch" onClick={onToggle} />
    </div>
  )
}
