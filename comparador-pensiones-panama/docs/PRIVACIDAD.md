# Privacidad

## Principio central

Este sistema no almacena tu PDF ni tus datos personales. El archivo se procesa temporalmente y se elimina al finalizar.

## Datos tratados

Durante una solicitud, el backend puede procesar temporalmente:

- Nombre completo detectado en el PDF.
- Cedula detectada en el PDF.
- Fecha de nacimiento detectada en el PDF.
- Cuotas reportadas.
- Salarios reportados.
- Posible tabla de salarios por ano.

## No almacenamiento

La primera version no usa base de datos, no crea cuentas de usuario y no guarda archivos cargados.

## Logs

El backend no debe registrar nombre, cedula, salarios ni texto completo del PDF.

## Alcance

La privacidad tambien depende del entorno donde se despliegue el sistema. En produccion se debe revisar configuracion de logs, almacenamiento temporal, CORS, HTTPS y politicas del proveedor de hosting.
