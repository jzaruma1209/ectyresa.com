import { Link } from 'react-router-dom';
import LegalPage from '../../components/shared/LegalPage';
import { usePageMeta } from '../../hooks/usePageMeta';

const SECTIONS = [
  {
    title: 'Uso del sitio y cuenta',
    body: (
      <p>
        Debes entregar información verdadera y mantener en reserva tu contraseña. Para comprar debes tener
        capacidad legal para contratar. Podemos suspender cuentas usadas de forma fraudulenta.
      </p>
    ),
  },
  {
    title: 'Productos, precios y disponibilidad',
    body: (
      <p>
        Las fotos son referenciales. Precios, promociones y existencias pueden cambiar y se confirman al
        momento de procesar el pedido. Si hay un error evidente de precio o no hay stock, te avisaremos
        para que confirmes o canceles sin costo.
      </p>
    ),
  },
  {
    title: 'Pedidos y pagos',
    body: (
      <p>
        El pedido queda confirmado cuando validamos la disponibilidad y el pago. Los medios de pago
        disponibles se informan al comprar o por WhatsApp.
      </p>
    ),
  },
  {
    title: 'Entrega e instalación',
    body: (
      <p>
        Realizamos envíos en Ecuador según cobertura; el costo y el plazo se confirman antes de despachar.
        La instalación de llantas se realiza sin costo adicional en nuestro local de La Troncal.
      </p>
    ),
  },
  {
    title: 'Cambios, devoluciones y garantía',
    body: (
      <p>
        Los productos cuentan con la garantía aplicable del fabricante y con los derechos que reconoce la
        Ley Orgánica de Defensa del Consumidor. Revisa tu pedido al recibirlo y, ante cualquier novedad,
        contáctanos con tu comprobante de compra. La garantía no cubre daños por mal uso, instalación por
        terceros inadecuada, golpes, presión incorrecta o desgaste normal.
      </p>
    ),
  },
  {
    title: 'Datos personales',
    body: (
      <p>
        Tratamos tus datos según nuestra <Link to="/privacidad">política de privacidad</Link>.
      </p>
    ),
  },
  {
    title: 'Legislación y contacto',
    body: (
      <p>
        Estos términos se rigen por las leyes del Ecuador. Consultas y reclamos:{' '}
        <a href="mailto:info@ectyre.com">info@ectyre.com</a>, +593 999601748, o en Av. 25 de Agosto y
        calle Galápagos, La Troncal, Cañar.
      </p>
    ),
  },
];

const TermsPage = () => {
  usePageMeta({
    title: 'Términos y condiciones',
    description: 'Condiciones de compra, pagos, envíos, instalación y garantía de ECTYRE S.A.',
  });
  return (
    <LegalPage
      title="Términos y condiciones"
      intro="Estas condiciones se aplican cuando navegas o compras en ectyre.com, el sitio de ECTYRE S.A."
      sections={SECTIONS}
    />
  );
};

export default TermsPage;
