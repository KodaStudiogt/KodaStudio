# Misión: probar la página de Koda Studio como un cliente nuevo

Usa este archivo como `brief` de mobile-agent-testers (modo web) junto con
`personas-kodastudio.json`. Mantiene las reglas del `AGENT_BRIEF.md` original
(captura después de cada acción, `report.md` y `findings.json`).

## Qué revisar
1. La portada: ¿queda claro en 10 segundos qué hace Koda Studio y para quién?
2. El menú móvil: abre, cierra, cada enlace lleva a su sección.
3. El formulario de contacto:
   - Enviar vacío: cada campo marca su error y el foco va al primero.
   - Correo inválido (`ana@`, `ana@empresa`), mensaje de menos de 10 caracteres.
   - Texto con HTML o emojis en el mensaje (`<b>hola</b> 👋`): debe verse como texto.
   - Envío correcto con el correo `success+<persona>@simulator.amazonses.com`.
     **No enviar más de 2 solicitudes reales por persona**: el sitio limita a 5 cada 10 minutos por conexión y cada envío llega al correo del equipo.
4. Diseño en este teléfono: textos cortados, botones bajo la barra del sistema, el teclado tapando campos, contraste en modo oscuro.
5. Movimiento: con movimiento reducido, nada debe animarse solo.
6. Trato: el sitio habla de «usted»; reportar donde cambie a «tú».

## Fuera de alcance
- No intentar ataques ni cargas masivas contra el formulario o Supabase.
- No seguir enlaces a redes sociales más allá de comprobar que abren.
