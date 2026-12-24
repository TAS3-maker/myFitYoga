import { renderToString } from 'react-dom/server'
import App from './App'
import Quiz from './pages/Quiz'
import Catalogue from './pages/Catalogue'
import Condition from './pages/Condition'
import Home from './pages/Home'
import Live from './pages/Live'

import Policy from './pages/Policy'
import ThankYou from './pages/ThankYou'
import Pay from './pages/Pay'

const pages = { quiz: Quiz, catalogue: Catalogue, policy: Policy, thankYou: ThankYou, home: Home, live: Live, condition: Condition, payment: Pay }

export const render = data => renderToString(<App Page={pages[data.page.type]} {...data} />)
