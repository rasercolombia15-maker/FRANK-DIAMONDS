# FRANK DIAMONDS

Código inicial integrado para una plataforma de recargas Free Fire LATAM.
Incluye frontend React, estructura de Supabase, esquema SQL con políticas RLS y una función de servidor de ejemplo.

## Importante
Este paquete contiene el código de la aplicación, pero no puede procesar pagos ni entregar diamantes hasta conectar:
1. Un proyecto Supabase (URL y clave pública en `.env`).
2. Un proveedor autorizado de recargas Free Fire y sus credenciales privadas en funciones de servidor.
3. Un proveedor de pagos y sus webhooks verificados.
4. Dominio y despliegue de frontend/backend.

No pongas claves secretas, contraseñas, tokens privados ni claves BEP20 en GitHub.
GitHub Pages no ejecuta el backend. Usa un hosting para aplicaciones y Supabase para backend/base de datos.

## Desarrollo
- Requiere Node.js 20+
- `npm install`
- Copia `.env.example` a `.env` y completa las variables públicas.
- `npm run dev`

## Supabase
1. Crea un proyecto Supabase.
2. Ejecuta `supabase/schema.sql` en SQL Editor.
3. Despliega las Edge Functions con Supabase CLI.
4. Configura los secretos privados desde el panel/CLI de Supabase, nunca en el frontend.

## Cuenta propietaria
El primer usuario se registra normalmente. La asignación de rol `owner` debe hacerse desde el panel seguro de Supabase por un administrador autorizado; nunca se concede por correo desde el navegador.
