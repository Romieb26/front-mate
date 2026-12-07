import { ALL_GROUPS } from '../../../config/constants'

export default function GroupSelect({ groups, value, onChange }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {groups.map((g) => (
        <option key={g.id}>{g.label}</option>
      ))}
      <option>{ALL_GROUPS}</option>
    </select>
  )
}
