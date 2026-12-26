import { ExternalLinkIcon, PencilIcon } from './Icons'
import { bankBrand } from '../lib/banks'

export default function AccountActions({ account, onEdit }) {
  const login = bankBrand(account.name)?.login
  return (
    <div className="flex items-center gap-2 flex-shrink-0">
      {login && (
        <a href={login} target="_blank" rel="noopener noreferrer" aria-label={`Log in to ${account.name}`} className="press ghost-btn"><ExternalLinkIcon className="w-4 h-4" />Log In</a>
      )}
      <button type="button" onClick={onEdit} aria-label="Edit account" className="press ghost-btn"><PencilIcon className="w-4 h-4" />Edit</button>
    </div>
  )
}
