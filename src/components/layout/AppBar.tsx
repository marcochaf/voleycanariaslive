import { Brand } from './Brand';
import { LangSwitch } from './LangSwitch';

/** Barra superior fija: marca y selector de idioma */
export function AppBar() {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg/85 px-4 pt-[calc(env(safe-area-inset-top)+10px)] pb-2.5 backdrop-blur-md fs:hidden">
      <Brand />
      <LangSwitch />
    </header>
  );
}
