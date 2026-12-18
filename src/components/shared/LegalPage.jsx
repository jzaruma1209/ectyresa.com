import { NavLink } from 'react-router-dom';
import './LegalPage.css';

/** Estructura común de las páginas legales. `sections` es una lista de { title, body }. */
const LegalPage = ({ title, intro, sections }) => (
  <div className="legal">
    <p className="legal__tag">Información legal</p>
    <h1>{title}</h1>
    <p className="legal__date">Última actualización: 18 de diciembre de 2026</p>

    <nav className="legal__nav" aria-label="Páginas legales">
      <NavLink to="/privacidad">Política de privacidad</NavLink>
      <NavLink to="/terminos">Términos y condiciones</NavLink>
    </nav>

    <section>
      <p>{intro}</p>
    </section>

    {sections.map((section, index) => (
      <section key={section.title}>
        <h2>{index + 1}. {section.title}</h2>
        {section.body}
      </section>
    ))}
  </div>
);

export default LegalPage;
