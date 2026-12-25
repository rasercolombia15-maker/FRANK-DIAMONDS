#  de servidor pendientes de conectar

Implementar y desplegar funciones para:
- crear pedido y validar UID/región;
- consultar proveedor autorizado;
- recibir webhooks de pago y verificar firma;
- acreditar wallet solo después de confirmar pago;
- enviar recarga al proveedor y confirmar entrega;
- escribir auditoría.

Las claves del proveedor y del procesador de pago deben guardarse como secretos de Supabase Edge Functions. Nunca confiar en estados enviados por el navegador.
