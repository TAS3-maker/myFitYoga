import { hydrateRoot } from 'react-dom/client'
import App from './App'
import './site.css'

const pages = {
  quiz: () => import('./pages/Quiz'),
  catalogue: () => import('./pages/Catalogue'),
  policy: () => import('./pages/Policy'),
  thankYou: () => import('./pages/ThankYou'),
  home: () => import('./pages/Home'),
  live: () => import('./pages/Live'),
  condition: () => import('./pages/Condition'),
  payment: () => import('./pages/Pay'),
}

const data = JSON.parse(document.getElementById('page-data').textContent)
const { default: Page } = await pages[data.page.type]()
hydrateRoot(document.getElementById('root'), <App Page={Page} {...data} />)
