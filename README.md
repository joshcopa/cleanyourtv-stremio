# cleanyourtv-stremio
Open-source Stremio Continue Watching add-on for CleanYourTV on LG webOS, featuring synchronized watch history, episode progress, and media artwork.


1. En CleanYourTV Manager abre Add-ons → Repositories → Add from your phone. Escanea el QR e introduce `joshcopa/cleanyourtv-stremio`. Revisa el código antes de confiar en él. Los complementos de servicio se ejecutan como root en la TV.
2. En Add-ons instala y activa Stremio - Seguir viendo. En Personalizar → Top & cards asígnala a un espacio grande. Elige cuatro o tres títulos.
3. En Inicio selecciona la tarjeta, pulsa OK y sigue el enlace de Stremio desde el móvil. Comprueba el dominio de Stremio antes de iniciar sesión. Mantén Inicio abierto mientras se sincroniza. Si el código caduca, pulsa OK de nuevo.
4. Se muestran títulos en curso ordenados por última reproducción, con episodio y porcentaje cuando estén disponibles. Se actualizan aproximadamente cada minuto. OK abre la aplicación de LG (io.strem.tv). Elige allí el título para continuar.

La sesión es independiente de la aplicación de LG. El servicio consulta la biblioteca en api.strem.io y usa link.stremio.com para vincular. Guarda la clave de sesión sin cifrar en el archivo session del directorio privado del complemento, con permisos 0600. No subas ese archivo ni compartas el código. Para borrar la clave local elige Desvincular y confirma en 30 segundos antes de desinstalar. Para revocar el acceso en el servidor usa la gestión de sesiones de Stremio.

Prueba local con Node mediante `node test.js`. Simula la API y el lanzamiento. Pendiente de prueba en una LG real. Si modificas el complemento regenera index.json con tools/addon-index.js del proyecto lasharor/cleanyourtv-WebOS.
