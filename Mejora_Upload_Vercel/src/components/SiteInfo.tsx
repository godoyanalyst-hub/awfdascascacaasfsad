import { EMAIL } from '../data';

export default function SiteInfo({ privacy }: { privacy: boolean }) {
  return (
    <article className="wrap site-info">
      <h2 className="display" id="panel-title">{privacy ? <>Aviso de <em>Privacidad</em></> : <>Términos de <em>Servicio</em></>}</h2>
      {privacy && import.meta.env.MODE === 'demo' ? (
        <p>Esta vista previa valida el formulario en tu dispositivo. No envía datos ni mensajes. Puedes contactar directamente a Paulina Vega por correo electrónico.</p>
      ) : privacy ? (
        <>
          <p>Al enviar el formulario, compartes tu nombre, correo electrónico, área de interés, mensaje y, si la indicas, tu empresa con Mejora Comunicaciones para responder a tu consulta.</p>
          <p>El formulario utiliza <a href="https://formsubmit.co/privacy.pdf" target="_blank" rel="noopener noreferrer">FormSubmit</a> para remitir esos datos por correo electrónico. También puedes contactar directamente a Paulina Vega.</p>
        </>
      ) : (
        <>
          <p>El formulario permite solicitar una evaluación estratégica. El envío de una solicitud no confirma una reunión ni implica la contratación de un servicio.</p>
          <h3>Créditos fotográficos</h3>
          <p>Mejora Comunicaciones facilitó las fotos de Paulina Vega. Con Image Gen se adaptaron el color de su chaqueta y el fondo de portada, y se creó la imagen ilustrativa de la antena.</p>
          <p><a href="https://commons.wikimedia.org/wiki/File:BOLSA_DE_COMERCIO_RELOJ.jpg">Bolsa de Comercio Reloj</a> de Pepoideas y <a href="https://commons.wikimedia.org/wiki/File:Sanhattan_desde_el_Cerro_San_Crist%C3%B3bal,_Santiago_de_Chile.jpg">Sanhattan desde el Cerro San Cristóbal, Santiago de Chile</a> de AlexVanHeusen, vía Wikimedia Commons. Fotografías y adaptaciones de encuadre y color bajo <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
          <p>Fotos de contexto de <a href="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab">arquitectura</a> y <a href="https://images.unsplash.com/photo-1507842217343-583bb7270b66">biblioteca</a> (<a href="https://unsplash.com/license">Unsplash</a>) y de <a href="https://www.pexels.com/photo/architect-working-with-architectural-model-9618450/">una maqueta de viviendas (Ron Lach, Pexels)</a>.</p>
        </>
      )}
      <a className="info-mail" href={'mailto:' + EMAIL}>{EMAIL}</a>
    </article>
  );
}
