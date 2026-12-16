import { renderToString } from 'react-dom/server'
import App from './App'
import Condition from './pages/Condition'
import Home from './pages/Home'
import Live from './pages/Live'

const pages = { home: Home, live: Live, condition: Condition }

export const render = data => renderToString(<App Page={pages[data.page.type]} {...data} />)
