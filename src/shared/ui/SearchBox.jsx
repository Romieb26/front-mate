import { Search } from 'lucide-react'

export default function SearchBox({ value, onChange, placeholder }) {
  return (
    <div className="search">
      <Search size={17} />
      <input placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
