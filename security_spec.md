# Especificación de Seguridad Firestore (Fase 0: Payload-First Security TDD)

## 1. Invariantes de Datos
1. **Aislamiento de Credenciales y Listado de Alumnos**: `/settings/adminAuth` y `/roster/{rosterId}` son accesibles únicamente para sesiones con documento válido en `/adminSessions/{request.auth.uid}` cuyo `authTokenHash` coincida con `/settings/adminAuth`. Ningún alumno puede leer claves asignadas de otros compañeros ni el hash de contraseña del administrador.
2. **Verificación Criptográfica de Sesión Admin**: Para crear `/adminSessions/{authUid}`, la regla exige que `authTokenHash` coincida exactamente con el hash almacenado en `/settings/adminAuth` (cuando `policyVersion == 2`) o con el hash inicial de la contraseña `123` (`numerica_4eso_v1:123`) antes de la inicialización/migración.
3. **Verificación de Clave y Correo sin Listado**: `/accessKeys` y `/emailIndex` prohíben `allow list` (`if false`). Los documentos están indexados por `key_<sha256(clave)>` y `email_<sha256(correo)>`, sin almacenar claves ni correos en texto plano. Una sesión por clave solo puede vincularse al `studentId` registrado en ese `accessKeys/{keyHash}` activo.
4. **Propiedad e Integridad de Identidad**: Todas las lecturas y escrituras sobre `/users/{studentId}`, sus subcolecciones (`attempts`, `weakConcepts`) y `/leaderboard/{studentId}` exigen una sesión activa en `/studentSessions/{request.auth.uid}` para ese `studentId` concreto, o bien sesión verificada de administrador.
5. **Master Gate en Subcolecciones**: No se puede crear un registro en `/users/{studentId}/attempts/{attemptId}` ni en `/users/{studentId}/weakConcepts/{conceptId}` sin que exista el documento padre `/users/{studentId}`.
6. **Integridad Temporal e Inmutabilidad**: `createdAt` debe coincidir con `request.time` al crear y es inmutable en actualizaciones; `updatedAt` debe coincidir con `request.time` en creación y actualización. Los registros en `attempts` son inmutables tras su creación.
7. **Límites Volumétricos y Anti-Shadow-Fields**: Todas las cadenas tienen límite `.size()`, las listas están acotadas (`unlockedBadges.size() <= 15`) y los documentos solo aceptan claves explícitas (`hasAll` + `hasOnly`).
8. **Integridad de Visibilidad en Clasificación**: Solo el administrador puede cambiar `isPublic` en `/leaderboard/{studentId}` o `rankingVisible` en `/users/{studentId}`, `/roster/{rosterId}`, `/studentMeta/{studentId}`, `/emailIndex/{emailHash}` y `/accessKeys/{keyHash}`.

## 2. Payloads "Dirty Dozen" (12 Vectores de Ataque Esperados como PERMISSION_DENIED)
1. **Shadow Field Injection** en `/users/{studentId}`: Añadir `"isAdmin": true` o `"role": "teacher"`.
2. **Admin Session Forgery** en `/adminSessions/{uid}`: Escribir un `authTokenHash` arbitrario que no coincida con `/settings/adminAuth.passwordHash`.
3. **Cross-Student Session Hijack**: Intentar leer o escribir `/users/{otherStudentId}` sin un `/studentSessions/{uid}` que apunte a `otherStudentId`.
4. **Access Key Enumeration**: Ejecutar `list` sobre `/accessKeys` o `/roster` desde una sesión de alumno.
5. **Key-Mode Tampering**: Intentar crear `/studentSessions/{uid}` con `authMethod: "key"` apuntando a un `studentId` diferente al `rosterId` del `accessKeys/{keyHash}`.
6. **Mode Bypass**: Crear `/studentSessions/{uid}` con `authMethod: "email"` cuando `settings/appConfig.studentAuthMode == "key_only"`.
7. **Timestamp Spoofing**: Enviar `createdAt` manipulado en el pasado/futuro en lugar de `serverTimestamp()`.
8. **Immutable Field Tampering**: Modificar `createdAt` o `uid` en un `update` sobre `/users/{studentId}`.
9. **Attempt Mutation**: Intentar `update` sobre `/users/{studentId}/attempts/{attemptId}` para falsear un fallo a acierto.
10. **Orphan Subcollection Write**: Crear un intento en `/users/{studentId}/attempts/{id}` cuando `/users/{studentId}` no existe.
11. **ID Poisoning**: Usar un `attemptId` con caracteres inválidos o longitud > 128 (`"bad/id$123"` o 1500 chars).
12. **Admin Credential Snooping / Ranking Self-Elevation**: Un alumno intenta leer `/settings/adminAuth`, cambiar `/settings/appConfig`, o cambiar `isPublic` en `/leaderboard/{studentId}`.
