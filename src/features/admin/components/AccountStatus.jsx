export default function AccountStatus({ status }) {
  return <span className={'status ' + (status === 'Activo' ? 'done-status' : 'pending-status')}>{status}</span>
}
