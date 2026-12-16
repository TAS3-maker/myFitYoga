import logo from '../assets/asset 0.png'
import ActionButton from './ActionButton'

export default function Header({ actions, onAction }) {
  return (
    <header className="bg-white px-3">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 py-2.5">
        <img src={logo} alt="MYFIT YOGA" width="894" height="285" className="w-24 sm:w-36" />
        <nav aria-label="Contact and enrollment" className="flex flex-wrap gap-2 sm:gap-5">
          {actions.map(action => <ActionButton key={action.label} {...action} onAction={onAction} />)}
        </nav>
      </div>
    </header>
  )
}
