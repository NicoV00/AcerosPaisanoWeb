import React from "react";
import { SITE } from "../../seo/siteSeo";

// Textos legales. Revisar razón social y RUT con el estudio contable/jurídico
// antes de publicar. Marco normativo: Ley N° 18.331 y Decreto N° 414/009 (Uruguay).
const COMPANY = "Aceros Paisano S.A.";
const UPDATED = "17 de noviembre de 2026";
const Mail = () => <a href={`mailto:${SITE.email}`}>{SITE.email}</a>;

export const LEGAL_DOCS = {
  privacidad: {
    path: "/privacidad",
    short: "Privacidad",
    title: "Política de Privacidad",
    updated: UPDATED,
    intro: (
      <p className="legal-lead">
        En {COMPANY} (“Aceros Paisano”, “nosotros”) respetamos la privacidad de quienes visitan{" "}
        {SITE.url.replace("https://", "")} (el “Sitio”). Esta política explica qué datos personales
        recopilamos, con qué finalidad, cómo los protegemos y cómo puede ejercer sus derechos, de
        acuerdo con la Ley N° 18.331 de Protección de Datos Personales y su Decreto reglamentario
        N° 414/009.
      </p>
    ),
    sections: [
      {
        id: "responsable",
        title: "Responsable del tratamiento",
        body: (
          <>
            <p>
              El responsable de la base de datos es {COMPANY}, con domicilio en {SITE.address.full}.
            </p>
            <ul>
              <li>Correo electrónico: <Mail /></li>
              <li>Teléfono: {SITE.phone}</li>
            </ul>
          </>
        ),
      },
      {
        id: "datos",
        title: "Datos que recopilamos",
        body: (
          <>
            <p>Recopilamos únicamente los datos necesarios para responder a sus consultas:</p>
            <ul>
              <li>
                <strong>Datos que usted nos facilita</strong> a través del formulario de contacto,
                correo electrónico, teléfono o WhatsApp: nombre, empresa, correo electrónico,
                teléfono y el contenido de su consulta o pedido de cotización.
              </li>
              <li>
                <strong>Datos de navegación</strong> recogidos de forma automática: dirección IP,
                tipo de navegador y dispositivo, páginas visitadas, origen de la visita y
                duración. Estos datos se tratan de forma agregada y con fines estadísticos.
              </li>
            </ul>
            <p>No recopilamos datos sensibles ni datos de pago a través del Sitio.</p>
          </>
        ),
      },
      {
        id: "finalidad",
        title: "Finalidad del tratamiento",
        body: (
          <ul>
            <li>Responder consultas y elaborar cotizaciones de productos y servicios.</li>
            <li>Gestionar la relación comercial, pedidos y entregas.</li>
            <li>Analizar el uso del Sitio para mejorar su contenido y funcionamiento.</li>
            <li>Cumplir obligaciones legales, contables y tributarias.</li>
          </ul>
        ),
      },
      {
        id: "base-legal",
        title: "Consentimiento",
        body: (
          <p>
            Al enviar sus datos por cualquiera de nuestros canales, usted presta su consentimiento
            libre, previo, expreso e informado para su tratamiento con las finalidades descritas.
            Puede revocarlo en cualquier momento escribiendo a <Mail />, sin efectos retroactivos.
          </p>
        ),
      },
      {
        id: "cookies",
        title: "Cookies y analítica",
        body: (
          <>
            <p>
              El Sitio utiliza Google Tag Manager y Google Analytics 4, servicios de Google LLC,
              que emplean cookies para medir visitas e interacciones (por ejemplo, clics en
              WhatsApp o envíos del formulario). La información se procesa de forma agregada y no
              se utiliza para identificarle personalmente.
            </p>
            <p>
              Puede bloquear o eliminar las cookies desde la configuración de su navegador, o
              instalar el complemento de inhabilitación de Google Analytics. El Sitio seguirá
              funcionando con normalidad.
            </p>
          </>
        ),
      },
      {
        id: "terceros",
        title: "Comunicación a terceros",
        body: (
          <>
            <p>
              No vendemos ni cedemos sus datos personales. Solo podrán acceder a ellos los
              proveedores que nos prestan servicios (alojamiento web, correo electrónico,
              analítica, mensajería) en la medida necesaria para prestarlos, o las autoridades
              cuando exista una obligación legal.
            </p>
            <p>
              Algunos de estos proveedores pueden almacenar datos fuera de Uruguay. En esos casos
              la transferencia se realiza conforme a lo dispuesto en el artículo 23 de la Ley
              N° 18.331, con proveedores que ofrecen niveles adecuados de protección.
            </p>
          </>
        ),
      },
      {
        id: "conservacion",
        title: "Conservación y seguridad",
        body: (
          <p>
            Conservamos los datos mientras sean necesarios para la finalidad para la que fueron
            recabados y durante los plazos exigidos por la normativa vigente. Aplicamos medidas
            técnicas y organizativas razonables para protegerlos contra pérdida, acceso no
            autorizado o alteración.
          </p>
        ),
      },
      {
        id: "derechos",
        title: "Sus derechos",
        body: (
          <>
            <p>
              Usted puede ejercer en forma gratuita sus derechos de acceso, rectificación,
              actualización, inclusión y supresión de sus datos personales escribiendo a{" "}
              <Mail /> e indicando su nombre y un documento que acredite su identidad.
              Responderemos dentro de los plazos establecidos por la ley.
            </p>
            <p>
              Si considera que sus derechos no fueron atendidos, puede presentar una denuncia ante
              la Unidad Reguladora y de Control de Datos Personales (URCDP), órgano de control de
              la Ley N° 18.331.
            </p>
          </>
        ),
      },
      {
        id: "cambios",
        title: "Cambios en esta política",
        body: (
          <p>
            Podemos actualizar esta política para reflejar cambios legales o en nuestros
            servicios. La versión vigente es siempre la publicada en esta página, con su fecha de
            última actualización.
          </p>
        ),
      },
    ],
  },

  terminos: {
    path: "/terminos",
    short: "Términos",
    title: "Términos y Condiciones",
    updated: UPDATED,
    intro: (
      <p className="legal-lead">
        Estos Términos y Condiciones regulan el acceso y uso del sitio web{" "}
        {SITE.url.replace("https://", "")} (el “Sitio”), titularidad de {COMPANY}. Al navegar el
        Sitio usted acepta estos términos. Si no está de acuerdo, le pedimos que no lo utilice.
      </p>
    ),
    sections: [
      {
        id: "titular",
        title: "Titular del Sitio",
        body: (
          <p>
            {COMPANY}, con domicilio en {SITE.address.full}. Contacto: <Mail /> · {SITE.phone}.
          </p>
        ),
      },
      {
        id: "objeto",
        title: "Objeto del Sitio",
        body: (
          <p>
            El Sitio tiene carácter informativo: presenta la empresa, sus productos y servicios de
            acero para la construcción, y ofrece canales para solicitar información y
            cotizaciones. El Sitio no constituye una tienda en línea ni permite realizar compras.
          </p>
        ),
      },
      {
        id: "informacion",
        title: "Información de productos",
        body: (
          <>
            <p>
              Las descripciones, medidas, diámetros, especificaciones técnicas, imágenes y
              referencias normativas publicadas son orientativas. Pueden variar según
              disponibilidad, lote o actualización de normas, y no sustituyen el cálculo ni la
              indicación del profesional responsable de cada obra.
            </p>
            <p>
              Las condiciones definitivas de cada venta (producto, cantidades, precio, plazos y
              forma de entrega) son las que figuren en la cotización o confirmación escrita emitida
              por Aceros Paisano.
            </p>
          </>
        ),
      },
      {
        id: "cotizaciones",
        title: "Cotizaciones y precios",
        body: (
          <p>
            Los pedidos de cotización enviados por el Sitio, correo electrónico o WhatsApp no
            constituyen una oferta ni generan obligación de venta para ninguna de las partes. Los
            precios no se publican en el Sitio y se informan únicamente en cada cotización, con el
            plazo de validez que esta indique.
          </p>
        ),
      },
      {
        id: "uso",
        title: "Uso adecuado",
        body: (
          <>
            <p>El usuario se compromete a utilizar el Sitio de forma lícita y a no:</p>
            <ul>
              <li>Enviar información falsa o de terceros sin su autorización.</li>
              <li>Intentar acceder sin autorización a sistemas, servidores o datos del Sitio.</li>
              <li>Introducir virus o código que pueda dañar el Sitio o a otros usuarios.</li>
              <li>Utilizar el contenido con fines comerciales sin autorización previa.</li>
            </ul>
          </>
        ),
      },
      {
        id: "propiedad",
        title: "Propiedad intelectual",
        body: (
          <p>
            Los textos, fotografías, videos, logotipos, marcas, diseño y código del Sitio son
            propiedad de {COMPANY} o se utilizan con autorización de sus titulares, y están
            protegidos por la legislación uruguaya e internacional, incluida la Ley N° 9.739 de
            Derechos de Autor y la Ley N° 17.011 de Marcas. Queda prohibida su reproducción,
            distribución o modificación sin autorización escrita.
          </p>
        ),
      },
      {
        id: "enlaces",
        title: "Enlaces a terceros",
        body: (
          <p>
            El Sitio puede incluir enlaces a servicios de terceros (por ejemplo, WhatsApp, Google
            Maps o redes sociales). Aceros Paisano no controla esos servicios ni es responsable de
            su contenido o de sus políticas de privacidad.
          </p>
        ),
      },
      {
        id: "responsabilidad",
        title: "Limitación de responsabilidad",
        body: (
          <p>
            Procuramos que la información del Sitio sea correcta y esté actualizada, pero no
            garantizamos la ausencia de errores ni la disponibilidad ininterrumpida del Sitio. En
            la medida permitida por la ley, Aceros Paisano no será responsable por daños derivados
            del uso de la información publicada o de la imposibilidad de acceder al Sitio. Nada en
            estos términos limita los derechos que la Ley N° 17.250 de Relaciones de Consumo
            reconoce a los consumidores.
          </p>
        ),
      },
      {
        id: "datos",
        title: "Datos personales",
        body: (
          <p>
            El tratamiento de los datos personales que nos facilite se rige por nuestra{" "}
            <a href="/privacidad">Política de Privacidad</a>.
          </p>
        ),
      },
      {
        id: "ley",
        title: "Ley aplicable y jurisdicción",
        body: (
          <p>
            Estos términos se rigen por las leyes de la República Oriental del Uruguay. Cualquier
            controversia será sometida a los tribunales competentes de la República, sin perjuicio
            de los derechos que correspondan a los consumidores según la normativa vigente.
          </p>
        ),
      },
      {
        id: "modificaciones",
        title: "Modificaciones",
        body: (
          <p>
            Aceros Paisano puede modificar estos términos en cualquier momento. Los cambios rigen
            desde su publicación en esta página, con su fecha de última actualización.
          </p>
        ),
      },
    ],
  },
};
