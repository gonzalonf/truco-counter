import { createContext, useContext } from 'solid-js';
import type { ParentComponent } from 'solid-js';

import translations from '../i18n/translations.json';

export type Translations = typeof translations.en;

const LanguageContext = createContext<Translations>(translations.en);

export const LanguageProvider: ParentComponent = (props) => {
    const currentLanguageTranslations = /es/.test(navigator.language)
        ? translations.es
        : translations.en;

    return (
        <LanguageContext value={currentLanguageTranslations}>{props.children}</LanguageContext>
    );
};

export const useTranslations = () => useContext(LanguageContext);

export default LanguageContext;
