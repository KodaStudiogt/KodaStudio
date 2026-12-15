# Skills de seguridad de terceros

Copiadas el 2026-12-12 de https://github.com/mukul975/Anthropic-Cybersecurity-Skills
(commit `87435c9b130524649ac81fbc06a886d074600ba5`, licencia Apache-2.0; cada carpeta conserva su LICENSE).

Del repositorio original (más de 800 skills) solo se instalaron las que aplican a este sitio:

| Skill | Para qué sirve aquí |
| --- | --- |
| `performing-security-headers-audit` | Auditar CSP, HSTS y demás cabeceras de `vercel.json` en un preview |
| `performing-content-security-policy-bypass` | Probar que la CSP aguanta intentos de evasión |
| `testing-cors-misconfiguration` | Probar el CORS de la Edge Function `contact` |
| `securing-serverless-functions` | Revisar la Edge Function (validación, secretos, dependencias) |
| `implementing-secret-scanning-with-gitleaks` | Escaneo de secretos (ya corre en `.github/workflows/seguridad.yml`) |

Se revisó el contenido antes de copiarlo: los `scripts/*.py` solo hacen peticiones HTTP
de prueba a la URL que se les pase o llaman a `gitleaks`; nada se ejecuta solo.
Úsalos únicamente contra dominios de Koda Studio (preview o producción propia).
Para actualizar, volver a copiar desde el repositorio original y revisar el diff.

## mobile-agent-testers

Copiada el 2026-12-12 de https://github.com/pierridotite/mobile-agent-testers
(commit `c402b903f4de83a4806afdc5cc90bd91250f1983`, licencia MIT; se conservan LICENSE y NOTICE). Solo el `SKILL.md`:
la skill no descarga ni ejecuta código; guía la configuración de un repositorio de
testers aparte. Personas, brief y resultados en `documentacion/pruebas/`.
