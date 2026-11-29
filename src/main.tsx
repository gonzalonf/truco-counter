import { render } from '@solidjs/web';

import App from './App.tsx';
import './utils/screen-lock.ts';
import './index.css';
import { LanguageProvider } from './context/language.tsx';

render(
    () => (
        <LanguageProvider>
            <App />
        </LanguageProvider>
    ),
    document.getElementById('root') as HTMLElement,
);
