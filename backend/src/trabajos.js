// Qué hace el worker con cada tipo de trabajo de la cola.
import { renderizar } from './correos/plantillas.js';
import { enviarCorreo } from './servicios/correo.js';
import { avisarSlack } from './servicios/slack.js';

export const manejadores = {
  // payload: { plantilla, para, idioma, datos }
  async enviar_correo({ plantilla, para, idioma, datos }) {
    const { asunto, texto } = renderizar(plantilla, idioma, datos);
    await enviarCorreo({ para, asunto, texto });
  },

  // payload: { texto }
  async avisar_slack({ texto }) {
    await avisarSlack(texto);
  },
};
