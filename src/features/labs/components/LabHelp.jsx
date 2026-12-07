export default function LabHelp({ title, items }) {
  return (
    <div className="logic-help">
      <b>{title}</b>
      {items.map((text) => (
        <span key={text}>{text}</span>
      ))}
    </div>
  )
}
