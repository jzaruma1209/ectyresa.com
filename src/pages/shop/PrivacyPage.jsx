import LegalPage from '../../components/shared/LegalPage';
import { usePageMeta } from '../../hooks/usePageMeta';

const SECTIONS = [
  {
    title: 'Responsable del tratamiento',
    body: (
      <p>
        ECTYRE S.A., Av. 25 de Agosto y calle Galápagos, La Troncal, Cañar, Ecuador.
        Correo: <a href="mailto:info@ectyre.com">info@ectyre.com</a>. Teléfono y WhatsApp: +593 999601748.
      </p>
    ),
  },
  {
    title: 'Datos que recopilamos',
    body: (
      <ul>
        <li>Datos de tu cuenta: nombres, apellidos, correo, teléfono y número de identificación (cédula, RUC o pasaporte). La contraseña se guarda cifrada.</li>
        <li>Datos de entrega: provincia, ciudad, dirección y referencia.</li>
        <li>Datos de compra: carrito, pedidos y método de pago elegido.</li>
        <li>Mensajes que nos envías por el chat del sitio, WhatsApp o redes sociales.</li>
        <li>Datos técnicos de navegación, como páginas visitadas, tipo de dispositivo e información guardada en tu navegador para mantener la sesión y el carrito.</li>
      </ul>
    ),
  },
  {
    title: 'Inicio de sesión con Google',
    body: (
      <>
        <p>
          Si eliges «Continuar con Google», recibimos de tu cuenta de Google únicamente tu nombre,
          tu correo electrónico y el identificador de la cuenta. Los usamos solo para crear tu cuenta
          en ECTYRE y permitirte iniciar sesión.
        </p>
        <p>
          No recibimos tu contraseña de Google ni accedemos a tu Gmail, contactos o archivos. No vendemos
          estos datos ni los usamos para publicidad. Puedes retirar el acceso en cualquier momento desde{' '}
          <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer">la configuración de tu cuenta de Google</a>.
        </p>
      </>
    ),
  },
  {
    title: 'Para qué usamos tus datos',
    body: (
      <ul>
        <li>Crear y proteger tu cuenta.</li>
        <li>Procesar, entregar e instalar tus pedidos y emitir los comprobantes que exige la ley.</li>
        <li>Responder consultas y dar soporte y garantía.</li>
        <li>Enviarte avisos sobre tu cuenta o tus pedidos, como la recuperación de contraseña.</li>
        <li>Medir el uso del sitio para mejorarlo.</li>
      </ul>
    ),
  },
  {
    title: 'Con quién compartimos datos',
    body: (
      <>
        <p>No vendemos tus datos personales. Solo los tratan, en lo necesario para prestar el servicio:</p>
        <ul>
          <li>Proveedores de alojamiento, base de datos, correo e imágenes del sitio.</li>
          <li>Google (inicio de sesión y, si está activa, analítica), y WhatsApp o Facebook cuando tú nos escribes por esos medios.</li>
          <li>Empresas de transporte, para entregar tu pedido.</li>
          <li>Autoridades competentes, cuando la ley lo exija.</li>
        </ul>
        <p>Algunos de estos proveedores pueden procesar datos fuera del Ecuador.</p>
      </>
    ),
  },
  {
    title: 'Conservación y seguridad',
    body: (
      <p>
        Conservamos tus datos mientras tu cuenta esté activa o mientras lo exijan las obligaciones legales,
        tributarias o de garantía. Aplicamos medidas razonables de seguridad, como conexión cifrada (HTTPS)
        y contraseñas cifradas, aunque ningún sistema es completamente infalible.
      </p>
    ),
  },
  {
    title: 'Tus derechos',
    body: (
      <p>
        Conforme a la Ley Orgánica de Protección de Datos Personales del Ecuador, puedes solicitar el acceso,
        rectificación, actualización, eliminación, oposición o portabilidad de tus datos, y retirar tu
        consentimiento. Para eliminar tu cuenta o ejercer cualquiera de estos derechos, escribe a{' '}
        <a href="mailto:info@ectyre.com">info@ectyre.com</a>. También puedes reclamar ante la
        Superintendencia de Protección de Datos Personales.
      </p>
    ),
  },
  {
    title: 'Cambios a esta política',
    body: <p>Si actualizamos esta política, publicaremos la nueva versión en esta misma página con su fecha.</p>,
  },
];

const PrivacyPage = () => {
  usePageMeta({
    title: 'Política de privacidad',
    description: 'Cómo ECTYRE S.A. recopila, usa y protege tus datos personales, incluido el inicio de sesión con Google.',
  });
  return (
    <LegalPage
      title="Política de privacidad"
      intro="Esta política explica qué datos personales tratamos cuando usas ectyre.com, para qué los usamos y cómo puedes controlarlos."
      sections={SECTIONS}
    />
  );
};

export default PrivacyPage;
