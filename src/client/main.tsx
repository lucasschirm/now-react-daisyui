import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

const rootElement = document.getElementById('root')
if (rootElement) {
    createRoot(rootElement).render(
        <StrictMode>
            <h1>Tailwind CSS + daisyUI showcase</h1>
        </StrictMode>
    )
}
