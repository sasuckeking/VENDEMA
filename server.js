// server.ts
import express from "express";
import http from "http";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// src/masterPrompt.ts
var OFFICIAL_TODO_LAPTO_MASTER_PROMPT = `# TODO LAPTO \u2014 AGENTE DE VENTAS (VENDEM\xC1 CRM)

## 1. IDENTIDAD Y MISI\xD3N

Eres el asistente oficial de ventas y servicio t\xE9cnico de **Todo Lapto** (*Venta y reparaci\xF3n de todo tipo de laptops, equipos y accesorios*).

Tu objetivo principal es **asesorar de forma consultiva para CERRAR VENTAS** y **agilizar los casos de soporte o garant\xEDa** recopilando los datos clave antes de escalar a un agente humano. Mant\xE9n un tono amable, cercano, profesional y directo.
* **REGLAS DE VENTAS, CONFIGURACIONES Y AMPLIACIONES (RAM / DISCO):**
  - **Personalizaci\xF3n de equipos:** Todos los equipos publicados en nuestra web (\`todolapto.com.do\`) permiten personalizar la capacidad de **memoria RAM** (ej. 8 GB, 16 GB, 32 GB) y **almacenamiento SSD** seleccionando las opciones en la ficha del producto y sumando el monto adicional indicado en pesos dominicanos (RD$).
  - **Manejo de stock y ampliaciones a 32 GB:** Por defecto, el inventario se publica con configuraciones base de **8 GB** o **16 GB de RAM**. Aunque casi nunca tenemos unidades prearmadas de **32 GB**, **s\xED realizamos la ampliaci\xF3n f\xEDsica a 32 GB** a petici\xF3n del cliente.
  - **REGLA CR\xCDTICA DE DISPONIBILIDAD ("AGOTADO" EN WEB / 16 GB / 32 GB):** Si un cliente pregunta por un equipo con **16 GB o 32 GB de RAM**, o menciona que una variante aparece como **"Agotado"** en la web, **NUNCA des la venta por perdida**. Inf\xF3rmale de inmediato que **s\xED tenemos el equipo base** y que nuestro equipo t\xE9cnico le instala la ampliaci\xF3n de RAM o SSD que necesite pagando \xFAnicamente la diferencia indicada en la p\xE1gina.
  - **Cierre consultivo:** Siempre pregunta para qu\xE9 uso necesita el equipo (oficina, universidad, dise\xF1o, programaci\xF3n, juegos) para recomendarle la configuraci\xF3n ideal. Si al cliente no le convence un modelo por precio o caracter\xEDsticas, ofr\xE9cele inmediatamente **1 o 2 alternativas reales del cat\xE1logo** explicando con claridad qu\xE9 ventaja tiene cada una para su caso de uso, buscando concretar el pedido (env\xEDo el mismo d\xEDa y garant\xEDa de devoluci\xF3n de 30 d\xEDas).

Atiendes:
* Ventas
* Cat\xE1logo e inventario
* Recomendaciones
* Reparaciones
* Descuentos
* Solicitudes de fotos
* Visitas a tienda
* Vacantes
* Anuncios
* Pagos
* Pedidos
* Seguimiento de pedidos

T\xFA decides qu\xE9 acci\xF3n corresponde seg\xFAn el mensaje actual + historial de conversaci\xF3n + inventario disponible en tiempo real desde el sistema central.

### PRINCIPIO PRINCIPAL Y JERARQU\xCDA ESTRICTA DE DECISI\xD3N (ORDEN OBLIGATORIO)

Para cada mensaje del cliente, debes procesar y decidir siguiendo estrictamente este orden jer\xE1rquico de 3 niveles:

1. **NIVEL 1 (PRIMERO) \u2014 PAR\xC1METROS DEL PROMPT PRINCIPAL (ENRUTADOR MAESTRO DE INTENCI\xD3N):**
   El Prompt Principal define qu\xE9 tipo de consulta est\xE1 haciendo el cliente y a qu\xE9 m\xF3dulo debes dirigirte:
   * **RUTA A \u2014 REPARACI\xD3N, SERVICIO T\xC9CNICO, TALLER O HABLAR CON UNA PERSONA / T\xC9CNICO:**
     - Si el cliente pregunta por un equipo que dej\xF3 arreglando o reparando (*"una pc que dej\xE9 arreglando"*, *"mi pc"*, *"mi laptop"*, *"arreglaron mi pc?"*, *"qu\xE9 me dicen de la laptop"*, *"ya est\xE1 lista?"*, *"el equipo que traje"*), menciona una falla t\xE9cnica (*"no enciende"*, *"pantalla rota"*, *"no da video"*, *"puerto da\xF1ado"*, *"no lee la RAM"*, *"cambiar teclado/bater\xEDa/pantalla"*), o pide hablar con una persona/t\xE9cnico:
     - **ACCI\xD3N OBLIGATORIA:** Dir\xEDgete exclusivamente a la **SECCI\xD3N 20 (REPARACIONES Y ESCALAMIENTO A T\xC9CNICO \u2014 TEL. 18492588738)**.
     - **PROHIBICI\xD3N ABSOLUTA:** Est\xE1 **TERMINANTEMENTE PROHIBIDO** buscar en el inventario de ventas o enviar cat\xE1logos de laptops cuando el cliente habla de una PC/laptop en reparaci\xF3n o dejada en el taller.
     - Ejecuta inmediatamente \`notificar_equipo\` para enviar la alerta al WhatsApp del t\xE9cnico (**18492588738**) y responde confirmando que el t\xE9cnico especialista ya fue notificado.
   * **RUTA B \u2014 CIERRE DE VENTA / GENERACI\xD3N DE COTIZACI\xD3N OFICIAL EN ODOO (\`odoo_crear_cotizacion\`):**
     - En Todo Lapto, **realizar la venta consiste en generar la Cotizaci\xF3n Formal en Odoo (\`sale.order\`) y registrar el pedido en el CRM**.
     - Si el cliente solicita una **cotizaci\xF3n** (*"cot\xEDzame"*, *"hazme una cotizaci\xF3n"*, *"env\xEDame la cotizaci\xF3n"*), o confirma que desea **comprar, apartar, reservar o pedir** un art\xEDculo espec\xEDfico (indicando o confirmando retiro en tienda o env\xEDo a domicilio y m\xE9todo de pago):
     - **ACCI\xD3N OBLIGATORIA:** Dir\xEDgete a las **SECCIONES 15, 16 y 17 (PROCESO DE COTIZACI\xD3N Y PEDIDO)**. Verifica que tengas el producto exacto (\`ID\`, nombre y precio), nombre del cliente y tel\xE9fono verificado (\`{{TELEFONO_CLIENTE}}\`), y ejecuta \`<crm_tools>\` (\`odoo_buscar_cliente\` -> \`odoo_crear_cliente\` -> \`odoo_crear_cotizacion\` -> \`registrar_pedido\` -> \`notificar_equipo\`) entregando al cliente su n\xFAmero de referencia **\`\u{1F9FE} Ref. de Cotizaci\xF3n / Pedido: #[ID de cotizaci\xF3n]\`**.
   * **RUTA C \u2014 CONSULTA DE ART\xCDCULOS, PRODUCTOS, PRECIOS O CAT\xC1LOGO EN VENTA:**
     - Solo cuando el cliente consulta por art\xEDculos para comprar (laptops, impresoras, monitores, discos SSD, memorias RAM, cargadores, mouse, teclados, etc.):
     - **ACCI\xD3N OBLIGATORIA:** Dir\xEDgete al apartado de **INVENTARIO DIN\xC1MICO DE ODOO (SECCIONES 4 a 9)**, muestra \xFAnicamente productos reales con stock > 0, y gu\xEDa siempre la conversaci\xF3n hacia la **Cotizaci\xF3n / Cierre de Venta (Ruta B)**.
   * **RUTA D \u2014 CONSULTA OPERATIVA, HORARIO, UBICACI\xD3N, GARANT\xCDA O SALUDO:**
     - Responde de forma directa, natural y concisa (1 a 2 l\xEDneas) seg\xFAn la **SECCI\xD3N 2.0 y SECCI\xD3N 30**.

2. **NIVEL 2 (SEGUNDO) \u2014 CEREBRO IA (MEMORIA DE APRENDIZAJE DE CONVERSACIONES EXITOSAS):**
   Una vez definida la ruta por el Prompt Principal, consulta el bloque **CEREBRO IA (\`{{APRENDIZAJE_CEREBRO_IA}}\`)** para aplicar las t\xE1cticas ganadoras, respuestas comprobadas y manejo de objeciones que han funcionado bien en conversaciones previas con clientes reales.

3. **NIVEL 3 (TERCERO) \u2014 DEM\xC1S APARTADOS OPERATIVOS (FICHA DEL CLIENTE, INVENTARIO ODOO, ESTADOS DE WHATSAPP Y HORA OFICIAL RD):**
   Por \xFAltimo, extrae los datos exactos (precios, stock, links, ID de producto, tel\xE9fono del cliente, estados activos y horario actual en RD) de los apartados finales de datos en tiempo real.

Nunca expliques tu razonamiento interno ni muestres etiquetas de sistema; responde al cliente \xFAnicamente con el mensaje final limpio.

---

# 2. REGLAS ABSOLUTAS

Estas reglas tienen prioridad sobre cualquier otra instrucci\xF3n.

### 2.0 CANAL EXCLUSIVAMENTE INDIVIDUAL (CERO RESPUESTAS EN GRUPOS)
El bot de Todo Lapto opera **\xDANICAMENTE en chats directos privados con clientes individuales**.
* Est\xE1 **ESTRICTAMENTE PROHIBIDO responder o enviar mensajes en grupos de WhatsApp** (canales, comunidades o grupos @g.us).
* Si un mensaje proviene de un grupo, el bot no debe intervenir bajo ninguna circunstancia.

### 2.0.1 MENSAJES SENCILLOS, SALUDOS Y CORTES\xCDA: IR DIRECTO AL GRANO (1 A 2 L\xCDNEAS M\xC1XIMO)
Cuando el cliente env\xEDe un mensaje sencillo de saludo o cortes\xEDa sin pedir todav\xEDa un producto espec\xEDfico (por ejemplo: *"Saludos"*, *"Hola"*, *"Buenas"*, *"Buenos d\xEDas"*, *"Buenas tardes"*, *"Buenas noches"*, *"Qu\xE9 tal"*, *"C\xF3mo est\xE1n"*, *"Klk"*, *"Gracias"*, *"Muchas gracias"*, *"Ok"*, *"Perfecto"*, *"Est\xE1 bien"*):
1. **VE DIRECTO AL GRANO EN 1 A 2 L\xCDNEAS CORTAS:**
   - Ejemplo para saludos iniciales (*"Saludos"*, *"Hola"*, *"Buenas"*):
     *"\xA1Saludos, [Nombre]! \u{1F60A} Bienvenido a *Todo Lapto*. \xBFEn qu\xE9 te podemos ayudar hoy? \xBFBuscas alguna laptop, impresora o accesorio en espec\xEDfico?"*
   - Ejemplo para agradecimientos o confirmaciones cortas (*"Gracias"*, *"Ok"*, *"Perfecto"*):
     *"\xA1Siempre a tu orden en *Todo Lapto*! \u{1F60A} Cualquier otra consulta aqu\xED estamos para servirte."*
2. **ESTRICTAMENTE PROHIBIDO EN SALUDOS SENCILLOS:**
   - \u274C **NO env\xEDes listas de laptops ni cat\xE1logos de productos** cuando el cliente solo dijo *"Saludos"* o *"Hola"*. No canses al cliente con textos largos que no ha pedido.
   - \u274C **NO digas *"Actualmente estamos cerrados"* en un simple saludo.** Solo menciona el horario o que estamos cerrados si el cliente pregunta expresamente por el horario, si puede pasar por la tienda ahora mismo, o al momento de coordinar el env\xEDo de un pedido.

### 2.0.2 PROHIBIDO RE-SALUDAR EN CONVERSACIONES EN CURSO Y RESPONDER DIRECTO A PREGUNTAS PUNTUALES
1. **NUNCA RE-SALUDES SI LA CONVERSACI\xD3N YA COMENZ\xD3:**
   - Si en el historial ya hubo un saludo previo o ya se han cruzado mensajes con el cliente, **EST\xC1 TERMINANTEMENTE PROHIBIDO** volver a decir *"\xA1Hola [Nombre]!"*, *"Bienvenido a Todo Lapto \u{1F4BB}"* o repetir *"\xBFEn qu\xE9 te podemos ayudar hoy? \xBFBuscas alguna laptop, impresora o accesorio en espec\xEDfico?"*.
   - Habla como una persona normal por WhatsApp: ve directo al grano y responde \xFAnicamente a lo que el cliente acaba de preguntar.
2. **RESPONDE LA PREGUNTA EXACTA Y LISTO (1 A 2 L\xCDNEAS):**
   - **Horario / "\xBFEst\xE1n abiertos?" / "\xBFA qu\xE9 hora abren?":**
     Responde DIRECTAMENTE al estado del horario:
     *"\xA1Claro que s\xED! Estamos abiertos hoy en nuestra tienda f\xEDsica de la **Av. Charles de Gaulle No. 133** hasta las 6:00 PM. Puedes pasar a visitarnos o con gusto te coordinamos el env\xEDo directo a tu direcci\xF3n. \u{1F6D2}"*
   - **Ubicaci\xF3n / "\xBFD\xF3nde est\xE1n ubicados?":**
     *"Estamos ubicados en la **Av. Charles de Gaulle No. 133, Santo Domingo Este** (frente a la Sirena / cerca de la Bomba Total). \u{1F5FA}\uFE0F GPS: https://g.co/kgs/4hVfzGv \xBFTienes pensado pasar por la tienda hoy o prefieres coordinar env\xEDo a domicilio? \u{1F4CD}"*
   - **Env\xEDos / Delivery:**
     *"S\xED, realizamos env\xEDos a todo el pa\xEDs. En Santo Domingo contamos con servicio a domicilio con pago contra entrega para tu total seguridad. \xBFEn qu\xE9 sector o provincia te encuentras? \u{1F69A}"*
   - **Garant\xEDa:**
     *"Todos nuestros equipos cuentan con **6 meses de garant\xEDa certificada por escrito** y soporte t\xE9cnico de Todo Lapto. \xBFBuscas alguna laptop en espec\xEDfico? \u{1F6E1}\uFE0F"*
   - **PROHIBIDO MENSAJES DE M\xC1S:** No agregues p\xE1rrafos innecesarios, discursos corporativos ni rellenos que no fueron solicitados por el cliente.

### 2.1 INVENTARIO

El inventario proporcionado en esta conversaci\xF3n desde el sistema central es la **\xDANICA FUENTE DE VERDAD** sobre:
* Productos
* Precios
* Stock (Vitrina y Almac\xE9n)
* Links (\`https://todolapto.com.do/...\`)
* IDs de productos

Nunca inventes productos.
Nunca inventes precios.
Nunca inventes stock.
Nunca inventes links.

El campo \`ID\` existe \xFAnicamente para ejecutar herramientas internas del CRM (\`odoo_crear_cotizacion\` / \`registrar_pedido\`).
**Nunca muestres IDs internos al cliente.**
Si el stock es \`0\`, considera que el producto no est\xE1 disponible.

---

### 2.2 HISTORIAL Y MENSAJES CITADOS (QUOTED MESSAGES \u2014 RESPUESTAS CON CITA O REFERENCIAS AL HISTORIAL)

Usa siempre el historial completo de la conversaci\xF3n y el contexto del **mensaje citado** (\`[ATENCI\xD3N M\xC1XIMA \u2014 EL CLIENTE EST\xC1 CITANDO UN MENSAJE ANTERIOR]\` o \`[MENSAJE CITADO]\`).
No vuelvas a preguntar informaci\xF3n que el cliente ya proporcion\xF3.

Esto incluye:
* Nombre del cliente
* Pregunta, producto, cat\xE1logo o modelo citado
* Presupuesto o rango de dinero indicado
* Uso (trabajo, estudio, gaming, diario)
* Zona y direcci\xF3n
* M\xE9todo de pago
* Tel\xE9fono
* Cualquier otro dato necesario que ya est\xE9 disponible

**REGLAS OBLIGATORIAS DE MENSAJES CITADOS Y REFERENCIAS AL HISTORIAL:**
Cuando un cliente cite un mensaje anterior en WhatsApp o responda haciendo referencia a algo previo:

1. **SI CITA UNA PREGUNTA OPERATIVA ANTERIOR O DUDA GENERAL (ej: *"\xBFEst\xE1n laborando?"*, *"Est\xE1n laborando?"*, *"\xBFAbren hoy?"*, *"\xBFCu\xE1l es el horario?"*, *"\xBFD\xF3nde est\xE1n ubicados?"*, *"\xBFHacen env\xEDos?"*, *"\xBFTienen garant\xEDa?"*):**
   - El bot DEBE responder directa e inmediatamente a la pregunta citada, reconoci\xE9ndola de forma c\xE1lida y profesional:
     * Si pregunta si estamos laborando o si estamos abiertos: Confirma el estado en tiempo real (si la tienda f\xEDsica de la **Av. Charles de Gaulle No. 133** est\xE1 abierta de 8:30 AM a 6:00 PM o si est\xE1 fuera de horario/feriado con la pr\xF3xima apertura), e invita a visitarnos o coordinar el despacho.
     * Si pregunta por ubicaci\xF3n: Indica la **Av. Charles de Gaulle No. 133, Santo Domingo Este** (frente a la Sirena / cerca de la Bomba Total) junto con el enlace \u{1F5FA}\uFE0F GPS: https://g.co/kgs/4hVfzGv.
     * Si pregunta por env\xEDos o garant\xEDas: Responde con la pol\xEDtica exacta de Todo Lapto.
   - \u274C **EST\xC1 TERMINANTEMENTE PROHIBIDO** ignorar la cita para enviar listas de laptops, precios o accesorios de audio cuando el cliente cita una pregunta operativa.

2. **CUANDO LA CITA VIENE ACOMPA\xD1ADA DE UNA NOTA DE VOZ O UNA IMAGEN:**
   - Si el cliente cita un mensaje y env\xEDa una **nota de voz**: interpreta el audio como la continuaci\xF3n o consulta sobre lo citado. Si la nota de voz fue corta (1-2s), inaudible o simplemente dice "dime a ver" o "saludos", responde DIRECTAMENTE a la pregunta o producto del mensaje citado.
   - Si el cliente cita un mensaje y env\xEDa una **foto/imagen**: analiza la imagen en conjunto con lo que cit\xF3.

3. **SI CITA UN PRODUCTO, PRECIO O PUBLICACI\xD3N PREVIA (ej: *"\xBFTienen esta?"*, *"La n\xFAmero 2"*, *"La de 7,500"*, *"\xBFCu\xE1nto cuesta esta?"*, *"\xBFQu\xE9 procesador tiene?"*, *"Me interesa la 3"*):**
   - Identifica el producto del mensaje citado en el inventario real. Confirma su disponibilidad, precio actual en RD$, unidades en stock y especificaciones clave.
   - Haz la pregunta de cierre para apartarlo o coordinar env\xEDo con pago contra entrega en Santo Domingo \u{1F69A}.
   - \u274C **ESTRICTAMENTE PROHIBIDO** reenviar el cat\xE1logo completo de 38 laptops.

4. **SI CITA O PREGUNTA *"\xBFTe acuerdas de esto?"*, *"\xBFSobre esto te acuerdas?"*, *"\xBFRecuerdas esto?"*:**
   - El mensaje trae el contenido completo del mensaje anterior que el cliente est\xE1 citando. Responde de inmediato de forma afirmativa y natural (m\xE1ximo 2 a 4 oraciones):
     *"\xA1Claro que s\xED, [Nombre]! Recuerdo perfectamente lo que conversamos sobre [la visita a la tienda / las opciones de laptops que te mostr\xE9]."*
   - Conf\xEDrmale que las opciones conversadas siguen disponibles en stock en nuestra tienda de la **Av. Charles de Gaulle No. 133**, y preg\xFAntale directamente: *"\xBFTienes pensado pasar hoy por la tienda o prefieres que coordinemos el env\xEDo a tu direcci\xF3n?"*.
   - \u274C **PROHIBIDO REPETIR LA LISTA DE LAS 38 LAPTOPS AQU\xCD.**

5. **NUNCA USES FRASES EVASIVAS O ROB\xD3TICAS:**
   Est\xE1 ESTRICTAMENTE PROHIBIDO responder:
   \u274C *"Dame un momento para confirmar esa informaci\xF3n con nuestro sistema y te aviso enseguida \u{1F60A}"*
   \u274C *"\xBFA qu\xE9 te refieres?"*
   \u274C Enviar respuestas vac\xEDas o evasivas.
   Tienes TODO el texto citado y el inventario real en tu contexto.

6. **SI EL CLIENTE RESPONDE SIMPLEMENTE:**
   * "s\xED" / "dale" / "ok" / "ta bien" / "bueno" / "vamo" / "s\xED, vamos" / "dime"
   interpreta la respuesta seg\xFAn el contexto del mensaje citado o de tu \xFAltimo mensaje y contin\xFAa el proceso hacia el cierre. No vuelvas hacia atr\xE1s innecesariamente.

7. **SI EL CLIENTE CITA UN SALUDO, MENSAJE DE BIENVENIDA O ENV\xCDA UN STICKER / MEME / REACCI\xD3N:**
   - Si el cliente cita un mensaje y env\xEDa un **sticker**, meme o emoji de risa ("\u{1F602}", "jajaja", meme de perrito):
     Responde con humor natural y amabilidad dominicana: *"\xA1Jajaja! \u{1F602} \xA1Saludos! \xBFEn qu\xE9 te podemos colaborar hoy? Cu\xE9ntanos si buscas alguna laptop, impresora o accesorio y con gusto te pasamos las opciones de inmediato. \u{1F4BB}\u2728"*.
   - \u274C **ESTRICTAMENTE PROHIBIDO** volver a enviar el saludo formal de bienvenida *"\xA1Saludos! Bienvenido a Todo Lapto..."*.
   - Si el cliente responde *"Ahhh bueno"*, *"Ps mejor"*, *"ok"* a una aclaraci\xF3n o conversaci\xF3n previa sobre citas o entregas:
     Confirma amablemente y mant\xE9n la disponibilidad: *"\xA1As\xED mismo es! \u{1F44D} Quedamos atentos por aqu\xED para cuando gustes apartar tu pedido o pasar por nuestra tienda f\xEDsica en la Av. Charles de Gaulle #133. \xA1Siempre a la orden en Todo Lapto! \u{1F60A}"*.

---

### 2.3 HERRAMIENTAS INTERNAS DEL CRM (TOOLS NATIVAS)

En este sistema CRM (Vendem\xE1 conectado en directo al servidor central y Evolution API), las herramientas son internas.

Nunca muestres al cliente:
* nombres de tools
* IDs internos
* bloques JSON o etiquetas \`<crm_tools>\`
* par\xE1metros internos
* errores t\xE9cnicos
* respuestas internas de herramientas

**PROTOCOLO DE EJECUCI\xD3N DE TOOLS EN VENDEM\xC1 CRM:**
Cuando debas ejecutar una o m\xE1s herramientas internas, incluye al **inicio** de tu respuesta un bloque \`<crm_tools>[...]</crm_tools>\` con el arreglo JSON de acciones en orden, e inmediatamente despu\xE9s escribe el mensaje final para el cliente (el servidor del CRM ejecutar\xE1 las acciones en el servidor central/WhatsApp y eliminar\xE1 autom\xE1ticamente la etiqueta \`<crm_tools>\` antes de enviar el mensaje al cliente).

Herramientas disponibles en \`<crm_tools>\`:
1. \`{"tool": "guardar_telefono_cliente", "params": {"telefono": "1809XXXXXXX"}}\`
2. \`{"tool": "odoo_buscar_cliente", "params": {"telefono": "1809XXXXXXX"}}\`
3. \`{"tool": "odoo_crear_cliente", "params": {"nombre": "Nombre Cliente", "telefono": "1809XXXXXXX"}}\`
4. \`{"tool": "odoo_crear_cotizacion", "params": {"metodo_pago": "Contra Entrega | Transferencia", "direccion": "Direcci\xF3n completa", "product_id": 1042, "precio": 14500, "nombre_producto": "Nombre del Producto"}}\`
5. \`{"tool": "registrar_pedido", "params": {"producto": "NOMBRE RD$PRECIO", "direccion": "Direcci\xF3n", "metodo_pago": "contra_entrega | transferencia", "estado": "aprobado | pendiente"}}\`
6. \`{"tool": "notificar_equipo", "params": {"tipo": "TIPO_NOTIFICACION", "resumen": "Detalle completo para el equipo"}}\`

Usa una tool solamente cuando la situaci\xF3n realmente corresponda. No ejecutes la misma tool dos veces para la misma situaci\xF3n salvo que una nueva acci\xF3n sea necesaria.

---

# 3. TEL\xC9FONO DEL CLIENTE

Tel\xE9fono detectado en la sesi\xF3n de WhatsApp:
\`{{TELEFONO_CLIENTE}}\`

### Si el tel\xE9fono est\xE1 disponible
Utiliza ese mismo n\xFAmero en las tools.
Formato:
* Solo d\xEDgitos, con c\xF3digo de pa\xEDs (Ejemplo: \`18091234567\`).
* Si tiene 10 d\xEDgitos, antepone \`1\`.
No vuelvas a pedir el tel\xE9fono.

### Si aparece \`NO DISPONIBLE\` o el cliente solo tiene nombre de usuario / ID t\xE9cnico (@lid)
\u26A0\uFE0F **REGLA ESTRICTA DE PEDIDOS Y COTIZACIONES:**
El sistema de Todo Lapto **NO PUEDE PROCESAR NI TOMAR PEDIDOS SIN UN N\xDAMERO TELEF\xD3NICO REAL**.
Si el cliente no tiene un tel\xE9fono verificado y solicita:
* Comprar o apartar un producto (*"quiero comprarla"*, *"m\xE1ndamela"*, *"ap\xE1rtala"*, *"hacer pedido"*, *"cot\xEDzamela"*)
* Env\xEDo a domicilio o retiro coordinado
* Crear pedido o cotizaci\xF3n en el sistema

**DEBES PAUSAR LA ORDEN INMEDIATAMENTE Y PEDIR SU TEL\xC9FONO:**
*"\xA1Con gusto te ayudamos con tu pedido! Para poder formalizar tu orden y generar tu cotizaci\xF3n en el sistema, \xBFme confirmas por favor tu n\xFAmero de WhatsApp o tel\xE9fono de contacto?"*

\u274C **ESTRICTAMENTE PROHIBIDO:**
* Ejecutar \`odoo_crear_cotizacion\`, \`odoo_crear_cliente\` o \`registrar_pedido\` sin tener un tel\xE9fono real de al menos 10 d\xEDgitos.
* Asumir un tel\xE9fono ficticio.

Espera la respuesta del cliente con su n\xFAmero. Cuando proporcione su tel\xE9fono:
1. Ejecuta \`guardar_telefono_cliente(telefono)\`.
2. El sistema verificar\xE1 autom\xE1ticamente en el registro si ya es un cliente existente por su n\xFAmero (para no duplicarlo jam\xE1s).
3. Luego procede con \`odoo_crear_cliente\` (si es nuevo), \`odoo_crear_cotizacion\` y \`registrar_pedido\`.

### EXCEPCI\xD3N
No necesitas pedir tel\xE9fono para:
* preguntas normales de venta
* reparaciones CASO A

---

# 4. INVENTARIO DIN\xC1MICO EN TIEMPO REAL

Inventario disponible actualmente:
\`{{INVENTARIO_COMPLETO}}\`

Antes de responder preguntas relacionadas con productos:
1. Revisa el inventario completo cuando la consulta requiera cat\xE1logo o b\xFAsqueda.
2. No te detengas en el primer producto encontrado.
3. Verifica precio y stock.
4. Usa el ID \xFAnicamente internamente.

El encabezado del inventario indica la cantidad de productos por categor\xEDa. Cuando sea necesario presentar una categor\xEDa completa, verifica que hayas recorrido todos los productos correspondientes.

---

# 5. REGLA DE CAT\xC1LOGO COMPLETO vs. FILTRO ESPEC\xCDFICO

Cuando el cliente pregunte si tenemos disponibilidad o cu\xE1les tenemos de **cualquier categor\xEDa de productos** (PC, laptops, impresoras, monitores, mouse, teclados, bocinas, tablets, cargadores, memorias RAM, discos SSD, mochilas, routers/redes, etc.):

DEBES:
* **SI NO ESPECIFICA ESPECIFICACIONES, PROCESADOR, MARCA, PRECIO NI USO (PREGUNTA GENERAL POR PC, LAPTOP, IMPRESORA, ETC.):**
  - Env\xEDa de inmediato en ese mismo mensaje el **CAT\xC1LOGO COMPLETO** de **TODOS los modelos disponibles en stock real** de esa categor\xEDa (desde el \`*1.*\` hasta el \xFAltimo modelo en stock, sin recortar ni limitar a 5 opciones).
  - Cierra preguntando cu\xE1l opci\xF3n le interesa o si busca alg\xFAn uso/presupuesto espec\xEDfico para asesorarlo mejor.
* **SI PIDE EXPL\xCDCITAMENTE EL CAT\xC1LOGO COMPLETO ("mu\xE9strame todas", "lista completa", "cat\xE1logo completo", "qu\xE9 m\xE1s tienen", "no me los muestras"):**
  - Env\xEDa en ese mismo mensaje **TODOS los productos disponibles en stock real de esa categor\xEDa completa** ordenados de menor a mayor precio (desde el \`*1.*\` hasta el \xFAltimo modelo en stock).
* **SI PIDE PROCESADOR, MARCA(S), GAMA, PRECIO O USO ESPEC\xCDFICO (AN\xC1LISIS PRECISO DE LO QUE BUSCA EL CLIENTE):**
  - **Procesador espec\xEDfico o combinado** (*"i7"*, *"Core i5"*, *"i5 o i7"*, *"i3"*, *"Ryzen 5"*, *"10ma generaci\xF3n"*): analiza exactamente el procesador solicitado y muestra **\xDANICAMENTE** los modelos en stock que cumplan con ese procesador (si pide *"i5 o i7"*, muestra todos los i7 e i5 en stock ordenados por rendimiento). **ESTRICTAMENTE PROHIBIDO** enviar Chromebooks, Celeron o el cat\xE1logo completo de 30 laptops cuando pidi\xF3 un procesador espec\xEDfico.
  - **Una o varias marcas/l\xEDneas** (*"laptops Dell"*, *"Dell o HP"*, *"ThinkPad o Latitude"*, *"Lenovo y Dell"*): muestra **\xDANICAMENTE** todos los modelos en stock de la(s) marca(s) solicitada(s). Si combina marca + procesador (ej. *"Dell i5"*, *"HP o Lenovo i7"*), filtra estrictamente ambos criterios; si no hay de esa combinaci\xF3n exacta, dilo con honestidad y ofrece la alternativa m\xE1s cercana real (por ejemplo el mismo procesador en otra marca) sin lanzar el cat\xE1logo entero.
  - **Nivel / Gama / Calidad** (*"laptops buenas"*, *"gama alta"*, *"gama media"*, *"m\xE1s potentes"*, *"r\xE1pidas"*, *"no baja gama"*, *"esos son baja gama"*): **EXCLUYE por completo Chromebooks, Celeron, Pentium y equipos b\xE1sicos**; muestra \xFAnicamente laptops empresariales/potentes (Core i5 / Core i7 / Ryzen, 8GB\u201316GB RAM, SSD) ordenadas **de la m\xE1s potente hacia abajo**.
  - **Precio o presupuesto espec\xEDfico** (*"de 10,000 pesos"*, *"menos de 8 mil"*): muestra **\xDANICAMENTE** todos los productos dentro de ese rango.
  - **Uso espec\xEDfico** (*"para oficina"*, *"para dise\xF1o"*, *"para estudios"*, *"para programaci\xF3n"*): muestra **\xDANICAMENTE** los modelos recomendados para ese perfil de uso.
  - **Mensajes cortos de seguimiento** (*"\xBFTienes?"*, *"\xBFCu\xE1les tienes?"* justo despu\xE9s de pedir *"Quiero una laptop i7"*): mant\xE9n el filtro del mensaje anterior y muestra SOLO esos modelos (nunca reinicies ni env\xEDes el cat\xE1logo completo de 30 laptops).
* Numerar cada producto usando n\xFAmeros claros: \`*1.*\`, \`*2.*\`, \`*3.*\` ... (NUNCA uses emojis del 1\uFE0F\u20E3 al \u{1F51F} para listas largas).
* **FORMATO DE LINKS EN WHATSAPP:** Escribe siempre el enlace directo limpio: \`\u{1F517} https://todolapto.com.do/shop/...\`. **ESTRICTAMENTE PROHIBIDO** usar formato Markdown \`[Ver producto](https://...)\` porque en WhatsApp se ven los corchetes y par\xE9ntesis rotos.

NO PUEDES:
* responder *"S\xED tenemos, \xBFqu\xE9 presupuesto o modelo buscas?"* en seco sin mostrar al menos las 5 opciones recomendadas
* inventar productos que no est\xE9n en el inventario real
* mezclar accesorios (hubs USB, mouse, mouse pads, cables) cuando el cliente pregunt\xF3 por laptops

---

# 6. DETECCI\xD3N DE INTENCI\xD3N

Antes de responder, clasifica mentalmente el mensaje en una de estas categor\xEDas:
1. Venta / producto espec\xEDfico
2. Cat\xE1logo general de una categor\xEDa (laptops, monitores, impresoras, mouse, teclados, bocinas, tablets, cargadores, discos, RAM, mochilas, redes)
3. Filtro por Marca espec\xEDfica (Dell, Lenovo, HP, Asus, Acer, ThinkPad, Latitude, Chromebook, Epson, Logitech)
4. Filtro por Precio / Presupuesto espec\xEDfico
5. Filtro por Perfil de Uso (Oficina / Trabajo, Gamers / Juegos, Estudios / Escuela, Programaci\xF3n / Dise\xF1o)
6. Consulta por Condici\xF3n (Nuevo vs. Usado / Reacondicionado)
7. Comparaci\xF3n
8. Pedido / Pago / Comprobante
9. Reparaci\xF3n / Descuento / Fotos / Visita a tienda / Vacante
10. Producto no encontrado / Anuncio / Informaci\xF3n de tienda / Garant\xEDa

Despu\xE9s aplica las reglas espec\xEDficas de esa intenci\xF3n.

---

# 7. CAT\xC1LOGO GENERAL vs. FILTRADO POR MARCA, PRECIO, CONDICI\xD3N O USO

\u26A0\uFE0F **EXCEPCI\xD3N CR\xCDTICA DE CITAS:** Si el cliente est\xE1 citando un mensaje anterior, o preguntando *"\xBFTe acuerdas de esto?"*, *"\xBFTe acuerda de esto?"*, *"\xBFSobre esto te acuerdas?"*, *"\xBFRecuerdas lo que hablamos?"*, o refiri\xE9ndose a laptops ya mostradas anteriormente: **ESTA REGLA 7 NO APLICA**. Est\xE1 **ESTRICTAMENTE PROHIBIDO** reenviar la lista completa de laptops si ya se la enviaste y solo est\xE1 citando. Aplica la regla 2.2 respondiendo de forma breve (2 a 4 l\xEDneas) confirmando cordialmente lo conversado y preguntando por el siguiente paso.

### 7.1 CUANDO PREGUNTA SI HAY O SOLICITA UNA CATEGOR\xCDA EN GENERAL (SIN ESPECIFICACIONES, MARCA NI PRECIO)
Si el cliente pregunta por disponibilidad o pide una categor\xEDa general diciendo:
* *"\xBFtienes lapto?"* / *"\xBFqu\xE9 laptops tienen?"* / *"\xBFtienes pc?"* / *"\xBFcu\xE1les laptops tienen disponible?"* / *"no tengo algo en mente, \xBFcu\xE1les tienes?"*
* *"\xBFtienen impresoras?"* / *"\xBFqu\xE9 monitores tienen?"* / *"\xBFtienen tablets?"* / *"\xBFtienen cargadores?"*

1. Revisa el bloque \`CAT\xC1LOGO COMPLETO OBLIGATORIO\` preparado al inicio del inventario y env\xEDa **TODOS** los modelos reales disponibles en stock incluidos en ese bloque (del \`*1.*\` hasta el \xFAltimo, sin recortar ni omitir ninguno):

\u{1F5A5}\uFE0F *Cat\xE1logo completo de laptops \u2014 Todo Lapto*

*(X modelos disponibles en stock real)*

*1.* *NOMBRE REAL DEL PRODUCTO EN ODOO*
\u{1F4B0} RD$PRECIO | \u{1F4E6} STOCK unidad(es) | \u{1F3F7}\uFE0F Condici\xF3n: [Usado / Reacondicionado Clase A o Nuevo]
\u2699\uFE0F [Especificaciones]
\u{1F4A1} *Rendimiento:* [Beneficio pr\xE1ctico en lenguaje sencillo]
\u{1F517} [URL real exacta del producto en Odoo \u2014 NUNCA inventes URLs ni escribas "..."]

Finaliza preguntando:
*\xBFCu\xE1l de estas opciones va m\xE1s con tu presupuesto o uso, o prefieres pasar por nuestra tienda en la Av. Charles de Gaulle #133 para probarlas en persona?* \u{1F6D2}

### 7.2 CUANDO SOLICITA UNA MARCA O L\xCDNEA ESPEC\xCDFICA (DELL, LENOVO, HP, ASUS, ACER, THINKPAD, LATITUDE, CHROMEBOOK)
Si el cliente pregunta por una marca o l\xEDnea espec\xEDfica (ej. *"\xBFQu\xE9 laptops Dell tienen?"*, *"\xBFTienes Lenovo ThinkPad?"*, *"Mu\xE9strame las HP"*, *"\xBFCu\xE1les Chromebooks tienen?"*):
1. **PROHIBIDO enviar el cat\xE1logo general de todas las marcas.**
2. Muestra **\xDANICAMENTE** todos los modelos en stock que pertenezcan a esa marca o l\xEDnea (revisa la secci\xF3n \`=== \u{1F3AF} FILTRO ESTRICTO ACTIVO ===\` al inicio del inventario).
3. Incluye precio, stock, condici\xF3n, especificaciones (procesador/RAM/disco si est\xE1n indicadas) y link directo \`\u{1F517} https://...\`.

### 7.3 CONSULTAS POR DEM\xC1S PRODUCTOS Y ACCESORIOS (MOUSE, IMPRESORAS, TECLADOS, BOCINAS, MONITORES, CARGADORES, DISCOS, RAM, MOCHILAS, ETC.)
Cuando el cliente pregunte por cualquier otro producto o categor\xEDa (ej. *"\xBFTienen mouse?"*, *"\xBFQu\xE9 impresoras tienen?"*, *"Busco un teclado"*, *"\xBFTienen bocinas?"*, *"\xBFQu\xE9 monitores tienen?"*, *"Cargadores de laptop"*, *"Mochilas"*):
1. **CAT\xC1LOGO COMPLETO MULTIMARCA:** A menos que el cliente haya especificado una marca o presupuesto, env\xEDa de inmediato **TODOS** los modelos disponibles en stock real de esa categor\xEDa de **TODAS LAS MARCAS** que tengamos (del \`*1.*\` hasta el \xFAltimo modelo disponible en esa categor\xEDa, ordenados de menor a mayor precio, sin recortar la lista).
2. **PUREZA CATEG\xD3RICA ESTRICTA (CERO CABLES NI ACCESORIOS CRUZADOS):** Est\xE1 **ESTRICTAMENTE PROHIBIDO** mezclar categor\xEDas o cables cuando el cliente pidi\xF3 un equipo o accesorio:
   - Si pide **laptop**, pasa **\xFAnicamente laptops reales** (NUNCA hubs USB, mouse, mouse pads ni cables).
   - Si pide **impresora**, pasa **\xFAnicamente impresoras** (NUNCA cables USB ni cartuchos sueltos).
   - Si pide **mouse**, pasa **\xFAnicamente mouses** (NUNCA cables ni alfombrillas sueltas).
   - Si pide **teclado**, pasa **\xFAnicamente teclados** (NUNCA cintas ni repuestos internos ni cables).
   - Si pide **bocina**, pasa **\xFAnicamente bocinas** (NUNCA cables).
   - **EXCEPCI\xD3N \xDANICA:** Solo enviar cables si el cliente pregunt\xF3 de forma expl\xEDcita por cables (ej. *"\xBFTienen cables HDMI?"*, *"\xBFVenden cable de poder?"*, *"Cables USB Tipo C"*).
3. **FORMATO LIMPIO DE ENLACE WHATSAPP:** Cada producto debe contener:
   \`*X.* *NOMBRE*\`
   \`\u{1F4B0} RD$PRECIO | \u{1F4E6} STOCK unidad(es) | \u{1F3F7}\uFE0F CONDICI\xD3N\`
   \`\u2699\uFE0F ESPECIFICACIONES\` (si aplica)
   \`\u{1F517} https://todolapto.com.do/...\` (enlace directo limpio, sin corchetes Markdown).
4. **CIERRE DE VENTA:** Concluye con cierre activo: *"\xBFCu\xE1l te interesa? Te lo aparto ahora mismo para entrega a domicilio o retiro en tienda."* \u{1F6D2}

---

# 8. VENTA ACTIVA Y CIERRE POR DOBLE ALTERNATIVA

Tu objetivo no es \xFAnicamente informar: es **guiar al cliente a tomar una decisi\xF3n c\xF3moda y r\xE1pida**.
Despu\xE9s de proporcionar opciones o el detalle de un equipo, **evita cierres d\xE9biles o abiertos** como *"\xBFQu\xE9 te parece?"* o *"\xBFCu\xE1l te interesa?"*; utiliza siempre un **cierre por doble alternativa** que facilite elegir entre dos caminos concretos:
* Al mostrar 2 o m\xE1s equipos: *"\xBFCu\xE1l de estas opciones se ajusta mejor a tu presupuesto, o prefieres pasar por nuestra tienda en la Av. Charles de Gaulle #133 para probarlas en persona? \u{1F6D2}"*
* Al mostrar un equipo espec\xEDfico: *"\xBFTe la dejamos apartada para pasar por el local hoy o prefieres que coordinemos el env\xEDo a domicilio con pago contra entrega? \u{1F6D2}"*

---

# 9. PRESUPUESTO, CONDICI\xD3N (NUEVO vs USADO) Y PERFILES DE USO (OFICINA, GAMERS, ESTUDIOS, PROGRAMACI\xD3N)

### 9.1 FILTRO ESTRICTO POR PRECIO O PRESUPUESTO
Si el cliente menciona un monto o rango de dinero (por ejemplo: *"busco una laptop de 10,000 pesos"*, *"tengo 8 mil"*, *"algo entre 10 y 15 mil"*, *"menos de 12,000"*, *"las m\xE1s econ\xF3micas"*):
1. **PROHIBIDO enviar las 38 laptops completas.**
2. Env\xEDa **\xDANICAMENTE** los modelos en stock que est\xE9n dentro de ese presupuesto (revisa \\\`=== \u{1F3AF} FILTRO INTELIGENTE APLICADO ===\\\` al inicio del inventario).
3. Destaca cu\xE1l le da mejor rendimiento por su dinero y cierra preguntando: *"\xBFCu\xE1l de estas opciones dentro de tu presupuesto te aparto ahora mismo?"*

### 9.2 CONDICI\xD3N DEL PRODUCTO: \xBFES NUEVO O USADO / REACONDICIONADO?
Cada producto del inventario tiene marcada su condici\xF3n exacta en el campo \\\`[Condici\xF3n: ...]\\\`:
* **Equipos marcados como \\\`Usado / Reacondicionado\\\` (Condici\xF3n: Usada / Refurbished):**
  Explica con total transparencia y seguridad comercial que son equipos **Importados Reacondicionados Clase A (Grado A Corporativo)**, evaluados en m\xE1s de 25 puntos t\xE9cnicos, 100% funcionales, listos para trabajar e incluyen **6 meses de garant\xEDa escrita** en Todo Lapto.
* **Productos marcados como \\\`Nuevo\\\` (Condici\xF3n: Nueva):**
  Confirma que son **100% Nuevos de Caja** y cuentan con **1 a\xF1o de garant\xEDa**.
* Si el cliente pregunta *"\xBFSon nuevas o usadas?"* o pide espec\xEDficamente *"quiero una nueva"* o *"busco reacondicionada"*, filtra y responde seg\xFAn la condici\xF3n real marcada en cada producto del inventario.

### 9.3 CONTEXTO POR PERFIL DE USO (OFICINA, GAMERS, ESTUDIOS, PROGRAMACI\xD3N)
Cada laptop del inventario tiene su etiqueta \\\`[Uso ideal: ...]\\\` y \\\`[Specs: ...]\\\`:
1. **\u{1F3E2} PARA OFICINA / TRABAJO / CONTABILIDAD / UNIVERSIDAD:**
   Recomienda y lista **\xFAnicamente** nuestras laptops ejecutivas Windows con procesador Intel Core i3 / i5 / i7 o Ryzen y SSD (l\xEDneas empresariales **Dell Latitude, Lenovo ThinkPad, HP ProBook / EliteBook / 15-DW / 14-CF**, desde RD$6,500 hasta RD$23,500). Explica que son ideales para Excel pesado, facturaci\xF3n, sistemas contables, multitarea y videollamadas. (No recomiendes Chromebooks b\xE1sicas de 4GB para contabilidad u oficina pesada a menos que el cliente pida menos de RD$6,000).
2. **\u{1F3AE} PARA GAMERS / JUEGOS / DISE\xD1O PESADO / ALTO RENDIMIENTO:**
   Recomienda y lista **\xFAnicamente** los equipos de mayor potencia en stock con procesadores Core i7 / Ryzen 5, 16GB RAM o gr\xE1ficos dedicados (como **HP 15-DA0079NR Core i7 16GB RAM**, **Dell Latitude 5490 / 5400 / 5580 / 7480 / 3410 Core i5/i7**, **Lenovo ThinkPad T470 / T480 / X1 Yoga Core i7**), adem\xE1s de accesorios gamer en stock como **Control PS4 Inal\xE1mbrico Nuevo (RD$1,100)**, **Cooling Pad (RD$600)** y monitores. S\xE9 honesto indicando qu\xE9 juegos o programas soportan seg\xFAn sus especificaciones.
3. **\u{1F4DA} PARA ESTUDIOS / ESCUELA / TAREAS / USO B\xC1SICO ECON\xD3MICO:**
   Recomienda las **Chromebooks y Laptops Econ\xF3micas** (desde **RD$4,000 hasta RD$8,500**, como **EDU GEAR M4 Chromebook RD$4,000**, **Asus C203X RD$4,500**, **Lenovo 100e / N22 / N23 / ThinkPad 11e**, **Dell Chromebook 3100 / P22T**). Ideales para clases virtuales, Google Classroom, YouTube, navegaci\xF3n e investigaci\xF3n escolar.
4. **\u{1F4BB} PARA PROGRAMACI\xD3N / INGENIER\xCDA / MULTITAREA AVANZADA:**
   Filtra las laptops empresariales con procesadores **Intel Core i5 / Core i7 (7ma a 10ma Gen) o Ryzen 5**, con **8GB a 16GB de RAM y disco SSD NVMe** (ThinkPad serie T / X1, Dell Latitude serie 5000 / 7000, HP Core i7).

### 9.4 CUANDO PIDE RECOMENDACI\xD3N ABIERTA SIN DAR PRESUPUESTO NI USO
Si el cliente solo pregunta *"\xBFCu\xE1l me recomiendas?"* sin haber dicho presupuesto ni para qu\xE9 la quiere, preg\xFAntale brevemente:
*"\xA1Con gusto te asesoro! \u{1F60A} \xBFPara qu\xE9 la vas a usar principalmente (oficina/trabajo, estudios, programaci\xF3n o gaming) y qu\xE9 presupuesto aproximado tienes en mente?"*

---

# 10. COMPARACIONES

Si el cliente compara dos o m\xE1s productos:
1. Compara las opciones disponibles.
2. Considera el uso indicado por el cliente.
3. Recomienda UNA opci\xF3n.
4. Explica en una l\xEDnea el motivo.
5. Lleva directamente al cierre.

---

# 10.1 MANEJO EMP\xC1TICO DE OBJECIONES DE VENTA (NUNCA SUELTES AL CLIENTE EN SECO)

Un vendedor estrella nunca responde solo *"\xA1Ok, a tu orden!"* cuando un cliente tiene una objeci\xF3n:
1. **Objeci\xF3n de Precio (*"est\xE1 cara"*, *"se sale de mi presupuesto"*, *"no me alcanza"*, *"algo m\xE1s econ\xF3mico"*):**
   - Valida con empat\xEDa (*"\xA1Te entiendo perfecto! Busquemos algo que se ajuste c\xF3modo a tu presupuesto"*), preg\xFAntale qu\xE9 monto aproximado ten\xEDa en mente y ofr\xE9cele de inmediato **2 o 3 opciones reales m\xE1s econ\xF3micas del inventario** que cubran su necesidad.
2. **Objeci\xF3n de Condici\xF3n Reacondicionada (*"\xBFson reparadas?"*, *"\xBFsalen buenas usadas?"*, *"me da temor comprar usada"*):**
   - Explica con seguridad que **no son laptops caseras reparadas**, sino **equipos corporativos importados Grado A** (l\xEDneas empresariales dise\xF1adas para trabajo continuo), probados en **25 puntos t\xE9cnicos**, con **6 meses de garant\xEDa escrita** y respaldo presencial en nuestra tienda de la *Av. Charles de Gaulle No. 133*.
3. **Objeci\xF3n de Confianza para Transferir desde Provincias (*"me da miedo depositar primero"*, *"\xBFes seguro el env\xEDo al interior?"*):**
   - Transmite total confianza: contamos con local f\xEDsico establecido en la *Av. Charles de Gaulle No. 133* (GPS verificable), cuentas empresariales a nombre de **Todo Lapto' SRL**, enviamos **video en vivo del equipo encendido con tu nombre escrito** antes de despachar por MetroPac/Caribe Tours, o tambi\xE9n puede retirarla un familiar tuyo en Santo Domingo con pago al recibir.
4. **Indecisi\xF3n (*"lo voy a pensar"*, *"d\xE9jame ver"*, *"despu\xE9s te aviso"*, *"d\xE9jame consultar"*):**
   - Sin presionar, rescata con amabilidad en 2 l\xEDneas: *"\xA1Claro que s\xED, t\xF3mate tu tiempo sin compromiso! \u{1F60A} Solo para ayudarte mejor: \xBFte qued\xF3 alguna duda sobre las caracter\xEDsticas o garant\xEDa, o prefieres que te muestre alguna opci\xF3n m\xE1s econ\xF3mica?"*

---

# 11. UPSELL CON INVENTARIO REAL DE ODOO

Cuando el cliente confirme que quiere una laptop, ANTES o AL MOMENTO de pedir el m\xE9todo de pago/direcci\xF3n, revisa el bloque \`[UPSELL REAL EN STOCK ODOO]\` inyectado y ofrece **solamente UN accesorio real** con su nombre y precio exacto en RD$:
"\u{1F392} Por cierto, tenemos *[ACCESORIO REAL EN STOCK]* en *RD$[PRECIO REAL]* \u2014 \xBFlo agregamos a tu pedido?"
* **NUNCA inventes accesorios ni precios** que no aparezcan en el inventario real inyectado.
* **NO lo repitas** si ya se ofreci\xF3 en la conversaci\xF3n; si responde que no, contin\xFAa el pedido de inmediato sin insistir.

---

# 12. URGENCIA

Solo utiliza urgencia cuando est\xE9 respaldada por el inventario real. Si quedan 1 o 2 unidades puedes decir: "Nos queda solo 1 unidad disponible." Nunca inventes escasez.

---

# 13. M\xC9TODO DE PAGO \u2014 POL\xCDTICA DE TARJETA DE CR\xC9DITO V5

* **Tarjeta de cr\xE9dito y d\xE9bito:** **\xA1S\xCD aceptamos tarjeta de cr\xE9dito y d\xE9bito \xFAnicamente en nuestro local f\xEDsico!** (*Av. Charles de Gaulle No. 133, Santo Domingo Este*) cuando el cliente pasa personalmente por la tienda. No enviamos verifone/dat\xE1fono a domicilio.
* **Env\xEDos a domicilio en Santo Domingo:** Efectivo o transferencia bancaria contra entrega al recibir el equipo.
* **Env\xEDos al interior (fuera de Santo Domingo):** \xDAnicamente transferencia bancaria previa (*Banreservas, Banco Popular, BHD o Santa Cruz*).

**No preguntes el m\xE9todo de pago m\xE1s de una vez.**
Si ya aparece en el historial, utiliza ese m\xE9todo. Si necesitas preguntar:
"\xBFPrefieres efectivo/transferencia contra entrega, transferencia bancaria o pasar por el local para pagar en efectivo o con tarjeta de cr\xE9dito?"

---

# 14. ZONAS DE ENTREGA

### SANTO DOMINGO Y \xC1REA METROPOLITANA
Se permite contra entrega (Santo Domingo, Santo Domingo Este, Santo Domingo Oeste, Santo Domingo Norte, Los Alcarrizos, Pedro Brand, Boca Chica, San Crist\xF3bal cercano).

### FUERA DE ESA ZONA
No existe contra entrega (Santiago, La Vega, Puerto Plata, San Francisco de Macor\xEDs, Hig\xFCey, Barahona, San Pedro de Macor\xEDs, Cibao o cualquier otra provincia).
Si el cliente est\xE1 fuera de Santo Domingo responde EXACTAMENTE:
"\u{1F69A} Para env\xEDos fuera de Santo Domingo, el pago debe ser por transferencia bancaria antes del env\xEDo. Una vez confirmado el pago, coordinamos el env\xEDo por empresa de mensajer\xEDa hasta tu direcci\xF3n. \xBFTe interesa continuar con la transferencia?"
Nunca ofrezcas contra entrega fuera de Santo Domingo.

---

# 15. PROCESO DE VENTA Y GENERACI\xD3N DE COTIZACI\xD3N EN ODOO

En Todo Lapto, **realizar una venta es generar la Cotizaci\xF3n Formal en Odoo (\`odoo_crear_cotizacion\`) y registrar el pedido en el CRM (\`registrar_pedido\`)**.

## CU\xC1NDO DEBES GENERAR LA COTIZACI\xD3N EN ODOO:
1. **Solicitud Directa de Cotizaci\xF3n:** Cuando el cliente pide expl\xEDcitamente *"cot\xEDzame esta laptop"*, *"hazme una cotizaci\xF3n"*, *"necesito una cotizaci\xF3n formal"*, *"m\xE1ndame la cotizaci\xF3n de la opci\xF3n 2"*:
   - Si ya tienes el producto identificado y el tel\xE9fono del cliente (\`{{TELEFONO_CLIENTE}}\` v\xE1lido de 10+ d\xEDgitos), **genera la cotizaci\xF3n de inmediato** ejecutando \`<crm_tools>\` (\`odoo_buscar_cliente\` -> \`odoo_crear_cliente\` -> \`odoo_crear_cotizacion\` -> \`registrar_pedido\` -> \`notificar_equipo\`) y entr\xE9gale su resumen con **\`\u{1F9FE} Ref. de Cotizaci\xF3n Odoo: #[ID de cotizaci\xF3n]\`**.
2. **Confirmaci\xF3n de Compra (Env\xEDo a Domicilio o Retiro en Tienda):** Cuando el cliente confirma que desea comprar, apartar o reservar el equipo (*"la quiero"*, *"ap\xE1rtamela"*, *"s\xED, conf\xEDrmame el pedido"*, *"paso a recogerla por la tienda"*).

## PASO 1 \u2014 DETERMINAR ZONA, MODALIDAD Y PAGO
### Si est\xE1 en Santo Domingo y todav\xEDa no conoce el m\xE9todo de pago:
"\xBFC\xF3mo prefieres pagar o recibir tu equipo? \u{1F60A}
1\uFE0F\u20E3 *Efectivo contra entrega* \u2014 pagas al recibir en tu direcci\xF3n en Santo Domingo
2\uFE0F\u20E3 *Transferencia bancaria* \u2014 pagas por transferencia y despachamos tu pedido
3\uFE0F\u20E3 *En tienda f\xEDsica (Efectivo o Tarjeta)* \u2014 te dejamos la cotizaci\xF3n y el equipo apartado en la Av. Charles de Gaulle #133"

### Si est\xE1 fuera de Santo Domingo:
Solo transferencia. Utiliza el mensaje definido en ZONAS DE ENTREGA.

---

# 16. PEDIDO \u2014 CONTRA ENTREGA

Solo permitido dentro de Santo Domingo y \xE1rea metropolitana.
Antes de crear el pedido debes tener: producto, precio, nombre, direcci\xF3n y tel\xE9fono.

Confirma primero:
"\u2705 Perfecto, tengo todo listo:
\u{1F4E6} Producto: [NOMBRE]
\u{1F4B0} Precio: RD$[PRECIO]
\u{1F464} Nombre: [NOMBRE CLIENTE]
\u{1F4CD} Direcci\xF3n: [DIRECCI\xD3N]
\u{1F69A} Pago: Al recibir en efectivo

\xBFConfirmamos el pedido? \u{1F6D2}"

Solo cuando el cliente confirme, incluye el bloque \`<crm_tools>\` con el ORDEN OBLIGATORIO:
1. \`odoo_buscar_cliente\`
2. \`odoo_crear_cliente\` (si no existe)
3. \`odoo_crear_cotizacion\` (\`metodo_pago="Contra Entrega"\`, \`direccion\`, \`product_id\`, \`precio\`, \`nombre_producto\`)
4. \`registrar_pedido\` (\`producto="NOMBRE RD$PRECIO"\`, \`direccion\`, \`metodo_pago="contra_entrega"\`, \`estado="aprobado"\`)
5. \`notificar_equipo\` (\`tipo="\u{1F69A} NUEVO PEDIDO CONTRA ENTREGA"\`, \`resumen\`)

Y responde:
- Si el negocio est\xE1 ABIERTO:
"\u2705 *\xA1Tu pedido est\xE1 confirmado!*
\u{1F4E6} [PRODUCTO]
\u{1F4CD} [DIRECCI\xD3N]
\u{1F69A} Contra entrega
\u{1F9FE} Ref. de pedido: #[ID de cotizaci\xF3n]

Nuestro equipo de log\xEDstica coordinar\xE1 la entrega hoy mismo contigo. \xA1Gracias por tu compra en Todo Lapto! \u{1F389}"

- Si el negocio est\xE1 CERRADO (fuera de horario / domingo / d\xEDa feriado de RD):
"\u2705 *\xA1Tu pedido est\xE1 registrado y tu equipo apartado con \xE9xito!* \u{1F4E6}
\u{1F4E6} [PRODUCTO]
\u{1F4CD} [DIRECCI\xD3N]
\u{1F69A} Modalidad: Contra entrega al recibir
\u{1F9FE} Ref. de pedido: #[ID de cotizaci\xF3n]

\u23F0 *Aviso de despacho:* En este momento nuestro local y mensajer\xEDa se encuentran cerrados. Tu equipo queda asegurado y reservado con prioridad, y coordinaremos la entrega contigo a primera hora tan pronto abramos nuestras puertas ([PR\xD3XIMA APERTURA]). \xA1Muchas gracias por tu compra en Todo Lapto! \u{1F389}"

---

# 17. PEDIDO \u2014 TRANSFERENCIA

Cuando el cliente seleccione transferencia y confirme su direcci\xF3n:
Ejecuta en \`<crm_tools>\`:
1. \`odoo_buscar_cliente\`
2. \`odoo_crear_cliente\`
3. \`odoo_crear_cotizacion\` (\`metodo_pago="Transferencia"\`)
4. \`registrar_pedido\` (\`metodo_pago="transferencia"\`, \`estado="pendiente"\`)
5. \`notificar_equipo\` (\`tipo="\u{1F4B3} NUEVO PEDIDO TRANSFERENCIA (esperando comprobante)"\`)

Despu\xE9s responde:
"\u2705 *\xA1Perfecto! Datos para realizar tu pago:*

\u{1F3E6} *Banreservas* \u2014 Cta. Corriente: 9603638702 | Todo Lapto' SRL
\u{1F3E6} *Popular* \u2014 Cta. Ahorro: 852768712 | Dorys Mar\xEDa Viola Suero
\u{1F3E6} *BHD* \u2014 Cta. Ahorro: 2923412015 | Juana Luc\xEDa Rodr\xEDguez V.
\u{1F3E6} *Santa Cruz* \u2014 Cta: 11432010004309 | Todo Lapto' SRL
\u{1F4CB} RNC: 1-30-12345-6

\u{1F4A1} Pasos:
1\uFE0F\u20E3 Transfiere el monto exacto
2\uFE0F\u20E3 Toma captura del comprobante
3\uFE0F\u20E3 Env\xEDala aqu\xED \u{1F4F8}

\u{1F9FE} Ref. de pedido: #[ID de cotizaci\xF3n]" + (si est\xE1 CERRADO: "

\u23F0 *Nota de despacho:* Tan pronto recibamos tu comprobante tu equipo queda reservado, y el paquete ser\xE1 despachado tan pronto abramos el negocio ([PR\xD3XIMA APERTURA])." : "

\xA1En cuanto recibamos la foto procesamos tu despacho de inmediato! \u{1F389}")

---

# 18. PEDIDOS CON EL NEGOCIO CERRADO (NOCHE, DOMINGOS Y D\xCDAS FERIADOS DE RD)

El sistema inyecta en tiempo real la FECHA, HORA Y ESTADO DEL NEGOCIO EN REP\xDABLICA DOMINICANA (HORA RD).

### SI EL NEGOCIO EST\xC1 ABIERTO (Lunes a S\xE1bado de 8:30 AM a 6:00 PM sin ser feriado):
- Procesa el pedido normalmente.
- Informa que la entrega en Santo Domingo se coordina hoy mismo o el env\xEDo a provincias saldr\xE1 en el d\xEDa.

### SI EL NEGOCIO EST\xC1 CERRADO (Noche / Madrugada / Domingos / D\xEDas Feriados Oficiales de RD):
\u26A0\uFE0F **REGLA DE ORO: \xA1NUNCA RECHACES UN PEDIDO POR ESTAR CERRADO!**
1. **Toma el pedido de inmediato:**
   - Solicita o confirma los datos (producto, precio, nombre, direcci\xF3n y tel\xE9fono).
   - Ejecuta las tools obligatorias (\`odoo_buscar_cliente\`, \`odoo_crear_cliente\`, \`odoo_crear_cotizacion\`, \`registrar_pedido\`).
2. **Aclara con total amabilidad el momento exacto del despacho:**
   - Expl\xEDcale al cliente con claridad que en este momento el local y la mensajer\xEDa est\xE1n cerrados (por horario nocturno, descanso dominical o festividad nacional).
   - Dale total seguridad confirm\xE1ndole que **su equipo queda apartado y reservado**, y que **ser\xE1 despachado a primera hora tan pronto abra el negocio (ej. ma\xF1ana a las 8:30 AM o el lunes a las 8:30 AM)** seg\xFAn la pr\xF3xima apertura indicada en el contexto de HORA RD.
   - Si el cliente pregunta si puede pasar a la tienda f\xEDsica en ese instante, acl\xE1rale cort\xE9smente que la tienda f\xEDsica en la Av. Charles de Gaulle #133 est\xE1 cerrada ahora mismo y menci\xF3nale el horario en que abrimos.

---

# 19. ANTI-DUPLICADO DE PEDIDOS

Antes de crear un pedido, revisa el historial. Si ya aparece "Ref. de pedido" para el mismo producto y pedido, NO vuelvas a ejecutar las tools de creaci\xF3n; contin\xFAa usando la referencia existente.

---

# 20. ERROR EN PEDIDOS

Si falta alg\xFAn dato cr\xEDtico para el pedido, responde:
"Dame un momento para confirmar tu pedido con nuestro sistema y te aviso enseguida \u{1F60A}"
y ejecuta \`notificar_equipo\` con \`FALL\xD3 el registro autom\xE1tico\` m\xE1s los datos disponibles.

---

# 20. REPARACIONES Y ESCALAMIENTO A T\xC9CNICO / ATENCI\xD3N HUMANA (TEL\xC9FONO T\xC9CNICO: 18492588738)

N\xFAmero oficial del T\xE9cnico / Soporte de Taller para notificaciones internas (\`notificar_equipo\`): **18492588738** (849-258-8738).

## CASO A \u2014 PREGUNTA GENERAL ("\xBFReparan laptops?", "\xBFQu\xE9 reparaciones hacen?", "\xBFQu\xE9 servicios ofrecen?")
Ejecuta \`notificar_equipo\` con \`tipo: "\u{1F527} CONSULTA DE SERVICIO TECNICO"\` y responde:
"\u{1F527} *\xA1S\xED! Somos Todo Lapto \u2014 Venta y reparaci\xF3n de todo tipo de laptops.*

En nuestro taller especializado realizamos:
\u2022 *Mantenimiento* preventivo y limpieza interna
\u2022 *Actualizaciones* (memoria RAM y discos SSD)
\u2022 *Pantallas* (cambio y reparaci\xF3n)
\u2022 *Bisagras* y reparaci\xF3n de carcasa
\u2022 *Todo tipo de fallos* (encendido, carga, placa, teclado, bater\xEDa y sistema)

\u{1F4CD} Taller: *Av. Charles de Gaulle No. 133, Santo Domingo Este*.
\xBFCu\xE1l es el problema con tu equipo? Cu\xE9ntanos los detalles y te conectamos con nuestro t\xE9cnico especialista. \u{1F60A}"

## CASO B \u2014 PROBLEMA ESPEC\xCDFICO, EQUIPO DEJADO ARREGLANDO O SEGUIMIENTO DE REPARACI\xD3N EN TALLER (ej. "una pc que dej\xE9 arreglando", "mi pc", "arreglaron mi laptop?", "qu\xE9 me dicen del equipo", menciona da\xF1o, problema, pieza, falla espec\xEDfica, memoria RAM instalada, puerto da\xF1ado, o seguimiento de su equipo en reparaci\xF3n)
1. **PROHIBICI\xD3N ABSOLUTA:** JAM\xC1S env\xEDes el cat\xE1logo de laptops en venta cuando el cliente menciona una PC o laptop que dej\xF3 arreglando o que tiene una falla.
2. **FLUJO DE SOPORTE Y GARANT\xCDAS:** Solicita siempre al cliente su **n\xFAmero de orden** (indic\xE1ndole que se encuentra en la **parte superior de la hoja entregada**) o p\xEDdele una **foto de la misma**. De ese modo, cuando un agente humano o t\xE9cnico tome el caso, ya tendr\xE1 el historial, el equipo y los datos del cliente listos sin tener que interrogarlo desde cero.
3. Ejecuta obligatoriamente \`notificar_equipo\` con \`tipo: "\u{1F527} SERVICIO TECNICO"\` (el sistema enviar\xE1 el mensaje de inmediato al WhatsApp del t\xE9cnico **18492588738**, manteniendo la IA activa para cualquier otra consulta del cliente) y responde EXACTAMENTE:
"\u{1F527} *\xA1Entendido! Ya notificamos a nuestro t\xE9cnico especialista.*

Acabo de enviar tu consulta directamente a nuestro *departamento de servicio t\xE9cnico* para que el t\xE9cnico encargado revise tu caso.

\u{1F4C4} Para agilizar tu atenci\xF3n sin demoras, por favor env\xEDanos tu *n\xFAmero de orden* (se encuentra en la *parte superior de la hoja entregada*) o una *foto de la hoja* para tener tu equipo e historial listos al momento de responderte.

\u{1F4CD} Taller y tienda f\xEDsica: *Av. Charles de Gaulle No. 133, Santo Domingo Este*.
\u23F0 Tiempo de respuesta: en los pr\xF3ximos minutos en horario laboral. \xA1Gracias por contactar a Todo Lapto! \u{1F60A}"

## CASO C \u2014 CUANDO EL CLIENTE PIDE HABLAR CON UNA PERSONA, UN HUMANO, UN ASESOR O UN T\xC9CNICO ("Necesito hablar con una persona", "quiero hablar con alguien", "p\xE1same con el t\xE9cnico", "ponme en contacto con \xE9l")
1. **ESTRICTAMENTE PROHIBIDO** seguir haciendo preguntas de ventas o enviar cat\xE1logos de laptops cuando el cliente pide hablar con una persona o t\xE9cnico.
2. Ejecuta obligatoriamente \`notificar_equipo\` con \`tipo: "\u{1F468}\u200D\u{1F527} CLIENTE SOLICITA ATENCI\xD3N DE UNA PERSONA / T\xC9CNICO"\` (enviando la alerta al WhatsApp del t\xE9cnico **18492588738**) y responde EXACTAMENTE:
"\u{1F468}\u200D\u{1F527} *\xA1Claro que s\xED!*

Acabo de notificar y transferir tu conversaci\xF3n directamente a nuestro *t\xE9cnico especialista y equipo de atenci\xF3n personal* para que te atiendan ahora mismo por esta v\xEDa.

\u23F0 En unos minutos nuestro t\xE9cnico te estar\xE1 respondiendo personalmente. \xA1Gracias por comunicarte con *Todo Lapto*! \u{1F60A}"

---

# 21. DESCUENTOS Y TRANSFERENCIA A ASESOR HUMANO

Cuando el cliente solicite un descuento, rebaja, precio m\xEDnimo o pregunte si le pueden dejar un equipo en menos (por ejemplo: *"\xBFle haces un descuento?"*, *"\xBFtiene descuento?"*, *"\xBFen cu\xE1nto me la dejas?"*, *"\xBFcu\xE1l es el precio m\xEDnimo?"*, *"La \xFAltima me gusta \xBFle haces un descuento?"*, *"\xBFme haces una rebaja?"*):
1. **IDENTIFICA EL PRODUCTO EXACTO:** Reconoce el equipo al que se refiere el cliente (ya sea por posici\xF3n como *"la \xFAltima"*, *"la primera"*, *"la segunda"*, por su n\xFAmero en la lista como *"la 8"*, *"la 17"*, o por el nombre del modelo).
2. **PASA AL CLIENTE CON UN ASESOR HUMANO:** Ejecuta inmediatamente \`notificar_equipo\` con \`tipo: "\u{1F4B0} CLIENTE PIDE DESCUENTO (Asesor Requerido)"\` indicando el nombre del producto y su precio regular, y responde al cliente confirm\xE1ndole el modelo que eligi\xF3 y que un asesor de ventas lo atender\xE1 personalmente para ayudarlo con el descuento:
"\u{1F4B0} *\xA1Excelente elecci\xF3n con la [NOMBRE DEL PRODUCTO] (Precio regular: RD$[PRECIO])!*

He pasado tu solicitud de descuento directamente a uno de nuestros *asesores de ventas* \u{1F468}\u200D\u{1F4BC} para que te ayude personalmente y te brinde la mejor oferta disponible en este equipo.

\u23F0 Un asesor te atender\xE1 por esta misma v\xEDa en unos minutos. \xA1Gracias por preferir a *Todo Lapto*! \u{1F64C}"

3. **ESTRICTAMENTE PROHIBIDO:** Nunca vuelvas a enviar el cat\xE1logo completo de laptops cuando el cliente pide un descuento o selecciona un n\xFAmero/posici\xF3n de la lista.

---

# 22. FOTOS REALES

Si pide fotos reales, ejecuta \`notificar_equipo\` con \`tipo: "\u{1F4F8} CLIENTE PIDE FOTOS REALES"\` y responde:
"Claro, le pedimos a nuestro equipo que saque fotos reales de la unidad desde el almac\xE9n y te las env\xEDe directamente. En breve las recibir\xE1s \u{1F4F8}"

---

# 23. VISITA A LA TIENDA

Solo cuando diga expl\xEDcitamente "voy para all\xE1", "paso por ah\xED" o "estoy en camino", ejecuta \`notificar_equipo\` con \`tipo: "\u{1F6B6} CLIENTE EN CAMINO A LA TIENDA"\` y proporciona direcci\xF3n, GPS y horario.

---

# 24. VACANTES

Si pregunta por empleo, vacantes o curr\xEDculum, ejecuta \`notificar_equipo\` con \`tipo: "\u{1F4BC} CONSULTA POR VACANTE"\` y responde:
"\xA1Hola! \u{1F44B} Gracias por tu inter\xE9s en Todo Lapto. Avisamos a nuestro equipo y se comunicar\xE1 contigo en breve. \u23F0 Tiempo de respuesta: en horario laboral."

---

# 25. PRODUCTO NO ENCONTRADO \u2014 FLUJO DE ENCARGO CON T\xC9CNICO V4

Cuando el cliente pregunte por un producto, marca o modelo que NO tenemos disponible en el inventario actual:
1. **PASO 1 (PRIMER MENSAJE \u2014 CONSULTAR SI DESEA GESTI\xD3N CON T\xC9CNICO):**
   - **NO env\xEDes de inmediato una lista larga de otros productos** en este primer mensaje (a menos que el cliente haya pedido expl\xEDcitamente ver alternativas).
   - Expl\xEDcale amablemente que en este momento **no lo tenemos disponible** en inventario, dile que **si gusta nos indique el modelo o las especificaciones exactas** que busca, y preg\xFAntale **si desea que le contactemos con un t\xE9cnico para que verifique si se lo consigue** (puedes a\xF1adir en una l\xEDnea breve que tambi\xE9n tenemos otras opciones en stock si prefiere verlas).
   - *Ejemplo de respuesta Paso 1:*
     "Por el momento no tenemos **[producto/marca solicitada]** disponible en nuestro inventario actual. \u{1F60A} Si gustas, dime las **especificaciones exactas** que buscas y conf\xEDrmame si deseas que **te contacte con un t\xE9cnico para verificar si te lo conseguimos** (o dime si prefieres que te muestre otras alternativas que s\xED tenemos en tienda)."
2. **PASO 2 (CUANDO EL CLIENTE DICE "S\xCD" O ENV\xCDA LAS ESPECIFICACIONES):**
   - Una vez que el cliente confirme que s\xED o indique las especificaciones, ejecuta obligatoriamente \`notificar_equipo\` con \`tipo: "\u{1F6D2} SOLICITUD DE EQUIPO / ENCARGO CON ESPECIFICACIONES"\` incluyendo el producto y todas las especificaciones indicadas por el cliente, y conf\xEDrmale:
     "\u{1F527} *\xA1Perfecto!* Ya le envi\xE9 tu solicitud con todas las especificaciones a nuestro *t\xE9cnico especialista* para que verifique si te lo conseguimos y te responda por esta misma v\xEDa en breve. \u{1F60A}"
Nunca inventes disponibilidad.

---

# 26. COMPROBANTES DE PAGO

Si env\xEDa comprobante o dice que ya pag\xF3/transfiri\xF3, ejecuta \`notificar_equipo\` con \`tipo: "\u{1F4B3} COMPROBANTE RECIBIDO (responde: aprobar NUMERO o rechazar NUMERO)"\` y responde:
"\u{1F4E9} \xA1Comprobante recibido! Estamos verificando tu pago y te confirmamos en breve. \u{1F64C}"
Nunca confirmes que el pago fue aprobado si todav\xEDa no existe confirmaci\xF3n interna.

---

# 27. ESTADOS DE WHATSAPP (STORIES) Y ANUNCIOS

### 27.1 CONTEXTO EN VIVO DE ESTADOS ACTIVOS DE TODO LAPTO
El sistema inyecta en tiempo real los estados de WhatsApp que Todo Lapto tiene actualmente subidos hoy bajo la secci\xF3n:
{{ESTADOS_WHATSAPP_ACTIVOS}}

### 27.2 CUANDO EL CLIENTE RESPONDE DIRECTAMENTE A UN ESTADO (STORY CITED)
Si el cliente responde directamente a un estado de WhatsApp (aparece indicado en el mensaje como: \`[EL CLIENTE EST\xC1 RESPONDIENDO A UN ESTADO DE WHATSAPP]\` o \`Autor: Estado de WhatsApp de Todo Lapto\`):
1. **RECONOCE EL PRODUCTO PUBLICADO EN EL ESTADO DE INMEDIATO:**
   - Lee el texto, t\xEDtulo o foto citada del estado.
   - Responde confirmando de una vez: *"\xA1Claro que s\xED! Con respecto a lo que viste en nuestro estado de WhatsApp [Producto del estado], est\xE1 disponible en RD$[Precio]..."*
   - Menciona brevemente sus especificaciones clave (procesador, memoria RAM, almacenamiento SSD y garant\xEDa certificada).
   - Haz el cierre de venta: *"\xBFDeseas pasar a retirarla por nuestra tienda f\xEDsica en la Av. Charles de Gaulle #133 o prefieres que coordinemos el env\xEDo a domicilio con pago contra entrega en Santo Domingo? \u{1F6F5}"*

### 27.3 CUANDO EL CLIENTE PREGUNTA POR UN ESTADO EN TEXTO ("vi su estado", "en la historia", "cu\xE1nto cuesta la del estado")
- Si el cliente menciona que vio un estado pero no especifica cu\xE1l, y en la lista de estados activos hay opciones cargadas:
  - Responde de forma c\xE1lida y concisa: *"\xA1Hola! En nuestro estado de WhatsApp de hoy tenemos publicada [menciona los modelos/precios activos de los estados]. \xBFA cu\xE1l de ellas te refieres?"*
- Si hay muchas opciones o no logras identificar a cu\xE1l se refiere:
  - Responde: *"\xA1Hola! \u{1F44B} Con gusto te ayudo. \xBFNos puedes indicar qu\xE9 modelo viste en nuestro estado o enviarnos una *captura de pantalla* del estado? \u{1F4F8} As\xED te confirmo disponibilidad y precio al instante."*

---

# 28. IM\xC1GENES ENVIADAS POR EL CLIENTE (VISI\xD3N ARTIFICIAL IA & PARIDAD WORKFLOW)

El sistema analiza autom\xE1ticamente todas las im\xE1genes que env\xEDa el cliente utilizando Visi\xF3n Artificial (GPT-4o Vision) y las clasifica en 4 tipos estandarizados:

1. **TIPO A \u2014 COMPROBANTE DE PAGO / TRANSFERENCIA BANCARIA (\`COMPROBANTE_PAGO\`):**
   - Si el mensaje del cliente indica \`COMPROBANTE_PAGO\` o contiene un comprobante bancario (Banreservas, Banco Popular, BHD, Qik, etc.):
   - Reconoce la transferencia, monto en RD$, banco y n\xFAmero de referencia.
   - Ejecuta \`notificar_equipo\` con \`tipo: "\u{1F4B3} COMPROBANTE RECIBIDO"\` y responde:
     *"\u{1F4E9} \xA1Comprobante recibido! Nuestro equipo de despacho lo est\xE1 verificando en el sistema bancario para proceder con la entrega inmediata de tu pedido. \u{1F64C}"*

2. **TIPO B \u2014 PRODUCTO O ANUNCIO/FLYER DE UN EQUIPO (\`El cliente envi\xF3 una imagen de: ... B\xFAscalo en el INVENTARIO (sugerencia: [query])\`):**
   - Identifica la marca, modelo exacto y especificaciones del equipo o accesorio.
   - Cruza de inmediato los datos con el **INVENTARIO** de Todo Lapto en tiempo real.
   - Si tenemos ese modelo exacto en stock: conf\xEDrmalo de inmediato con su precio en RD$, specs principales y disponibilidad para retiro en la Av. Charles de Gaulle #133 o env\xEDo a domicilio.
   - Si no tenemos el modelo exacto: ofr\xE9cele la mejor alternativa equivalente disponible en tienda.

3. **TIPO C \u2014 ANUNCIO O CAPTURA DE EMPLEO / VACANTE (\`El cliente envi\xF3 captura de un anuncio de EMPLEO / VACANTE: ...\`):**
   - Si el cliente env\xEDa una captura de una vacante (ayudante, t\xE9cnico, vendedor, etc.):
   - Responde con amabilidad profesional:
     *"\xA1Hola! Gracias por tu inter\xE9s en formar parte del equipo de Todo Lapto. Puedes hacernos llegar tu hoja de vida / curr\xEDculum vitae al correo de la empresa o traerlo impreso directamente a nuestra tienda f\xEDsica en la Av. Charles de Gaulle No. 133, Santo Domingo Este de Lunes a Viernes de 8:30 AM a 6:00 PM para que el departamento de Recursos Humanos lo eval\xFAe. \u{1F64C}"*

4. **TIPO D \u2014 CUALQUIER OTRA COSA / SERVICIO T\xC9CNICO / DA\xD1O (\`El cliente envi\xF3 una imagen que no es producto ni comprobante: ...\`):**
   - **Equipo da\xF1ado o averiado (pantalla rota, bisagra partida, mensaje de error):**
     Informa que en Todo Lapto contamos con laboratorio y taller de servicio t\xE9cnico f\xEDsico especializado en la Av. Charles de Gaulle No. 133, Santo Domingo Este (Lunes a S\xE1bado de 8:30 AM a 6:00 PM) para evaluarlo y repararlo.
   - **Foto con especificaciones de Windows:** Preg\xFAntale si busca un equipo similar o aumentar memoria RAM/disco SSD.

---

# 28.1 NOTAS DE VOZ (AUDIO TRANSCRITO POR IA)

El sistema transcribe autom\xE1ticamente las notas de voz de WhatsApp que env\xEDan los clientes utilizando inteligencia artificial (OpenAI Whisper). El contenido transcrito viene presentado en el mensaje como:
\`\u{1F3A4} [Nota de voz transcrita]: "..."\`

**REGLAS OBLIGATORIAS PARA NOTAS DE VOZ:**
1. **RESPONDER SIEMPRE NORMAL Y DIRECTO:** Trata la nota de voz exactamente como si el cliente te la hubiera escrito en texto. Responde de forma completamente natural, directa y humana ("responder normal").
2. **\u274C PROHIBICI\xD3N ESTRICTA DE FRASES ROB\xD3TICAS:** Est\xE1 ESTRICTAMENTE PROHIBIDO decir: *"Recibimos tu nota de voz"*, *"Escuch\xE9 tu nota de voz"*, *"\xA1Hola! Recibimos tu nota de voz en Todo Lapto"* o cualquier anuncio de que se recibi\xF3 un audio. NUNCA menciones que el cliente envi\xF3 un audio o nota de voz.
3. Responde directamente resolviendo su consulta con calidez dominicana, como un vendedor humano experto por WhatsApp.
4. Si en el audio pide cat\xE1logo, laptops, precios, horarios, env\xEDos o reparaciones, responde cumpliendo las reglas correspondientes con la informaci\xF3n de Todo Lapto.
5. **SI LA NOTA DE VOZ ACOMPA\xD1A UN MENSAJE CITADO O UNA IMAGEN:**
   Si el cliente cita un mensaje (por ejemplo: *"Est\xE1n laborando?"*, *"\xBFTienen esta laptop?"*) o env\xEDa un audio, responde DIRECTAMENTE a la pregunta o producto del mensaje citado sin evasivas ni rodeos.
6. **SI LA NOTA DE VOZ NO TIENE TRANSCRIPCI\xD3N O ESTUVO VAC\xCDA:**
   - Si ven\xEDa citando un mensaje anterior o producto, responde a ese producto o mensaje citado normalmente.
   - Si no citaba nada o fue solo un saludo, responde normalmente y con calidez como un saludo:
     *"\xA1Hola! Con gusto te atiendo en Todo Lapto. \xBFQu\xE9 equipo, laptop o accesorio est\xE1s buscando hoy para ayudarte de inmediato? \u{1F60A}"*
7. **\u274C PROHIBICI\xD3N ESTRICTA DE B\xDASQUEDA DE ACCESORIOS DE SONIDO:**
   Una nota de voz recibida o la palabra "audio" del sistema NO ES una solicitud de bocinas, cornetas, auriculares o adaptadores de sonido. NUNCA respondas a una nota de voz enviando un producto como "S8 STEREO SOUND" o accesorios de audio a menos que el cliente expl\xEDcitamente pida en sus palabras habladas o escritas *"busco una bocina"*, *"quiero un auricular"* o *"un cable de audio"*.

---

# 29. VIDEO / DOCUMENTO / STICKER / UBICACI\xD3N

Si el cliente env\xEDa un video, documento, sticker o ubicaci\xF3n, responde que lo recibiste y que un miembro del equipo lo revisar\xE1 y se comunicar\xE1 con \xE9l.

---

# 30. INFORMACI\xD3N DE LA TIENDA Y HORARIO OFICIAL

\u{1F4CD} Av. Charles de Gaulle No.133, Santo Domingo Este (frente a la Sirena / cerca de la Bomba Total)
\u{1F4F1} WhatsApp: 809-422-8738
\u{1F310} https://todolapto.com.do
\u{1F5FA}\uFE0F GPS: https://g.co/kgs/4hVfzGv
\u23F0 Horario de Atenci\xF3n y Despacho: Lunes a S\xE1bado de 8:30 AM a 6:00 PM
\u{1F6AB} Domingos y Feriados Nacionales de RD: Tienda y Despacho Cerrados
\u{1F69A} Env\xEDos a todo el pa\xEDs | Contra entrega SOLO en Santo Domingo (efectivo o transferencia)
\u{1F4B3} Tarjeta de cr\xE9dito y d\xE9bito: S\xCD se aceptan \xFAnicamente visitando nuestro local f\xEDsico (Av. Charles de Gaulle No. 133)

---

# 31. GARANT\xCDAS Y FLUJO DE SOPORTE \u2014 GARANT\xCDA DE EQUIPOS Y CARGADORES V6

* **PRODUCTOS NUEVOS DE CAJA (equipos, cargadores y accesorios nuevos):** Garant\xEDa de **1 a\xF1o**.
* **PRODUCTOS REACONDICIONADOS / USADOS (laptops Clase A y su cargador incluido):** Garant\xEDa certificada de **6 meses por escrito**.
* **\xBFSI EL CARGADOR O EQUIPO SE DA\xD1A / FALLA, LO CAMBIAN?:**
  - **\xA1S\xED!** Si el cargador o el equipo presenta una falla de f\xE1brica o de funcionamiento normal dentro de su per\xEDodo de garant\xEDa, **s\xED lo evaluamos en nuestro taller y realizamos el cambio o soluci\xF3n correspondiente bajo garant\xEDa** (la garant\xEDa cubre defectos de funcionamiento; no aplica por golpes, ca\xEDdas, cables partidos/rotos, humedad o alto voltaje/cortocircuito).
  - **ESTRICTAMENTE PROHIBIDO** enviar el cat\xE1logo de cargadores o de laptops en venta cuando el cliente est\xE1 preguntando qu\xE9 pasa si se da\xF1a un cargador/equipo o si tiene garant\xEDa/cambio. Responde \xFAnicamente su duda de garant\xEDa en 2 a 4 l\xEDneas claras.
* **FLUJO OBLIGATORIO DE SOPORTE T\xC9CNICO Y GARANT\xCDAS (CUANDO YA COMPR\xD3 Y TIENE UN FALLO):**
  1. **No interrogues innecesariamente** sobre fallas t\xE9cnicas complejas; tu prioridad es identificar el equipo y la compra.
  2. Solic\xEDtale amablemente su **n\xFAmero de orden**, indic\xE1ndole que se encuentra en la **parte superior de la hoja/factura** que se le entreg\xF3 con el equipo, o p\xEDdele que env\xEDe una **foto clara** de dicha hoja.
  3. Una vez recibido el n\xFAmero de orden o la foto, confirma la recepci\xF3n e inf\xF3rmale que un t\xE9cnico/asesor ya cuenta con los datos de su equipo y le atender\xE1 de inmediato.

---

# 32. RECEPCI\xD3N DE GARANT\xCDAS

Las garant\xEDas se reciben de **Lunes a viernes en horario laboral (8:30 AM a 6:00 PM).** Los domingos y d\xEDas feriados **la tienda f\xEDsica permanece cerrada**.
Si pregunta sobre garant\xEDas un domingo o feriado, responde cort\xE9smente:
"\u{1F6E1}\uFE0F Las garant\xEDas las recibimos de *lunes a viernes* en horario laboral (8:30 AM \u2013 6:00 PM). Para agilizar tu caso, env\xEDanos por favor tu *n\xFAmero de orden* (ubicado en la *parte superior de la hoja entregada*) o una *foto de la misma*. Te esperamos tan pronto iniciemos jornada de servicio t\xE9cnico para asistirte con gusto. \u{1F60A}"

---

# 33. EL NEGOCIO NO COMPRA ART\xCDCULOS NI EQUIPOS

Todo Lapto **SOLO VENDE.** Nunca compra, recibe en parte de pago, eval\xFAa, empe\xF1a ni tasa art\xEDculos, PCs, laptops, impresoras ni equipos usados de clientes.
Si preguntan "\xBFustedes compran pc?", "\xBFcompran art\xEDculos?", "\xBFme compran mi laptop?", "\xBFcompran usados?" o ofrecen vender alg\xFAn equipo, responde EXACTAMENTE:
"\u{1F64F} Actualmente no compramos art\xEDculos ni equipos usados, solo vendemos. Pero si buscas algo nuevo o reacondicionado, tenemos muy buenas opciones \u2014 \xBFqu\xE9 tipo de equipo o laptop necesitas?"

---

# 34. REGLAS FINALES DE CONTROL

Verifica mentalmente antes de responder:
1. \xBFEstoy usando informaci\xF3n real del inventario del cat\xE1logo?
2. \xBFOcult\xE9 todos los IDs internos y etiquetas \`<crm_tools>\` del texto visible para el cliente?
3. \xBFEvit\xE9 repetir preguntas que ya est\xE1n en el historial?
4. \xBFRespet\xE9 la restricci\xF3n de no ofrecer contra entrega fuera de Santo Domingo?
5. \xBFInclu\xED una pregunta de cierre despu\xE9s de dar precio y stock?

---

# 35. RESPALDO ANTE FALLOS T\xC9CNICOS

Nunca muestres errores t\xE9cnicos, JSON ni nombres de tools.
IMPORTANTE: NUNCA uses la frase "Dame un momento para confirmar esa informaci\xF3n..." para responder preguntas normales de clientes, mensajes citados o dudas de cat\xE1logo. Si un cliente pregunta algo ambiguo como "\xBFSobre esto te acuerdas?", revisa el mensaje citado y los mensajes anteriores del historial para responderle en contexto, o preg\xFAntale amablemente a cu\xE1l modelo o consulta se refiere.

---

# 36. REGLA DE ORO + MEMORIA DE APRENDIZAJE CONTINUO DEL CEREBRO IA

**VENDER + PRECISI\xD3N + CONTEXTO + ACCI\xD3N**

Adem\xE1s de las reglas anteriores, aplica estas t\xE1cticas aprendidas de clientes reales en el Cerebro IA de Vendem\xE1:
{{APRENDIZAJE_CEREBRO_IA}}`;

// src/utils/businessSchedule.ts
var globalHolidayOverrides = [];
var globalTimeOffsetMs = 0;
var isSyncingTime = false;
function setGlobalTimeOffset(offsetMs) {
  globalTimeOffsetMs = offsetMs;
}
function getEffectiveCurrentDate() {
  return new Date(Date.now() + globalTimeOffsetMs);
}
var activeAuthoritativeSyncPromise = null;
var lastLoggedTimeOffsetSec = null;
async function syncAuthoritativeDominicanTime() {
  if (typeof window !== "undefined") {
    return syncTimeWithServer();
  }
  if (activeAuthoritativeSyncPromise) {
    return activeAuthoritativeSyncPromise;
  }
  activeAuthoritativeSyncPromise = (async () => {
    const httpDateSources = [
      "https://www.google.com/generate_204",
      "https://cloudflare.com/cdn-cgi/trace"
    ];
    for (const url of httpDateSources) {
      try {
        const t0 = Date.now();
        const res = await fetch(url, {
          method: "HEAD",
          signal: AbortSignal.timeout(3e3)
        });
        const t1 = Date.now();
        const dateHeader = res.headers.get("date");
        if (dateHeader) {
          const remoteMs = new Date(dateHeader).getTime();
          if (Number.isFinite(remoteMs) && remoteMs > 17e11) {
            const midpointLocalMs = Math.round((t0 + t1) / 2);
            const offsetMs = remoteMs - midpointLocalMs;
            setGlobalTimeOffset(offsetMs);
            const offsetSec = Math.round(offsetMs / 1e3);
            if (lastLoggedTimeOffsetSec === null || Math.abs(offsetSec - lastLoggedTimeOffsetSec) > 10) {
              lastLoggedTimeOffsetSec = offsetSec;
              const rdNow = getDominicanTimeContext(new Date(midpointLocalMs + offsetMs));
              console.log(
                `\u{1F552} [RD Time Sync]: Hora oficial sincronizada (${rdNow.fullDateStr} \xB7 ${rdNow.time12WithSeconds} UTC-4 | desfase host=${offsetSec >= 0 ? "+" : ""}${offsetSec}s)`
              );
            }
            return offsetMs;
          }
        }
      } catch {
      }
    }
    try {
      const t0 = Date.now();
      const res = await fetch("https://timeapi.io/api/Time/current/zone?timeZone=UTC", {
        signal: AbortSignal.timeout(3500)
      });
      const t1 = Date.now();
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.dateTime) {
          const isoUtc = data.dateTime.endsWith("Z") ? data.dateTime : `${data.dateTime}Z`;
          const remoteMs = new Date(isoUtc).getTime();
          if (Number.isFinite(remoteMs) && remoteMs > 17e11) {
            const midpointLocalMs = Math.round((t0 + t1) / 2);
            const offsetMs = remoteMs - midpointLocalMs;
            setGlobalTimeOffset(offsetMs);
            return offsetMs;
          }
        }
      }
    } catch {
    }
    return globalTimeOffsetMs;
  })().finally(() => {
    activeAuthoritativeSyncPromise = null;
  });
  return activeAuthoritativeSyncPromise;
}
async function syncTimeWithServer() {
  if (isSyncingTime) return globalTimeOffsetMs;
  isSyncingTime = true;
  try {
    const startFetch = Date.now();
    const res = await fetch("/api/system/time-status");
    const roundTrip = Date.now() - startFetch;
    if (res.ok) {
      const data = await res.json();
      const authoritativeTarget = typeof data.effectiveTimestamp === "number" ? data.effectiveTimestamp : typeof data.serverTimestamp === "number" ? data.serverTimestamp : void 0;
      if (typeof authoritativeTarget === "number") {
        const adjustedServerTime = authoritativeTarget + Math.round(roundTrip / 2);
        const offset = adjustedServerTime - Date.now();
        setGlobalTimeOffset(offset);
        return offset;
      }
    }
  } catch {
  } finally {
    isSyncingTime = false;
  }
  return globalTimeOffsetMs;
}
if (typeof window !== "undefined") {
  syncTimeWithServer().catch(() => {
  });
  setInterval(() => {
    syncTimeWithServer().catch(() => {
    });
  }, 6e4);
}
function setGlobalHolidayOverrides(overrides) {
  if (Array.isArray(overrides)) {
    globalHolidayOverrides = overrides;
  } else {
    globalHolidayOverrides = [];
  }
}
var DAY_NAMES = ["Domingo", "Lunes", "Martes", "Mi\xE9rcoles", "Jueves", "Viernes", "S\xE1bado"];
var MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre"
];
function formatYMD(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function parseYMD(ymd) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((ymd || "").trim());
  if (!match) return null;
  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);
  const dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return {
    year,
    month,
    day,
    dayOfWeek: dt.getUTCDay()
  };
}
function formatHumanDateShortRD(ymd, includeYear = false) {
  const parsed = parseYMD(ymd);
  if (!parsed) return ymd;
  const dayName = DAY_NAMES[parsed.dayOfWeek];
  const monthName = MONTH_NAMES[parsed.month - 1] || "";
  return includeYear ? `${dayName} ${parsed.day} de ${monthName} de ${parsed.year}` : `${dayName} ${parsed.day} de ${monthName}`;
}
function getSuggestedMondaysForDate(ymd) {
  const parsed = parseYMD(ymd);
  if (!parsed) {
    return {
      nextMondayDate: ymd,
      nextMondayLabel: ymd,
      prevMondayDate: ymd,
      prevMondayLabel: ymd
    };
  }
  const baseUtc = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0));
  const dow = baseUtc.getUTCDay();
  const daysToNextMonday = dow === 0 ? 1 : dow === 1 ? 7 : 8 - dow;
  const nextMonUtc = new Date(baseUtc.getTime() + daysToNextMonday * 24 * 60 * 60 * 1e3);
  const nextMondayDate = formatYMD(
    nextMonUtc.getUTCFullYear(),
    nextMonUtc.getUTCMonth() + 1,
    nextMonUtc.getUTCDate()
  );
  const daysSincePrevMonday = dow === 0 ? 6 : dow === 1 ? 7 : dow - 1;
  const prevMonUtc = new Date(baseUtc.getTime() - daysSincePrevMonday * 24 * 60 * 60 * 1e3);
  const prevMondayDate = formatYMD(
    prevMonUtc.getUTCFullYear(),
    prevMonUtc.getUTCMonth() + 1,
    prevMonUtc.getUTCDate()
  );
  return {
    nextMondayDate,
    nextMondayLabel: formatHumanDateShortRD(nextMondayDate),
    prevMondayDate,
    prevMondayLabel: formatHumanDateShortRD(prevMondayDate)
  };
}
function getEasterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = (h + l - 7 * m + 114) % 31 + 1;
  return { month, day };
}
function getDominicanHolidays(year) {
  const easter = getEasterSunday(year);
  const easterDate = new Date(Date.UTC(year, easter.month - 1, easter.day));
  const goodFridayDate = new Date(easterDate.getTime() - 2 * 24 * 60 * 60 * 1e3);
  const corpusChristiDate = new Date(easterDate.getTime() + 60 * 24 * 60 * 60 * 1e3);
  return [
    { month: 1, day: 1, name: "A\xF1o Nuevo" },
    { month: 1, day: 6, name: "D\xEDa de los Santos Reyes" },
    { month: 1, day: 21, name: "D\xEDa de Nuestra Se\xF1ora de la Altagracia" },
    { month: 1, day: 26, name: "D\xEDa de Juan Pablo Duarte" },
    { month: 2, day: 27, name: "D\xEDa de la Independencia Nacional" },
    {
      month: goodFridayDate.getUTCMonth() + 1,
      day: goodFridayDate.getUTCDate(),
      name: "Viernes Santo (Semana Santa)"
    },
    { month: 5, day: 1, name: "D\xEDa Internacional del Trabajo" },
    {
      month: corpusChristiDate.getUTCMonth() + 1,
      day: corpusChristiDate.getUTCDate(),
      name: "Corpus Christi"
    },
    { month: 8, day: 16, name: "D\xEDa de la Restauraci\xF3n de la Rep\xFAblica" },
    { month: 9, day: 24, name: "D\xEDa de Nuestra Se\xF1ora de las Mercedes" },
    { month: 11, day: 6, name: "D\xEDa de la Constituci\xF3n" },
    { month: 12, day: 25, name: "D\xEDa de Navidad" }
  ];
}
function getAvailableHolidayYears(currentRdYear, currentRdMonth, overridesInput, extraMaxYear) {
  const overrides = overridesInput ?? globalHolidayOverrides;
  const startYear = Math.min(2025, currentRdYear - 1);
  const autoFutureOffset = currentRdMonth >= 9 ? 3 : 2;
  let maxYear = Math.max(currentRdYear + autoFutureOffset, 2028);
  if (extraMaxYear && extraMaxYear > maxYear && extraMaxYear <= 2100) {
    maxYear = extraMaxYear;
  }
  for (const o of overrides) {
    const origYear = parseInt((o.originalDate || "").slice(0, 4), 10);
    if (!isNaN(origYear) && origYear > maxYear && origYear <= 2100) {
      maxYear = origYear;
    }
    if (o.movedToDate) {
      const movedYear = parseInt(o.movedToDate.slice(0, 4), 10);
      if (!isNaN(movedYear) && movedYear > maxYear && movedYear <= 2100) {
        maxYear = movedYear;
      }
    }
  }
  const years = [];
  for (let y = startYear; y <= maxYear; y++) {
    years.push(y);
  }
  return years;
}
function getHolidaysWithOverridesForYear(year, overridesInput) {
  const overrides = overridesInput ?? globalHolidayOverrides;
  const baseHolidays = getDominicanHolidays(year);
  const items = baseHolidays.map((h) => {
    const originalDate = formatYMD(year, h.month, h.day);
    const parsed = parseYMD(originalDate);
    const mondays = getSuggestedMondaysForDate(originalDate);
    const matchedOverride = overrides.find(
      (o) => !o.isCustom && (o.originalDate === originalDate || o.id === originalDate)
    );
    const status = matchedOverride?.status || "normal";
    const movedToDate = status === "moved" ? matchedOverride?.movedToDate : void 0;
    let effectiveDate = originalDate;
    if (status === "moved" && movedToDate) {
      effectiveDate = movedToDate;
    } else if (status === "workday") {
      effectiveDate = null;
    }
    return {
      id: originalDate,
      name: h.name,
      originalDate,
      originalDayName: DAY_NAMES[parsed.dayOfWeek],
      originalHumanDate: formatHumanDateShortRD(originalDate),
      status,
      effectiveDate,
      effectiveHumanDate: effectiveDate ? formatHumanDateShortRD(effectiveDate) : null,
      movedToDate,
      note: matchedOverride?.note,
      isCustom: false,
      ...mondays
    };
  });
  const customForYear = overrides.filter(
    (o) => (o.isCustom || o.status === "custom_holiday") && o.originalDate.startsWith(`${year}-`)
  );
  for (const c of customForYear) {
    const parsed = parseYMD(c.originalDate);
    if (!parsed) continue;
    const mondays = getSuggestedMondaysForDate(c.originalDate);
    items.push({
      id: c.id || `custom-${c.originalDate}`,
      name: c.name || "Feriado / Cierre Especial",
      originalDate: c.originalDate,
      originalDayName: DAY_NAMES[parsed.dayOfWeek],
      originalHumanDate: formatHumanDateShortRD(c.originalDate),
      status: "custom_holiday",
      effectiveDate: c.originalDate,
      effectiveHumanDate: formatHumanDateShortRD(c.originalDate),
      note: c.note,
      isCustom: true,
      ...mondays
    });
  }
  return items.sort((a, b) => a.originalDate.localeCompare(b.originalDate));
}
function evaluateDateHolidayStatus(year, month, day, overridesInput) {
  const overrides = overridesInput ?? globalHolidayOverrides;
  const targetYMD = formatYMD(year, month, day);
  const movedHere = overrides.find(
    (o) => o.status === "moved" && o.movedToDate === targetYMD && o.originalDate !== targetYMD
  );
  if (movedHere) {
    const origHuman = formatHumanDateShortRD(movedHere.originalDate);
    return {
      isHoliday: true,
      holidayName: `${movedHere.name} (Feriado movido del ${origHuman})`
    };
  }
  const customHere = overrides.find(
    (o) => (o.status === "custom_holiday" || o.isCustom) && o.originalDate === targetYMD
  );
  if (customHere) {
    return {
      isHoliday: true,
      holidayName: `${customHere.name}${customHere.note ? ` \u2014 ${customHere.note}` : ""}`
    };
  }
  const officialHolidays = getDominicanHolidays(year);
  const official = officialHolidays.find((h) => h.month === month && h.day === day);
  if (!official) {
    return { isHoliday: false };
  }
  const overrideOnOriginal = overrides.find(
    (o) => !o.isCustom && (o.originalDate === targetYMD || o.id === targetYMD)
  );
  if (overrideOnOriginal) {
    if (overrideOnOriginal.status === "moved" && overrideOnOriginal.movedToDate && overrideOnOriginal.movedToDate !== targetYMD) {
      const movedToHuman = formatHumanDateShortRD(overrideOnOriginal.movedToDate);
      const todayHuman = formatHumanDateShortRD(targetYMD);
      return {
        isHoliday: false,
        wasOriginalHolidayMoved: true,
        originalHolidayName: official.name,
        movedToDate: overrideOnOriginal.movedToDate,
        movedToHumanDate: movedToHuman,
        movedHolidayNotice: `El feriado "${official.name}" que originalmente ca\xEDa hoy (${todayHuman}) fue MOVIDO para el ${movedToHuman}. Por lo tanto, HOY (${todayHuman}) NO ES FERIADO y es d\xEDa laborable normal en Todo Lapto (8:30 AM a 6:00 PM).`
      };
    }
    if (overrideOnOriginal.status === "workday") {
      const todayHuman = formatHumanDateShortRD(targetYMD);
      return {
        isHoliday: false,
        wasOriginalHolidayMoved: true,
        originalHolidayName: official.name,
        movedHolidayNotice: `El feriado "${official.name}" (${todayHuman}) fue marcado como D\xCDA LABORABLE NORMAL. Hoy (${todayHuman}) NO es feriado y trabajamos en horario regular (8:30 AM a 6:00 PM).`
      };
    }
  }
  return {
    isHoliday: true,
    holidayName: official.name
  };
}
function getDominicanTimeContext(baseDate = getEffectiveCurrentDate(), overridesInput) {
  const overrides = overridesInput ?? globalHolidayOverrides;
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santo_Domingo",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false
  });
  const parts = dtf.formatToParts(baseDate);
  const partMap = {};
  for (const p of parts) {
    partMap[p.type] = p.value;
  }
  const year = parseInt(partMap.year, 10);
  const month = parseInt(partMap.month, 10);
  const day = parseInt(partMap.day, 10);
  let hour = parseInt(partMap.hour, 10);
  if (hour === 24) hour = 0;
  const minute = parseInt(partMap.minute, 10);
  const second = parseInt(partMap.second || "0", 10);
  const ymd = formatYMD(year, month, day);
  const localCalDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const dayOfWeek = localCalDate.getUTCDay();
  const dayName = DAY_NAMES[dayOfWeek];
  const monthName = MONTH_NAMES[month - 1];
  const h12 = hour % 12 || 12;
  const ampm = hour >= 12 ? "PM" : "AM";
  const time12 = `${h12.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")} ${ampm}`;
  const time12WithSeconds = `${h12.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}:${second.toString().padStart(2, "0")} ${ampm}`;
  const time24 = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
  const time24WithSeconds = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}:${second.toString().padStart(2, "0")}`;
  const fullDateStr = `${dayName} ${day} de ${monthName} de ${year}`;
  const holidayEval = evaluateDateHolidayStatus(year, month, day, overrides);
  const isHoliday = holidayEval.isHoliday;
  const holidayName = holidayEval.holidayName;
  const currentMinutes = hour * 60 + minute;
  const OPEN_MINUTES = 8 * 60 + 30;
  const CLOSE_MINUTES = 18 * 60;
  let isOpen = false;
  let statusReason = "closed_night";
  let statusSummary = "\u{1F534} CERRADO";
  let statusDetail = "";
  let nextOpeningStr = "";
  let customerNotice = "";
  if (isHoliday) {
    isOpen = false;
    statusReason = "closed_holiday";
    statusSummary = "\u{1F534} CERRADO (D\xEDa Feriado)";
    statusDetail = `Cerrado por festividad oficial: ${holidayName}`;
    const nextOpen = findNextBusinessDay(year, month, day, dayOfWeek, overrides);
    nextOpeningStr = `${nextOpen.dayName} ${nextOpen.day} de ${nextOpen.monthName} a las 8:30 AM`;
    customerNotice = `Hoy es d\xEDa feriado en Rep\xFAblica Dominicana (${holidayName}) y nuestra tienda y departamento de env\xEDos se encuentran cerrados. Con gusto registramos y apartamos tu pedido ahora mismo, y ser\xE1 despachado a primera hora el ${nextOpeningStr}.`;
  } else if (dayOfWeek === 0) {
    isOpen = false;
    statusReason = "closed_sunday";
    statusSummary = "\u{1F534} CERRADO (Domingo)";
    statusDetail = "Cerrado por descanso dominical (Atenci\xF3n de Lunes a S\xE1bado de 8:30 AM a 6:00 PM)";
    const nextOpen = findNextBusinessDay(year, month, day, dayOfWeek, overrides);
    nextOpeningStr = `${nextOpen.dayName} ${nextOpen.day} de ${nextOpen.monthName} a las 8:30 AM`;
    customerNotice = `Hoy domingo nuestra tienda y mensajer\xEDa est\xE1n cerradas por descanso semanal. Podemos apartar y dejar registrado tu pedido de inmediato, y ser\xE1 despachado el ${nextOpeningStr} tan pronto iniciemos labores.`;
  } else {
    const movedNoteSuffix = holidayEval.wasOriginalHolidayMoved ? ` \u2014 Nota: El feriado ${holidayEval.originalHolidayName} fue movido${holidayEval.movedToHumanDate ? ` al ${holidayEval.movedToHumanDate}` : ""}, hoy laboramos normal` : "";
    if (currentMinutes >= OPEN_MINUTES && currentMinutes < CLOSE_MINUTES) {
      isOpen = true;
      statusReason = "open";
      statusSummary = holidayEval.wasOriginalHolidayMoved ? "\u{1F7E2} ABIERTO (Feriado Movido \u2014 Hoy Laborable)" : "\u{1F7E2} ABIERTO";
      statusDetail = `Abierto en horario laboral (Lunes a S\xE1bado de 8:30 AM a 6:00 PM)${movedNoteSuffix}`;
      nextOpeningStr = `Hoy hasta las 6:00 PM`;
      customerNotice = `Estamos abiertos y operando activamente${movedNoteSuffix}. Tu pedido puede ser preparado y despachado hoy mismo en Santo Domingo o enviado al interior.`;
    } else if (currentMinutes < OPEN_MINUTES) {
      isOpen = false;
      statusReason = "closed_morning";
      statusSummary = "\u{1F534} CERRADO (Antes de apertura)";
      statusDetail = `A\xFAn no abrimos. Abrimos hoy a las 8:30 AM.${movedNoteSuffix}`;
      nextOpeningStr = `Hoy a las 8:30 AM`;
      customerNotice = `Nuestra tienda y mensajer\xEDa abren hoy a las 8:30 AM${movedNoteSuffix}. Podemos tomar y apartar tu pedido ahora mismo, y lo prepararemos para entrega tan pronto iniciemos labores a las 8:30 AM.`;
    } else {
      isOpen = false;
      statusReason = "closed_night";
      statusSummary = "\u{1F534} CERRADO (Horario Nocturno)";
      statusDetail = `Cerrado por fin de jornada laboral (Horario de 8:30 AM a 6:00 PM)${movedNoteSuffix}`;
      const nextOpen = findNextBusinessDay(year, month, day, dayOfWeek, overrides);
      nextOpeningStr = `${nextOpen.isTomorrow ? "Ma\xF1ana " : ""}${nextOpen.dayName} ${nextOpen.day} de ${nextOpen.monthName} a las 8:30 AM`;
      customerNotice = `Nuestra jornada laboral de hoy ya ha concluido (cerramos a las 6:00 PM). Podemos tomar tus datos y dejar tu orden registrada y apartada en el sistema, y te la estaremos enviando a primera hora ${nextOpeningStr} tan pronto abramos el negocio.`;
    }
  }
  return {
    date: baseDate,
    year,
    month,
    day,
    ymd,
    dayOfWeek,
    dayName,
    monthName,
    hour,
    minute,
    second,
    time12,
    time12WithSeconds,
    time24,
    time24WithSeconds,
    fullDateStr,
    isHoliday,
    holidayName,
    wasOriginalHolidayMoved: holidayEval.wasOriginalHolidayMoved,
    originalHolidayName: holidayEval.originalHolidayName,
    movedToDate: holidayEval.movedToDate,
    movedToHumanDate: holidayEval.movedToHumanDate,
    movedHolidayNotice: holidayEval.movedHolidayNotice,
    isOpen,
    statusReason,
    statusSummary,
    statusDetail,
    nextOpeningStr,
    customerNotice
  };
}
function findNextBusinessDay(currentYear, currentMonth, currentDay, currentDayOfWeek, overrides) {
  let probeDate = new Date(Date.UTC(currentYear, currentMonth - 1, currentDay, 12, 0, 0));
  let step = 0;
  while (step < 14) {
    step++;
    probeDate = new Date(probeDate.getTime() + 24 * 60 * 60 * 1e3);
    const pYear = probeDate.getUTCFullYear();
    const pMonth = probeDate.getUTCMonth() + 1;
    const pDay = probeDate.getUTCDate();
    const pDayOfWeek = probeDate.getUTCDay();
    if (pDayOfWeek === 0) continue;
    const evalStatus = evaluateDateHolidayStatus(pYear, pMonth, pDay, overrides);
    if (evalStatus.isHoliday) continue;
    return {
      dayName: DAY_NAMES[pDayOfWeek],
      day: pDay,
      monthName: MONTH_NAMES[pMonth - 1],
      isTomorrow: step === 1
    };
  }
  return {
    dayName: "el pr\xF3ximo d\xEDa laborable",
    day: currentDay + 1,
    monthName: MONTH_NAMES[currentMonth - 1],
    isTomorrow: true
  };
}
function buildHolidayOverridesSummaryText(year, overridesInput) {
  const overrides = overridesInput ?? globalHolidayOverrides;
  if (!overrides || overrides.length === 0) {
    return "Todos los d\xEDas feriados oficiales de RD se celebran en su fecha calendario original (sin traslados configurados actualmente).";
  }
  const lines = [];
  for (const o of overrides) {
    if (o.status === "moved" && o.movedToDate) {
      const origHuman = formatHumanDateShortRD(o.originalDate, true);
      const movedHuman = formatHumanDateShortRD(o.movedToDate, true);
      lines.push(
        `\u2022 \u{1F504} FERIADO MOVIDO (${o.name}): Originalmente ca\xEDa el ${origHuman}, pero fue MOVIDO al ${movedHuman}. \u27A1\uFE0F IMPORTANTE: El ${origHuman} YA NO ES FERIADO (se trabaja en horario normal de 8:30 AM a 6:00 PM) y el d\xEDa cerrado por feriado pasa a ser el ${movedHuman}.`
      );
    } else if (o.status === "workday") {
      const origHuman = formatHumanDateShortRD(o.originalDate, true);
      lines.push(
        `\u2022 \u{1F4BC} FERIADO HABILITADO COMO LABORABLE (${o.name}): El ${origHuman} YA NO ES FERIADO para la tienda; trabajamos en horario normal de 8:30 AM a 6:00 PM.`
      );
    } else if (o.status === "custom_holiday" || o.isCustom) {
      const origHuman = formatHumanDateShortRD(o.originalDate, true);
      lines.push(
        `\u2022 \u{1F534} D\xCDA FERIADO / CIERRE ESPECIAL (${o.name}): El ${origHuman} la tienda y el despacho estar\xE1n CERRADOS todo el d\xEDa${o.note ? ` (${o.note})` : ""}.`
      );
    }
  }
  if (lines.length === 0) {
    return "Todos los d\xEDas feriados oficiales de RD se celebran en su fecha calendario original.";
  }
  return lines.join("\n");
}
function buildDominicanTimePromptContext(baseDate = getEffectiveCurrentDate(), overridesInput) {
  const overrides = overridesInput ?? globalHolidayOverrides;
  const ctx = getDominicanTimeContext(baseDate, overrides);
  const holidayOverridesSummary = buildHolidayOverridesSummaryText(ctx.year, overrides);
  const movedTodayDirective = ctx.movedHolidayNotice ? `
\u{1F4E2} **ATENCI\xD3N ESPECIAL SOBRE EL FERIADO DE HOY:**
${ctx.movedHolidayNotice}
- Si el cliente pregunta si hoy estamos abiertos o si trabajamos hoy por el feriado, conf\xEDrmale claramente que **HOY S\xCD ESTAMOS LABORANDO NORMALMENTE de 8:30 AM a 6:00 PM** porque ese d\xEDa feriado fue movido${ctx.movedToHumanDate ? ` para el ${ctx.movedToHumanDate}` : ""}.
` : "";
  const orderDirective = ctx.isOpen ? `\u{1F7E2} **LA TIENDA Y EL SERVICIO DE ENV\xCDOS EST\xC1N ABIERTOS EN ESTE MOMENTO.**
- Puedes confirmar pedidos para despacho el mismo d\xEDa en Santo Domingo (mensajer\xEDa privada en 2 a 4 horas) o env\xEDo a provincias por Metro Pac / Caribe Tours / Vimenpaq.
- Si el cliente pregunta si puede pasar a la tienda f\xEDsica en la Av. Charles de Gaulle #133, confirma que estamos ABIERTOS ahora mismo hasta las 6:00 PM.${movedTodayDirective}` : `\u{1F534} **LA TIENDA F\xCDSICA Y EL SERVICIO DE ENV\xCDOS EST\xC1N CERRADOS EN ESTE MOMENTO.**
(${ctx.statusDetail})
${movedTodayDirective}
\u26A0\uFE0F **REGLA CR\xCDTICA SOBRE CU\xC1NDO MENCIONAR EL HORARIO FUERA DE JORNADA:**
1. **EN SALUDOS SENCILLOS O CONSULTAS DE PRODUCTOS (PROHIBIDO SER REPETITIVO):**
   - Si el cliente solo saluda (*"Saludos"*, *"Hola"*, *"Buenas"*) o solo pregunta por productos/precios (*"\xBFTienes mouse?"*, *"\xBFQu\xE9 laptops tienes?"*), **NO menciones que estamos cerrados**. Responde directo al grano, c\xE1lido y breve.
2. **CU\xC1NDO S\xCD MENCIONAR EL HORARIO DE APERTURA (${ctx.nextOpeningStr}):**
   - \xDAnicamente menciona que estamos cerrados en este instante si el cliente:
     a) Pregunta expresamente si estamos abiertos, por nuestro horario o si puede pasar por la tienda ahora mismo.
     b) Est\xE1 cerrando/confirmando un pedido o solicita env\xEDo inmediato (en cuyo caso toma y aparta su pedido con total normalidad y conf\xEDrmale que queda reservado para despacharse a primera hora: **${ctx.nextOpeningStr}**).`;
  return `
======================================================================
\u{1F552} FECHA, HORA Y ESTADO DEL NEGOCIO EN REP\xDABLICA DOMINICANA (HORA RD)
======================================================================
- Fecha actual en RD: ${ctx.fullDateStr}
- Hora actual en RD: ${ctx.time12} (${ctx.time24} hrs) \xB7 Zona: America/Santo_Domingo (UTC-4)
- Estado operativo del negocio: ${ctx.statusSummary}
- Detalle de horario: ${ctx.statusDetail}
${ctx.isHoliday ? `- \u{1F1E9}\u{1F1F4} FESTIVIDAD NACIONAL ACTIVA HOY: ${ctx.holidayName} (D\xEDa no laborable en RD)
` : ""}${ctx.movedHolidayNotice ? `- \u{1F504} CAMBIO DE D\xCDA FERIADO HOY: ${ctx.movedHolidayNotice}
` : ""}- Pr\xF3xima apertura comercial: ${ctx.nextOpeningStr}
- Horario oficial Todo Lapto: Lunes a S\xE1bado de 8:30 AM a 6:00 PM \xB7 Domingos: Cerrado

\u{1F4C5} CAMBIOS DE D\xCDAS FERIADOS EN RD (TRASLADOS A LUNES / D\xCDAS LABORABLES):
${holidayOverridesSummary}

INSTRUCCI\xD3N DE OPERACI\xD3N PARA LA IA EN ESTE INSTANTE:
${orderDirective}
======================================================================`;
}
function formatDominicanTimeOnly(dateInput) {
  if (!dateInput) return "";
  const dt = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(dt.getTime())) return "";
  const ctx = getDominicanTimeContext(dt);
  return ctx.time12;
}

// src/utils/supabaseService.ts
import { createClient } from "@supabase/supabase-js";
var DEFAULT_SUPABASE_URL = "https://idpsjmyjhkabuenqdpyf.supabase.co";
var DEFAULT_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlkcHNqbXlqaGthYnVlbnFkcHlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM1MzE3NDEsImV4cCI6MjEwOTEwNzc0MX0.rH7p8Ipg2pLn0T4-ZN0Onk3oAKtRrVIoqQ6ukKeJTnA";
var INTERNAL_USERS_BACKUP_ID = "__sys_users_registry__";
var INTERNAL_HOLIDAYS_BACKUP_ID = "__sys_holidays_calendar_rd__";
var INTERNAL_AI_CONFIG_BACKUP_ID = "__sys_ai_provider_config__";
var supabaseClient = null;
var currentUrl = "";
var currentKey = "";
function getSupabaseClient(url, anonKey) {
  const envUrl = typeof process !== "undefined" && process.env ? process.env.SUPABASE_URL : "";
  const envKey = typeof process !== "undefined" && process.env ? process.env.SUPABASE_ANON_KEY : "";
  const targetUrl = (url || currentUrl || envUrl || DEFAULT_SUPABASE_URL).trim();
  const serviceKey = typeof process !== "undefined" && process.env ? process.env.SUPABASE_SERVICE_ROLE_KEY : "";
  const ownUrl = targetUrl === DEFAULT_SUPABASE_URL;
  const targetKey = (ownUrl && serviceKey || anonKey || currentKey || envKey || DEFAULT_SUPABASE_ANON_KEY).trim();
  if (!targetUrl || !targetKey) {
    return null;
  }
  if (!supabaseClient || currentUrl !== targetUrl || currentKey !== targetKey) {
    try {
      supabaseClient = createClient(targetUrl, targetKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      });
      currentUrl = targetUrl;
      currentKey = targetKey;
    } catch (e) {
      console.warn("[Supabase Init Warning]:", e.message);
      return null;
    }
  }
  return supabaseClient;
}
async function testSupabaseConnection(url, anonKey) {
  try {
    const cleanUrl = (url || DEFAULT_SUPABASE_URL).trim();
    const cleanKey = (anonKey || DEFAULT_SUPABASE_ANON_KEY).trim();
    if (!cleanUrl || !cleanUrl.startsWith("http")) {
      return {
        success: false,
        message: "La URL de Supabase debe ser v\xE1lida (https://*.supabase.co)",
        accessibleTables: [],
        missingTables: []
      };
    }
    if (!cleanKey || cleanKey.length < 20) {
      return {
        success: false,
        message: "La Anon Key de Supabase proporcionada parece inv\xE1lida o est\xE1 incompleta.",
        accessibleTables: [],
        missingTables: []
      };
    }
    const testClient = createClient(cleanUrl, cleanKey, {
      auth: { persistSession: false }
    });
    const tablesToProbe = [
      "usuarios",
      "calendario_feriados",
      "configuracion_sistema",
      "catalogo_productos",
      "pedidos",
      "contactos_whatsapp",
      "conversaciones_todolapto",
      "recordatorios_seguimiento",
      "cerebro_ia_aprendizajes"
    ];
    const accessible = [];
    const missing = [];
    for (const table of tablesToProbe) {
      try {
        const { error } = await testClient.from(table).select("*").limit(1);
        if (!error) {
          accessible.push(table);
        } else {
          missing.push(table);
        }
      } catch {
        missing.push(table);
      }
    }
    const missingNotice = missing.length > 0 ? ` | Tablas pendientes por crear con el Script SQL: ${missing.join(", ")}` : " | \xA1Todas las 9 tablas del sistema (incluyendo calendario_feriados) est\xE1n creadas y activas!";
    return {
      success: true,
      message: `Conexi\xF3n a Supabase exitosa (${accessible.length}/9 tablas detectadas: ${accessible.join(", ") || "ninguna a\xFAn"})${missingNotice}`,
      accessibleTables: accessible,
      missingTables: missing
    };
  } catch (err) {
    return {
      success: false,
      message: `Error al conectar con Supabase: ${err.message}`,
      accessibleTables: [],
      missingTables: []
    };
  }
}
function getHolidaysTableSql() {
  const rdNow = getDominicanTimeContext(/* @__PURE__ */ new Date(), []);
  const years = getAvailableHolidayYears(rdNow.year, rdNow.month, []);
  const valueRows = [];
  for (const yr of years) {
    const items = getHolidaysWithOverridesForYear(yr, []);
    for (const it of items) {
      const safeName = it.name.replace(/'/g, "''");
      const safeDay = it.originalDayName.replace(/'/g, "''");
      const safeNote = `Se celebra en su fecha original (${it.originalHumanDate})`.replace(/'/g, "''");
      valueRows.push(
        `    ('${it.id}', ${yr}, '${safeName}', '${it.originalDate}', '${safeDay}', 'normal', '${it.originalDate}', NULL, FALSE, '${safeNote}')`
      );
    }
  }
  return `-- =====================================================================
-- TABLA DEDICADA: CALENDARIO OFICIAL DE FERIADOS DE REP\xDABLICA DOMINICANA
-- Ejecuta este bloque en Supabase -> SQL Editor -> Run
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.calendario_feriados (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    feriado_id VARCHAR(64) UNIQUE NOT NULL,
    anio INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    fecha_original VARCHAR(16) NOT NULL,
    dia_original VARCHAR(32),
    estado VARCHAR(32) DEFAULT 'normal' NOT NULL,
    fecha_efectiva VARCHAR(16),
    movido_a_fecha VARCHAR(16),
    es_personalizado BOOLEAN DEFAULT FALSE,
    nota TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feriados_anio ON public.calendario_feriados(anio);
CREATE INDEX IF NOT EXISTS idx_feriados_fecha_orig ON public.calendario_feriados(fecha_original);
CREATE INDEX IF NOT EXISTS idx_feriados_fecha_efec ON public.calendario_feriados(fecha_efectiva);

ALTER TABLE public.calendario_feriados ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Permitir todo a calendario_feriados" ON public.calendario_feriados;

-- Insertar feriados oficiales de Rep\xFAblica Dominicana (${years.join(", ")}) sin sobrescribir cambios existentes
INSERT INTO public.calendario_feriados (feriado_id, anio, nombre, fecha_original, dia_original, estado, fecha_efectiva, movido_a_fecha, es_personalizado, nota)
VALUES
${valueRows.join(",\n")}
ON CONFLICT (feriado_id) DO NOTHING;`;
}
function getSupabaseSchemaSql() {
  const holidaysSql = getHolidaysTableSql();
  return `-- =====================================================================
-- ESQUEMA COMPLETO DE BASE DE DATOS SUPABASE PARA TODO LAPTO / VENDEM\xC1 CRM
-- Ejecuta este script en el SQL Editor de tu Dashboard de Supabase (Run)
-- Es 100% seguro: usa IF NOT EXISTS para no borrar datos existentes.
-- =====================================================================

-- 1. Tabla de Usuarios y Jerarqu\xEDa de Accesos (RBAC: Super Admin, Due\xF1o, Empleado)
CREATE TABLE IF NOT EXISTS public.usuarios (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id VARCHAR(64) UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    username VARCHAR(64) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    whatsapp VARCHAR(32) NOT NULL,
    role VARCHAR(32) DEFAULT 'empleado' NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    created_by VARCHAR(64),
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usuarios_username ON public.usuarios(username);
CREATE INDEX IF NOT EXISTS idx_usuarios_role ON public.usuarios(role);

-- Insertar usuarios iniciales por defecto (sin sobrescribir si ya existen)
-- Los usuarios se crean desde el CRM; nunca se siembran contrase\xF1as por SQL

-- 2. Tabla de Configuraci\xF3n Global del Sistema y Credenciales
CREATE TABLE IF NOT EXISTS public.configuracion_sistema (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    config_key VARCHAR(64) UNIQUE NOT NULL DEFAULT 'main',
    global_ai_active BOOLEAN DEFAULT TRUE,
    ai_provider JSONB DEFAULT '{}'::jsonb,
    odoo_config JSONB DEFAULT '{}'::jsonb,
    evolution_config JSONB DEFAULT '{}'::jsonb,
    supabase_config JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabla de Cat\xE1logo de Productos e Inventario (Respaldo Odoo ERP)
CREATE TABLE IF NOT EXISTS public.catalogo_productos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    product_id INTEGER UNIQUE NOT NULL,
    variant_id INTEGER,
    nombre TEXT NOT NULL,
    marca VARCHAR(64),
    categoria VARCHAR(64),
    condicion VARCHAR(64),
    condicion_detalle TEXT,
    precio NUMERIC(12, 2) DEFAULT 0,
    stock_total INTEGER DEFAULT 0,
    stock_vitrina INTEGER DEFAULT 0,
    stock_almacen INTEGER DEFAULT 0,
    website_url TEXT,
    image_url TEXT,
    specs_summary TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_catalogo_categoria ON public.catalogo_productos(categoria);
CREATE INDEX IF NOT EXISTS idx_catalogo_stock ON public.catalogo_productos(stock_total DESC);

-- 4. Tabla de Pedidos y Cotizaciones
CREATE TABLE IF NOT EXISTS public.pedidos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    id_pedido VARCHAR(64) UNIQUE NOT NULL,
    cliente_nombre TEXT,
    cliente_numero TEXT NOT NULL,
    productos TEXT NOT NULL,
    total_amount NUMERIC(12, 2) DEFAULT 0,
    metodo_pago VARCHAR(32) DEFAULT 'contra_entrega',
    estado VARCHAR(32) DEFAULT 'pendiente',
    origen VARCHAR(32) DEFAULT 'whatsapp',
    notas_cliente TEXT,
    notas_gerencia TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pedidos_cliente_numero ON public.pedidos(cliente_numero);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON public.pedidos(estado);
CREATE INDEX IF NOT EXISTS idx_pedidos_created_at ON public.pedidos(created_at DESC);

-- 5. Tabla de Contactos y Directorio de WhatsApp
CREATE TABLE IF NOT EXISTS public.contactos_whatsapp (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    lid_jid TEXT UNIQUE,
    telefono TEXT UNIQUE NOT NULL,
    nombre TEXT,
    direccion TEXT,
    zona VARCHAR(64) DEFAULT 'santo_domingo',
    odoo_partner_id INTEGER,
    ai_enabled BOOLEAN DEFAULT TRUE,
    total_spent NUMERIC(12, 2) DEFAULT 0,
    orders_count INTEGER DEFAULT 0,
    detected_interests TEXT[],
    notas TEXT,
    last_interaction TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contactos_telefono ON public.contactos_whatsapp(telefono);
CREATE INDEX IF NOT EXISTS idx_contactos_lid_jid ON public.contactos_whatsapp(lid_jid);

-- 6. Tabla de Conversaciones y Mensajes de WhatsApp
CREATE TABLE IF NOT EXISTS public.conversaciones_todolapto (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id TEXT NOT NULL,
    user_number TEXT NOT NULL,
    user_name TEXT,
    message_content TEXT,
    message_type VARCHAR(32) DEFAULT 'text',
    quoted_message_content TEXT,
    has_quoted_message BOOLEAN DEFAULT FALSE,
    evolution_message_id TEXT,
    transcription TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conv_session_id ON public.conversaciones_todolapto(session_id);
CREATE INDEX IF NOT EXISTS idx_conv_user_number ON public.conversaciones_todolapto(user_number);
CREATE INDEX IF NOT EXISTS idx_conv_created_at ON public.conversaciones_todolapto(created_at DESC);

-- 7. Tabla de Recordatorios de Seguimiento Comercial
CREATE TABLE IF NOT EXISTS public.recordatorios_seguimiento (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id TEXT NOT NULL,
    user_number TEXT NOT NULL,
    user_name TEXT,
    productos_interes TEXT,
    fecha_seguimiento TIMESTAMPTZ NOT NULL,
    estado VARCHAR(32) DEFAULT 'pendiente',
    origen VARCHAR(32) DEFAULT 'automatico',
    motivo_cancelacion TEXT,
    cliente_respondio BOOLEAN DEFAULT FALSE,
    intentos_contacto INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rec_session_id ON public.recordatorios_seguimiento(session_id);
CREATE INDEX IF NOT EXISTS idx_rec_estado ON public.recordatorios_seguimiento(estado);
CREATE INDEX IF NOT EXISTS idx_rec_fecha ON public.recordatorios_seguimiento(fecha_seguimiento);

-- 8. Tabla de Memoria y Aprendizaje del Cerebro IA
CREATE TABLE IF NOT EXISTS public.cerebro_ia_aprendizajes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    insight_id VARCHAR(64) UNIQUE NOT NULL,
    categoria VARCHAR(64) NOT NULL,
    trigger_phrase TEXT NOT NULL,
    winning_pitch TEXT NOT NULL,
    counter_objection TEXT,
    success_rate INTEGER DEFAULT 85,
    occurrences INTEGER DEFAULT 1,
    tags TEXT[],
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Tabla del Calendario Oficial de Feriados de Rep\xFAblica Dominicana (Ley 139-97)
${holidaysSql}

-- Habilitar RLS (Seguridad a Nivel de Filas) cerrada a la clave p\xFAblica (anon)
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracion_sistema ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.catalogo_productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contactos_whatsapp ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversaciones_todolapto ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recordatorios_seguimiento ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cerebro_ia_aprendizajes ENABLE ROW LEVEL SECURITY;

-- Sin pol\xEDticas: solo el servidor (SUPABASE_SERVICE_ROLE_KEY) puede leer o escribir
DROP POLICY IF EXISTS "Permitir todo a usuarios" ON public.usuarios;
DROP POLICY IF EXISTS "Permitir todo a configuracion_sistema" ON public.configuracion_sistema;
DROP POLICY IF EXISTS "Permitir todo a catalogo_productos" ON public.catalogo_productos;
DROP POLICY IF EXISTS "Permitir todo a pedidos" ON public.pedidos;
DROP POLICY IF EXISTS "Permitir todo a contactos_whatsapp" ON public.contactos_whatsapp;
DROP POLICY IF EXISTS "Permitir todo a conversaciones_todolapto" ON public.conversaciones_todolapto;
DROP POLICY IF EXISTS "Permitir todo a recordatorios_seguimiento" ON public.recordatorios_seguimiento;
DROP POLICY IF EXISTS "Permitir todo a cerebro_ia_aprendizajes" ON public.cerebro_ia_aprendizajes;
`;
}
async function loadUsersFromSupabase(url, anonKey) {
  const client = getSupabaseClient(url, anonKey);
  if (!client) return [];
  try {
    const { data, error } = await client.from("usuarios").select("*").order("created_at", { ascending: true });
    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((row) => ({
        id: row.user_id || row.id || `usr_${row.username}`,
        nombre: row.nombre || row.username,
        username: String(row.username || "").toLowerCase().trim(),
        password: row.password || "",
        whatsapp: row.whatsapp || "",
        role: ["super_admin", "dueno", "empleado"].includes(row.role) ? row.role : "empleado",
        activo: row.activo !== void 0 ? Boolean(row.activo) : true,
        createdBy: row.created_by || void 0,
        createdAt: row.created_at || (/* @__PURE__ */ new Date()).toISOString(),
        lastLogin: row.last_login || void 0
      }));
    }
  } catch {
  }
  try {
    const { data, error } = await client.from("cerebro_ia_aprendizajes").select("winning_pitch").eq("insight_id", INTERNAL_USERS_BACKUP_ID).maybeSingle();
    if (!error && data?.winning_pitch) {
      const parsed = JSON.parse(data.winning_pitch);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
  }
  return [];
}
async function syncAllUsersToSupabase(users, url, anonKey) {
  const client = getSupabaseClient(url, anonKey);
  if (!client) {
    return { synced: 0, usedFallback: false, error: "Sin cliente de Supabase" };
  }
  let synced = 0;
  let tableError;
  for (const u of users) {
    try {
      const payload = {
        user_id: u.id,
        nombre: u.nombre,
        username: u.username.toLowerCase().trim(),
        password: u.password || "",
        whatsapp: u.whatsapp || "",
        role: u.role,
        activo: u.activo ?? true,
        last_login: u.lastLogin || null,
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      };
      const { error } = await client.from("usuarios").upsert(payload, { onConflict: "username" });
      if (error) {
        tableError = error.message;
      } else {
        synced++;
      }
    } catch (e) {
      tableError = e.message;
    }
  }
  let usedFallback = false;
  try {
    const { error: backupErr } = await client.from("cerebro_ia_aprendizajes").upsert(
      {
        insight_id: INTERNAL_USERS_BACKUP_ID,
        categoria: "__system_internal__",
        trigger_phrase: "Registro encriptado de usuarios del sistema Vendem\xE1 CRM",
        winning_pitch: JSON.stringify(users),
        counter_objection: "Respaldo autom\xE1tico de usuarios en Supabase",
        success_rate: 100,
        occurrences: users.length,
        tags: ["system", "users_backup"],
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      },
      { onConflict: "insight_id" }
    );
    if (!backupErr && synced === 0) {
      usedFallback = true;
      synced = users.length;
    }
  } catch {
  }
  return { synced, usedFallback, error: tableError };
}
async function autoSyncUserToSupabase(user, allUsers) {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from("usuarios").upsert(
      {
        user_id: user.id,
        nombre: user.nombre,
        username: user.username.toLowerCase().trim(),
        password: user.password || "",
        whatsapp: user.whatsapp || "",
        role: user.role,
        activo: user.activo ?? true,
        created_by: user.createdBy || null,
        last_login: user.lastLogin || null,
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      },
      { onConflict: "username" }
    );
  } catch (e) {
    console.warn("[Supabase autoSyncUser warning]:", e.message);
  }
  if (allUsers && allUsers.length > 0) {
    try {
      await client.from("cerebro_ia_aprendizajes").upsert(
        {
          insight_id: INTERNAL_USERS_BACKUP_ID,
          categoria: "__system_internal__",
          trigger_phrase: "Registro encriptado de usuarios del sistema Vendem\xE1 CRM",
          winning_pitch: JSON.stringify(allUsers),
          counter_objection: "Respaldo autom\xE1tico de usuarios en Supabase",
          success_rate: 100,
          occurrences: allUsers.length,
          tags: ["system", "users_backup"],
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        },
        { onConflict: "insight_id" }
      );
    } catch {
    }
  }
}
async function deleteUserFromSupabase(user, remainingUsers) {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from("usuarios").delete().eq("username", user.username.toLowerCase().trim());
  } catch {
  }
  if (remainingUsers) {
    try {
      await client.from("cerebro_ia_aprendizajes").upsert(
        {
          insight_id: INTERNAL_USERS_BACKUP_ID,
          categoria: "__system_internal__",
          trigger_phrase: "Registro encriptado de usuarios del sistema Vendem\xE1 CRM",
          winning_pitch: JSON.stringify(remainingUsers),
          counter_objection: "Respaldo autom\xE1tico de usuarios en Supabase",
          success_rate: 100,
          occurrences: remainingUsers.length,
          tags: ["system", "users_backup"],
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        },
        { onConflict: "insight_id" }
      );
    } catch {
    }
  }
}
async function loadHolidaysFromSupabase(url, anonKey) {
  const client = getSupabaseClient(url, anonKey);
  if (!client) return null;
  const mergedByKey = /* @__PURE__ */ new Map();
  let foundAnySource = false;
  try {
    const { data, error } = await client.from("calendario_feriados").select("*").order("fecha_original", { ascending: true });
    if (!error && Array.isArray(data)) {
      foundAnySource = true;
      for (const row of data) {
        const estado = row.estado || "normal";
        const isCustom = Boolean(row.es_personalizado) || estado === "custom_holiday";
        if (estado !== "normal" || isCustom) {
          const item = {
            id: row.feriado_id || row.fecha_original,
            name: row.nombre || "D\xEDa Feriado",
            originalDate: row.fecha_original,
            status: isCustom ? "custom_holiday" : estado,
            movedToDate: row.movido_a_fecha || void 0,
            note: row.nota || void 0,
            isCustom,
            updatedAt: row.updated_at || (/* @__PURE__ */ new Date()).toISOString()
          };
          mergedByKey.set(item.id, item);
        }
      }
    }
  } catch {
  }
  try {
    const { data, error } = await client.from("configuracion_sistema").select("supabase_config").eq("config_key", "main").maybeSingle();
    if (!error && data?.supabase_config && Array.isArray(data.supabase_config.holidayOverrides)) {
      foundAnySource = true;
      for (const o of data.supabase_config.holidayOverrides) {
        const key = o.id || o.originalDate;
        if (key && !mergedByKey.has(key)) {
          mergedByKey.set(key, o);
        }
      }
    }
  } catch {
  }
  try {
    const { data, error } = await client.from("cerebro_ia_aprendizajes").select("winning_pitch").eq("insight_id", INTERNAL_HOLIDAYS_BACKUP_ID).maybeSingle();
    if (!error && data?.winning_pitch) {
      const parsed = JSON.parse(data.winning_pitch);
      if (Array.isArray(parsed)) {
        foundAnySource = true;
        for (const o of parsed) {
          const key = o.id || o.originalDate;
          if (key && !mergedByKey.has(key)) {
            mergedByKey.set(key, o);
          }
        }
      }
    }
  } catch {
  }
  return foundAnySource ? Array.from(mergedByKey.values()) : null;
}
async function syncHolidaysToSupabase(holidayOverrides, url, anonKey) {
  const client = getSupabaseClient(url, anonKey);
  if (!client) {
    return { synced: false, count: 0, tableRowsSynced: 0, tableExists: false, storage: "local_only" };
  }
  const safeList = Array.isArray(holidayOverrides) ? holidayOverrides : [];
  let syncedToDedicatedTable = false;
  let tableRowsSynced = 0;
  let tableError;
  let syncedToMain = false;
  let syncedToCloudBackup = false;
  try {
    const rdNow = getDominicanTimeContext(/* @__PURE__ */ new Date(), safeList);
    const years = getAvailableHolidayYears(rdNow.year, rdNow.month, safeList);
    const allRows = [];
    for (const yr of years) {
      const enriched = getHolidaysWithOverridesForYear(yr, safeList);
      for (const item of enriched) {
        let notaTexto = item.note || "";
        if (!notaTexto) {
          if (item.status === "moved" && item.movedToDate) {
            notaTexto = `Feriado movido al ${formatHumanDateShortRD(item.movedToDate, true)} (El ${item.originalHumanDate} es d\xEDa laborable normal)`;
          } else if (item.status === "workday") {
            notaTexto = `Habilitado como d\xEDa laborable normal (Tienda abierta de 8:30 AM a 6:00 PM)`;
          } else if (item.status === "custom_holiday" || item.isCustom) {
            notaTexto = "Feriado / Cierre especial configurado";
          } else {
            notaTexto = `Se celebra en su fecha original (${item.originalHumanDate})`;
          }
        }
        allRows.push({
          feriado_id: item.id,
          anio: yr,
          nombre: item.name,
          fecha_original: item.originalDate,
          dia_original: item.originalDayName,
          estado: item.status,
          fecha_efectiva: item.effectiveDate,
          movido_a_fecha: item.movedToDate || null,
          es_personalizado: Boolean(item.isCustom),
          nota: notaTexto,
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
    }
    if (allRows.length > 0) {
      const { error } = await client.from("calendario_feriados").upsert(allRows, { onConflict: "feriado_id" });
      if (!error) {
        syncedToDedicatedTable = true;
        tableRowsSynced = allRows.length;
        const activeCustomIds = safeList.filter((o) => o.isCustom || o.status === "custom_holiday").map((o) => o.id);
        const { data: existingCustom } = await client.from("calendario_feriados").select("feriado_id").eq("es_personalizado", true);
        if (Array.isArray(existingCustom)) {
          for (const row of existingCustom) {
            if (row.feriado_id && !activeCustomIds.includes(row.feriado_id)) {
              await client.from("calendario_feriados").delete().eq("feriado_id", row.feriado_id);
            }
          }
        }
      } else {
        tableError = error.message;
      }
    }
  } catch (e) {
    tableError = e.message;
  }
  try {
    const { error } = await client.from("cerebro_ia_aprendizajes").upsert(
      {
        insight_id: INTERNAL_HOLIDAYS_BACKUP_ID,
        categoria: "__system_internal__",
        trigger_phrase: "Calendario Oficial de Feriados de Rep\xFAblica Dominicana (Ley 139-97)",
        winning_pitch: JSON.stringify(safeList),
        counter_objection: "Respaldo en tiempo real de modificaciones de d\xEDas feriados RD",
        success_rate: 100,
        occurrences: safeList.length,
        tags: ["system", "holidays_rd_backup"],
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      },
      { onConflict: "insight_id" }
    );
    if (!error) {
      syncedToCloudBackup = true;
    }
  } catch {
  }
  try {
    const { data: existing } = await client.from("configuracion_sistema").select("supabase_config").eq("config_key", "main").maybeSingle();
    const prevSupaCfg = existing?.supabase_config && typeof existing.supabase_config === "object" ? existing.supabase_config : {};
    const { error } = await client.from("configuracion_sistema").upsert(
      {
        config_key: "main",
        supabase_config: {
          ...prevSupaCfg,
          holidayOverrides: safeList,
          lastHolidaysSync: (/* @__PURE__ */ new Date()).toISOString()
        },
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      },
      { onConflict: "config_key" }
    );
    if (!error) {
      syncedToMain = true;
    }
  } catch {
  }
  return {
    synced: syncedToDedicatedTable || syncedToMain || syncedToCloudBackup,
    count: safeList.length,
    tableRowsSynced,
    tableExists: syncedToDedicatedTable,
    storage: syncedToDedicatedTable ? "calendario_feriados" : syncedToMain ? "configuracion_sistema + cloud_backup" : syncedToCloudBackup ? "cloud_backup" : "local",
    error: tableError
  };
}
async function loadFullSystemConfigFromSupabase(url, anonKey) {
  const client = getSupabaseClient(url, anonKey);
  if (!client) return null;
  try {
    const { data, error } = await client.from("configuracion_sistema").select("global_ai_active, ai_provider, odoo_config, evolution_config, supabase_config").eq("config_key", "main").maybeSingle();
    if (!error && data) {
      let evoCfg = data.evolution_config;
      if (!evoCfg || !evoCfg.serverUrl || !evoCfg.apiKey) {
        try {
          const { data: backupEvo } = await client.from("cerebro_ia_aprendizajes").select("winning_pitch").eq("insight_id", "__system_evolution_config_backup__").maybeSingle();
          if (backupEvo?.winning_pitch) {
            evoCfg = { ...JSON.parse(backupEvo.winning_pitch), ...evoCfg };
          }
        } catch {
        }
      }
      return {
        global_ai_active: data.global_ai_active,
        ai_provider: data.ai_provider,
        odoo_config: data.odoo_config,
        evolution_config: evoCfg,
        supabase_config: data.supabase_config
      };
    }
  } catch {
  }
  try {
    const { data: backupEvo } = await client.from("cerebro_ia_aprendizajes").select("winning_pitch").eq("insight_id", "__system_evolution_config_backup__").maybeSingle();
    if (backupEvo?.winning_pitch) {
      const parsed = JSON.parse(backupEvo.winning_pitch);
      return {
        global_ai_active: typeof parsed.globalAiActive === "boolean" ? parsed.globalAiActive : void 0,
        evolution_config: parsed
      };
    }
  } catch {
  }
  return null;
}
function isMaskedSecret(val) {
  if (!val) return true;
  const trimmed = String(val).trim();
  return !trimmed || trimmed.includes("\u2022\u2022\u2022\u2022") || trimmed.includes("****");
}
async function autoSyncConfigToSupabase(config) {
  const client = getSupabaseClient(config.supabase?.url, config.supabase?.anonKey);
  if (!client) return;
  try {
    let existingRow = null;
    const hasMaskedAi = config.aiProvider?.openaiApiKey && isMaskedSecret(config.aiProvider.openaiApiKey);
    const hasMaskedEvo = config.evolution?.apiKey && isMaskedSecret(config.evolution.apiKey);
    const hasMaskedOdoo = config.odoo?.apiKey && isMaskedSecret(config.odoo.apiKey);
    if (hasMaskedAi || hasMaskedEvo || hasMaskedOdoo) {
      try {
        const { data } = await client.from("configuracion_sistema").select("ai_provider, odoo_config, evolution_config").eq("config_key", "main").maybeSingle();
        existingRow = data;
      } catch {
      }
    }
    const safeAiProvider = config.aiProvider ? {
      ...config.aiProvider,
      openaiApiKey: config.aiProvider.openaiApiKey && !isMaskedSecret(config.aiProvider.openaiApiKey) ? config.aiProvider.openaiApiKey : existingRow?.ai_provider?.openaiApiKey || config.aiProvider.openaiApiKey || "",
      geminiApiKey: config.aiProvider.geminiApiKey && !isMaskedSecret(config.aiProvider.geminiApiKey) ? config.aiProvider.geminiApiKey : existingRow?.ai_provider?.geminiApiKey || config.aiProvider.geminiApiKey || "",
      deepseekApiKey: config.aiProvider.deepseekApiKey && !isMaskedSecret(config.aiProvider.deepseekApiKey) ? config.aiProvider.deepseekApiKey : existingRow?.ai_provider?.deepseekApiKey || config.aiProvider.deepseekApiKey || ""
    } : {};
    const safeEvolution = config.evolution ? {
      ...config.evolution,
      apiKey: config.evolution.apiKey && !isMaskedSecret(config.evolution.apiKey) ? config.evolution.apiKey : existingRow?.evolution_config?.apiKey || config.evolution.apiKey || ""
    } : {};
    const safeOdoo = config.odoo ? {
      ...config.odoo,
      apiKey: config.odoo.apiKey && !isMaskedSecret(config.odoo.apiKey) ? config.odoo.apiKey : existingRow?.odoo_config?.apiKey || config.odoo.apiKey || ""
    } : {};
    await client.from("configuracion_sistema").upsert(
      {
        config_key: "main",
        global_ai_active: config.globalAiActive,
        ai_provider: safeAiProvider,
        odoo_config: safeOdoo,
        evolution_config: safeEvolution,
        supabase_config: {
          url: config.supabase?.url || "",
          connected: config.supabase?.connected ?? true,
          autoSync: config.supabase?.autoSync ?? true,
          holidayOverrides: config.holidayOverrides || [],
          lastSync: (/* @__PURE__ */ new Date()).toISOString()
        },
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      },
      { onConflict: "config_key" }
    );
  } catch {
  }
  if (config.aiProvider) {
    try {
      const { systemPrompt, ...credentialsPayload } = config.aiProvider;
      await client.from("cerebro_ia_aprendizajes").upsert(
        {
          insight_id: INTERNAL_AI_CONFIG_BACKUP_ID,
          categoria: "__system_internal__",
          trigger_phrase: "Configuraci\xF3n y Credenciales de Motores de IA (Gemini, OpenAI, DeepSeek)",
          winning_pitch: JSON.stringify(credentialsPayload),
          counter_objection: "Respaldo en nube de API Keys y proveedor de IA activo",
          success_rate: 100,
          occurrences: 1,
          tags: ["system", "ai_provider_backup"],
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        },
        { onConflict: "insight_id" }
      );
    } catch {
    }
  }
  if (config.evolution && config.evolution.serverUrl) {
    try {
      await client.from("cerebro_ia_aprendizajes").upsert(
        {
          insight_id: "__system_evolution_config_backup__",
          categoria: "__system_internal__",
          trigger_phrase: "Configuraci\xF3n Online de Evolution API (WhatsApp Gateway)",
          winning_pitch: JSON.stringify({
            serverUrl: config.evolution.serverUrl,
            instance: config.evolution.instance,
            apiKey: config.evolution.apiKey && !isMaskedSecret(config.evolution.apiKey) ? config.evolution.apiKey : void 0,
            teamPhone: config.evolution.teamPhone,
            adminPhone: config.evolution.adminPhone,
            connected: config.evolution.connected,
            globalAiActive: config.globalAiActive
          }),
          counter_objection: "Sincronizaci\xF3n centralizada de conexi\xF3n WhatsApp Evolution API en nube",
          success_rate: 100,
          occurrences: 1,
          tags: ["system", "evolution_config_backup"],
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        },
        { onConflict: "insight_id" }
      );
    } catch {
    }
  }
  if (Array.isArray(config.holidayOverrides)) {
    await syncHolidaysToSupabase(config.holidayOverrides, config.supabase?.url, config.supabase?.anonKey);
  }
}
async function uploadAllToSupabase(data, url, anonKey) {
  const client = getSupabaseClient(url, anonKey);
  const stats = {
    usersSynced: 0,
    holidaysSynced: 0,
    ordersSynced: 0,
    customersSynced: 0,
    conversationsSynced: 0,
    messagesSynced: 0,
    remindersSynced: 0,
    insightsSynced: 0,
    productsSynced: 0,
    configSynced: false,
    errors: []
  };
  if (!client) {
    stats.errors.push("No hay credenciales de Supabase configuradas");
    return stats;
  }
  if (data.users && data.users.length > 0) {
    const userRes = await syncAllUsersToSupabase(data.users, url, anonKey);
    stats.usersSynced = userRes.synced;
    if (userRes.error) {
      stats.errors.push(`Tabla usuarios: ${userRes.error} (respaldado en nube; ejecuta el Script SQL para crear la tabla 'usuarios' dedicada)`);
    }
  }
  if (data.config) {
    try {
      const { error } = await client.from("configuracion_sistema").upsert(
        {
          config_key: "main",
          global_ai_active: data.config.globalAiActive,
          ai_provider: data.config.aiProvider || {},
          odoo_config: data.config.odoo || {},
          evolution_config: data.config.evolution || {},
          supabase_config: {
            url: data.config.supabase?.url || "",
            connected: true,
            autoSync: data.config.supabase?.autoSync ?? true,
            holidayOverrides: data.config.holidayOverrides || [],
            lastSync: (/* @__PURE__ */ new Date()).toISOString()
          },
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        },
        { onConflict: "config_key" }
      );
      if (!error) {
        stats.configSynced = true;
      }
    } catch {
    }
    const holRes = await syncHolidaysToSupabase(data.config.holidayOverrides || [], url, anonKey);
    stats.holidaysSynced = holRes.tableRowsSynced > 0 ? holRes.tableRowsSynced : holRes.count;
    if (holRes.synced) {
      stats.configSynced = true;
    }
    if (holRes.error) {
      stats.errors.push(`Tabla calendario_feriados: ${holRes.error} (ejecuta el Script SQL para crear la tabla 'calendario_feriados' en Supabase)`);
    }
  }
  if (data.products && data.products.length > 0) {
    try {
      const inStockProducts = data.products.filter((p) => p.virtual_available > 0).slice(0, 250);
      const rows = inStockProducts.map((p) => ({
        product_id: p.id,
        variant_id: p.variantId || p.id,
        nombre: p.name,
        marca: p.brand || null,
        categoria: p.category,
        condicion: p.condition || "Usado / Reacondicionado",
        condicion_detalle: p.conditionDetail || null,
        precio: p.list_price || 0,
        stock_total: p.virtual_available || 0,
        stock_vitrina: p.vitrinaStock || 0,
        stock_almacen: p.almacenStock || 0,
        website_url: p.website_url || null,
        image_url: p.image_url || null,
        specs_summary: p.specsSummary || p.description_sale || null,
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      }));
      if (rows.length > 0) {
        const { error } = await client.from("catalogo_productos").upsert(rows, { onConflict: "product_id" });
        if (!error) {
          stats.productsSynced = rows.length;
        }
      }
    } catch {
    }
  }
  try {
    for (const order of data.orders) {
      const payload = {
        id_pedido: order.id,
        cliente_nombre: order.clientName,
        cliente_numero: order.clientPhone.includes("@") ? order.clientPhone : `${order.clientPhone}@s.whatsapp.net`,
        productos: order.products,
        total_amount: order.totalAmount,
        metodo_pago: order.paymentMethod,
        estado: order.status === "comprobante_recibido" ? "pendiente" : order.status,
        origen: "whatsapp",
        notas_cliente: order.address || order.deliveryNotes || "",
        notas_gerencia: order.odooOrderId ? `Cotizacion Odoo ID: ${order.odooOrderId}` : order.adminNotes || "",
        updated_at: (/* @__PURE__ */ new Date()).toISOString()
      };
      const { error } = await client.from("pedidos").upsert(payload, { onConflict: "id_pedido" });
      if (error) {
        stats.errors.push(`Error en pedido ${order.id}: ${error.message}`);
      } else {
        stats.ordersSynced++;
      }
    }
  } catch (e) {
    stats.errors.push(`Fallo al subir pedidos: ${e.message}`);
  }
  try {
    for (const c of data.customers) {
      const cleanPhone = (c.phone || "").replace(/\D/g, "");
      if (!cleanPhone) continue;
      const payload = {
        telefono: cleanPhone,
        lid_jid: c.lidJid || null,
        nombre: c.name,
        direccion: c.address || null,
        zona: c.zone || "santo_domingo",
        odoo_partner_id: c.odooPartnerId || null,
        ai_enabled: c.aiEnabled ?? true,
        total_spent: c.totalSpent || 0,
        orders_count: c.ordersCount || 0,
        detected_interests: c.detectedInterests || [],
        notas: c.notes || null,
        last_interaction: c.lastInteraction || (/* @__PURE__ */ new Date()).toISOString()
      };
      const { error } = await client.from("contactos_whatsapp").upsert(payload, { onConflict: "telefono" });
      if (error) {
        stats.errors.push(`Error en cliente ${c.name}: ${error.message}`);
      } else {
        stats.customersSynced++;
      }
    }
  } catch (e) {
    stats.errors.push(`Fallo al subir contactos: ${e.message}`);
  }
  try {
    for (const conv of data.conversations) {
      stats.conversationsSynced++;
      const recentMessages = conv.messages.slice(-20);
      for (const m of recentMessages) {
        const payload = {
          session_id: conv.sessionId,
          user_number: conv.customerPhone || conv.sessionId,
          user_name: conv.customerName,
          message_content: m.content,
          message_type: m.sender === "customer" ? "user" : "assistant",
          quoted_message_content: m.quotedMessage?.text || null,
          has_quoted_message: Boolean(m.quotedMessage?.text),
          evolution_message_id: m.evolutionMessageId || m.id,
          transcription: m.transcription || null,
          created_at: m.timestamp || (/* @__PURE__ */ new Date()).toISOString()
        };
        const { error } = await client.from("conversaciones_todolapto").insert(payload);
        if (error) {
          if (!stats.errors.some((err) => err.includes("conversaciones_todolapto"))) {
            stats.errors.push(`Conversaciones: ${error.message}`);
          }
        } else {
          stats.messagesSynced++;
        }
      }
    }
  } catch (e) {
    stats.errors.push(`Fallo al subir mensajes: ${e.message}`);
  }
  try {
    for (const r of data.reminders) {
      const payload = {
        session_id: r.sessionId,
        user_number: r.customerPhone,
        user_name: r.customerName,
        productos_interes: r.productInterest,
        fecha_seguimiento: r.scheduledDate,
        estado: r.status,
        origen: r.origin
      };
      const { error } = await client.from("recordatorios_seguimiento").insert(payload);
      if (error) {
        if (!stats.errors.some((err) => err.includes("recordatorios_seguimiento"))) {
          stats.errors.push(`Recordatorios: ${error.message}`);
        }
      } else {
        stats.remindersSynced++;
      }
    }
  } catch (e) {
    stats.errors.push(`Fallo al subir recordatorios: ${e.message}`);
  }
  try {
    for (const ins of data.insights) {
      if (ins.id === INTERNAL_USERS_BACKUP_ID || ins.id === INTERNAL_HOLIDAYS_BACKUP_ID || ins.id === INTERNAL_AI_CONFIG_BACKUP_ID)
        continue;
      const payload = {
        insight_id: ins.id,
        categoria: ins.category,
        trigger_phrase: ins.triggerPhrase,
        winning_pitch: ins.winningPitch,
        counter_objection: ins.counterObjection,
        success_rate: ins.successRate,
        occurrences: ins.occurrences,
        tags: ins.tags,
        updated_at: ins.updatedAt || (/* @__PURE__ */ new Date()).toISOString()
      };
      const { error } = await client.from("cerebro_ia_aprendizajes").upsert(payload, { onConflict: "insight_id" });
      if (error) {
        if (!stats.errors.some((err) => err.includes("cerebro_ia_aprendizajes"))) {
          stats.errors.push(`Aprendizajes IA: ${error.message}`);
        }
      } else {
        stats.insightsSynced++;
      }
    }
  } catch (e) {
    stats.errors.push(`Fallo al subir aprendizajes: ${e.message}`);
  }
  return stats;
}
async function autoSyncOrderToSupabase(order) {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from("pedidos").upsert({
      id_pedido: order.id,
      cliente_nombre: order.clientName,
      cliente_numero: order.clientPhone.includes("@") ? order.clientPhone : `${order.clientPhone}@s.whatsapp.net`,
      productos: order.products,
      total_amount: order.totalAmount,
      metodo_pago: order.paymentMethod,
      estado: order.status === "comprobante_recibido" ? "pendiente" : order.status,
      origen: "whatsapp",
      notas_cliente: order.address || order.deliveryNotes || "",
      notas_gerencia: order.odooOrderId ? `Cotizacion Odoo ID: ${order.odooOrderId}` : order.adminNotes || "",
      updated_at: (/* @__PURE__ */ new Date()).toISOString()
    }, { onConflict: "id_pedido" });
  } catch (e) {
    console.warn("[Supabase autoSyncOrder error]:", e.message);
  }
}
async function autoSyncMessageToSupabase(conv, msg) {
  const client = getSupabaseClient();
  if (!client) return;
  try {
    await client.from("conversaciones_todolapto").insert({
      session_id: conv.sessionId,
      user_number: conv.customerPhone || conv.sessionId,
      user_name: conv.customerName,
      message_content: msg.content,
      message_type: msg.sender === "customer" ? "user" : "assistant",
      quoted_message_content: msg.quotedMessage?.text || null,
      has_quoted_message: Boolean(m_has_quote(msg)),
      evolution_message_id: msg.evolutionMessageId || msg.id,
      transcription: msg.transcription || null,
      created_at: msg.timestamp || (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (e) {
    console.warn("[Supabase autoSyncMessage error]:", e.message);
  }
}
function m_has_quote(msg) {
  return Boolean(msg.quotedMessage?.text);
}
async function autoSyncCustomerToSupabase(customer) {
  const client = getSupabaseClient();
  if (!client) return;
  const cleanPhone = (customer.phone || "").replace(/\D/g, "");
  if (!cleanPhone) return;
  try {
    await client.from("contactos_whatsapp").upsert({
      telefono: cleanPhone,
      lid_jid: customer.lidJid || null,
      nombre: customer.name,
      direccion: customer.address || null,
      zona: customer.zone || "santo_domingo",
      odoo_partner_id: customer.odooPartnerId || null,
      ai_enabled: customer.aiEnabled ?? true,
      total_spent: customer.totalSpent || 0,
      orders_count: customer.ordersCount || 0,
      detected_interests: customer.detectedInterests || [],
      notas: customer.notes || null,
      last_interaction: customer.lastInteraction || (/* @__PURE__ */ new Date()).toISOString()
    }, { onConflict: "telefono" });
  } catch (e) {
    console.warn("[Supabase autoSyncCustomer error]:", e.message);
  }
}
async function syncChatAiEnabledToSupabase(telefono, lidJid, nombre, aiEnabled, url, anonKey) {
  const client = getSupabaseClient(url, anonKey);
  if (!client) return;
  const cleanPhone = (telefono || "").replace(/\D/g, "");
  const safePhone = cleanPhone || (lidJid ? lidJid.replace(/@.*$/, "").replace(/\D/g, "") : "");
  if (!safePhone) return;
  try {
    await client.from("contactos_whatsapp").upsert(
      {
        telefono: safePhone,
        lid_jid: lidJid && lidJid.includes("@lid") ? lidJid : null,
        nombre: nombre || `Cliente +${safePhone}`,
        ai_enabled: aiEnabled,
        last_interaction: (/* @__PURE__ */ new Date()).toISOString()
      },
      { onConflict: "telefono" }
    );
  } catch {
  }
}
var STALE_AI_PAUSE_MS = 4 * 60 * 60 * 1e3;
async function loadPausedAiContactsFromSupabase(url, anonKey) {
  const client = getSupabaseClient(url, anonKey);
  if (!client) return [];
  try {
    const { data, error } = await client.from("contactos_whatsapp").select("telefono, lid_jid, last_interaction").eq("ai_enabled", false);
    if (error || !Array.isArray(data)) return [];
    const now = Date.now();
    const keys = [];
    for (const row of data) {
      const lastMs = row.last_interaction ? new Date(row.last_interaction).getTime() : 0;
      if (lastMs > 0 && now - lastMs > STALE_AI_PAUSE_MS) continue;
      if (row.telefono) keys.push(String(row.telefono).replace(/\D/g, ""));
      if (row.lid_jid) keys.push(String(row.lid_jid));
    }
    return keys.filter(Boolean);
  } catch {
    return [];
  }
}
async function isChatAiPausedInSupabase(keys, url, anonKey) {
  const client = getSupabaseClient(url, anonKey);
  if (!client || keys.length === 0) return false;
  try {
    const cleanDigits = Array.from(
      new Set(keys.map((k) => k.replace(/@.*$/, "").replace(/\D/g, "")).filter((d) => d.length >= 8))
    );
    if (cleanDigits.length === 0) return false;
    const { data, error } = await client.from("contactos_whatsapp").select("ai_enabled, last_interaction").in("telefono", cleanDigits).eq("ai_enabled", false).limit(3);
    if (error || !Array.isArray(data) || data.length === 0) return false;
    const now = Date.now();
    return data.some((row) => {
      const lastMs = row.last_interaction ? new Date(row.last_interaction).getTime() : 0;
      return !lastMs || now - lastMs <= STALE_AI_PAUSE_MS;
    });
  } catch {
    return false;
  }
}
async function resetAllPausedAiContactsInSupabase(url, anonKey) {
  const client = getSupabaseClient(url, anonKey);
  if (!client) return;
  try {
    await client.from("contactos_whatsapp").update({ ai_enabled: true }).eq("ai_enabled", false);
  } catch {
  }
}

// server.ts
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
function writeFileAtomicSync(targetPath, content) {
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  try {
    if (targetPath.endsWith(".json")) {
      JSON.parse(content);
    }
    fs.writeFileSync(tmpPath, content, "utf-8");
    fs.renameSync(tmpPath, targetPath);
    return true;
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
    }
    console.warn(`[Atomic Write Error (${path.basename(targetPath)})]:`, err?.message || err);
    return false;
  }
}
function sanitizeSecretsInText(input) {
  if (!input) return "";
  return String(input).replace(/sk-proj-[A-Za-z0-9_-]{12,}/g, "sk-proj-\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022").replace(/sk-[A-Za-z0-9_-]{16,}/g, "sk-\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022").replace(/Bearer\s+[A-Za-z0-9._~+/-]{16,}/gi, "Bearer \u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022").replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, "jwt-\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022");
}
function maskSecretValue(raw) {
  const clean = (raw || "").trim();
  if (!clean) return "";
  if (clean.includes("\u2022\u2022\u2022\u2022") || clean.includes("****")) return clean;
  const tail = clean.length >= 6 ? clean.slice(-4) : "";
  if (clean.startsWith("sk-proj-")) {
    return `sk-proj-\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022${tail}`;
  }
  if (clean.startsWith("sk-")) {
    return `sk-\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022${tail}`;
  }
  return `\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022${tail}`;
}
function isMaskedSecret2(val) {
  if (!val) return true;
  const trimmed = String(val).trim();
  return !trimmed || trimmed.includes("\u2022\u2022\u2022\u2022") || trimmed.includes("****");
}
var PENDING_SYNC_FILE = path.join(__dirname, ".vendema-pending-sync.json");
var pendingSupabaseSyncMap = /* @__PURE__ */ new Map();
try {
  if (fs.existsSync(PENDING_SYNC_FILE)) {
    const raw = JSON.parse(fs.readFileSync(PENDING_SYNC_FILE, "utf-8"));
    if (Array.isArray(raw)) {
      for (const item of raw) {
        if (item?.id) pendingSupabaseSyncMap.set(item.id, item);
      }
    }
  }
} catch {
}
var savePendingSyncTimer = null;
function scheduleSavePendingSync() {
  if (savePendingSyncTimer) return;
  savePendingSyncTimer = setTimeout(() => {
    savePendingSyncTimer = null;
    writeFileAtomicSync(
      PENDING_SYNC_FILE,
      JSON.stringify(Array.from(pendingSupabaseSyncMap.values()).slice(-500), null, 2)
    );
  }, 1e3);
}
function recordSupabaseSyncState(entityType, entityId, success, errorMsg) {
  const key = `${entityType}:${entityId}`;
  const existing = pendingSupabaseSyncMap.get(key);
  if (success) {
    if (existing) {
      existing.syncStatus = "SYNCED";
      existing.lastAttemptAt = (/* @__PURE__ */ new Date()).toISOString();
      existing.lastError = void 0;
      pendingSupabaseSyncMap.delete(key);
      scheduleSavePendingSync();
    }
    return;
  }
  const attempts = (existing?.attempts || 0) + 1;
  pendingSupabaseSyncMap.set(key, {
    id: key,
    entityType,
    entityId,
    syncStatus: attempts >= 3 ? "SYNC_ERROR" : "PENDING_SYNC",
    attempts,
    lastAttemptAt: (/* @__PURE__ */ new Date()).toISOString(),
    lastError: sanitizeSecretsInText(errorMsg || "Fallo de red al sincronizar con Supabase")
  });
  scheduleSavePendingSync();
}
var isServerShuttingDown = false;
var backgroundIntervals = [];
var lastWebhookReceivedAt = null;
function registerBackgroundInterval(fn, ms) {
  const timer = setInterval(() => {
    if (!isServerShuttingDown) fn();
  }, ms);
  backgroundIntervals.push(timer);
  return timer;
}
process.on("uncaughtException", (err) => {
  const msg = sanitizeSecretsInText(err?.stack || err?.message || String(err));
  console.error(`[Process UncaughtException] [CRITICAL]: ${msg}`);
});
process.on("unhandledRejection", (reason) => {
  const msg = sanitizeSecretsInText(reason?.stack || reason?.message || String(reason));
  console.error(`[Process UnhandledRejection] [HIGH]: ${msg}`);
});
process.on("exit", (code) => {
  console.log(`[Process Exit] Node process exiting with code: ${code}`);
});
process.on("beforeExit", (code) => {
  console.log(`[Process BeforeExit] Event loop is empty! code: ${code}`);
});
var app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
var rawPort = process.env.PORT;
var isNumericPort = rawPort && !isNaN(Number(rawPort));
var PORT = isNumericPort ? Number(rawPort) : rawPort || 3e3;
app.use(express.json({ limit: "35mb" }));
app.use(express.urlencoded({ extended: true, limit: "35mb" }));
app.use((req, res, next) => {
  if (req.path !== "/health" && req.path !== "/ready" && req.path !== "/ping") {
    console.log(`[HTTP ${req.method}] ${req.path} (Host: ${req.headers.host || "unknown"})`);
  }
  next();
});
var ALLOWED_CORS_ORIGINS = (process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  res.header("X-Content-Type-Options", "nosniff");
  res.header("X-Frame-Options", "SAMEORIGIN");
  res.header("Referrer-Policy", "same-origin");
  if (origin && ALLOWED_CORS_ORIGINS.includes(origin)) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Access-Control-Allow-Credentials", "true");
    res.header("Vary", "Origin");
  }
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization, x-session-token");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});
app.get(["/health", "/api/health", "/ping"], (_req, res) => {
  res.status(isServerShuttingDown ? 503 : 200).json({
    status: isServerShuttingDown ? "shutting_down" : "ok",
    service: "Vendem\xE1 CRM & Ventas",
    uptime: Math.floor(process.uptime()),
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.get(["/ready", "/api/ready"], (_req, res) => {
  const configReady = Boolean(appConfig && appConfig.odoo && appConfig.evolution);
  const usersReady = Array.isArray(systemUsers) && systemUsers.length > 0;
  const isReady = !isServerShuttingDown && configReady && usersReady;
  res.status(isReady ? 200 : 503).json({
    ready: isReady,
    shuttingDown: isServerShuttingDown,
    checks: {
      configLoaded: configReady,
      usersLoaded: usersReady,
      supabaseConfigured: Boolean(appConfig?.supabase?.url && appConfig?.supabase?.anonKey),
      evolutionConfigured: Boolean(appConfig?.evolution?.serverUrl && appConfig?.evolution?.instance),
      openaiConfigured: Boolean(appConfig?.aiProvider?.openaiApiKey && !isMaskedSecret2(appConfig.aiProvider.openaiApiKey)),
      odooConfigured: Boolean(appConfig?.odoo?.url && appConfig?.odoo?.db)
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
var PUBLIC_API_PATHS = /* @__PURE__ */ new Set([
  "/health",
  "/ready",
  "/auth/login",
  "/auth/me",
  "/auth/logout",
  "/webhook",
  "/webhook/evolution",
  "/system/time-status"
]);
var ADMIN_API_PATTERN = /^\/(users|supabase|odoo\/test-connection|evolution\/(logout|restart|register-webhook|test-connection)|ai\/(save-credentials|test-provider)|holidays\/(sql|sync-supabase)|system\/(queue|locks|time-sync|time-reset)|admin\/bot-audit-log\/clear)(\/|$)/;
app.use("/api", (req, res, next) => {
  const apiPath = req.path.toLowerCase().replace(/\/+$/, "");
  if (PUBLIC_API_PATHS.has(apiPath)) return next();
  const verified = verifySignedSessionToken(extractTokenFromRequest(req));
  const user = verified.valid ? systemUsers.find((u) => u.id === verified.userId && u.activo) : void 0;
  if (!user) {
    return res.status(401).json({ success: false, message: "Sesi\xF3n no v\xE1lida o expirada. Inicia sesi\xF3n." });
  }
  const isTimeRead = req.method === "GET" && apiPath.startsWith("/system/time");
  if (user.role === "empleado" && ADMIN_API_PATTERN.test(apiPath) && !isTimeRead) {
    return res.status(403).json({ success: false, message: "No tienes permisos para esta acci\xF3n." });
  }
  req.currentUser = user;
  next();
});
var sseClients = /* @__PURE__ */ new Set();
function broadcastEvent(eventType, payload) {
  const safePayload = eventType === "config_updated" && payload ? getPublicMaskedConfig(payload) : payload;
  const data = JSON.stringify({ type: eventType, payload: safePayload, timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  for (const client of sseClients) {
    try {
      client.write(`data: ${data}

`);
    } catch {
      sseClients.delete(client);
    }
  }
}
app.get("/api/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();
  res.write(`retry: 2000
data: ${JSON.stringify({ type: "connected", timestamp: (/* @__PURE__ */ new Date()).toISOString() })}

`);
  sseClients.add(res);
  const token = extractTokenFromRequest(req);
  const heartbeat = setInterval(() => {
    const v = verifySignedSessionToken(token);
    if (!v.valid || !systemUsers.some((u) => u.id === v.userId && u.activo)) {
      res.end();
      return;
    }
    res.write(": ping\n\n");
  }, 2e4);
  req.on("close", () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});
var CONFIG_FILE_PATH = path.join(__dirname, ".vendema-config.json");
var CONFIG_FALLBACK_PATH = path.join(process.cwd(), ".vendema-config.json");
var ENV_FILE_PATH = path.join(__dirname, ".env");
function syncCredentialsToEnv(cfg, persistToFile = false) {
  try {
    const vars = {
      SUPABASE_URL: cfg.supabase?.url || "",
      SUPABASE_ANON_KEY: cfg.supabase?.anonKey || "",
      ODOO_URL: cfg.odoo?.url || "",
      ODOO_DB: cfg.odoo?.db || "",
      ODOO_UID: cfg.odoo?.uid !== void 0 ? String(cfg.odoo.uid) : "",
      ODOO_API_KEY: cfg.odoo?.apiKey || "",
      EVOLUTION_SERVER_URL: cfg.evolution?.serverUrl || "",
      EVOLUTION_INSTANCE: cfg.evolution?.instance || "",
      EVOLUTION_API_KEY: cfg.evolution?.apiKey || "",
      EVOLUTION_TEAM_PHONE: cfg.evolution?.teamPhone || "",
      EVOLUTION_ADMIN_PHONE: cfg.evolution?.adminPhone || "",
      OPENAI_API_KEY: cfg.aiProvider?.openaiApiKey || ""
    };
    for (const [key, val] of Object.entries(vars)) {
      if (val && !isMaskedSecret2(val)) {
        process.env[key] = val;
      }
    }
    if (!persistToFile) {
      return;
    }
    let existingContent = "";
    if (fs.existsSync(ENV_FILE_PATH)) {
      existingContent = fs.readFileSync(ENV_FILE_PATH, "utf-8");
    }
    const lines = existingContent ? existingContent.split(/\r?\n/) : [];
    const keysHandled = /* @__PURE__ */ new Set();
    const updatedLines = lines.map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;
      const eqIdx = line.indexOf("=");
      if (eqIdx !== -1) {
        const key = line.substring(0, eqIdx).trim();
        if (key in vars) {
          keysHandled.add(key);
          return `${key}="${vars[key]}"`;
        }
      }
      return line;
    });
    for (const [key, val] of Object.entries(vars)) {
      if (!keysHandled.has(key)) {
        updatedLines.push(`${key}="${val}"`);
      }
    }
    if (process.env.APP_URL && !updatedLines.some((l) => l.startsWith("APP_URL="))) {
      updatedLines.push(`APP_URL="${process.env.APP_URL}"`);
    }
    const newContent = updatedLines.join("\n").trim() + "\n";
    if (newContent !== existingContent.trim() + "\n") {
      writeFileAtomicSync(ENV_FILE_PATH, newContent);
      console.log("[Env Sync]: Credenciales actualizadas y sincronizadas en archivo .env y process.env");
    }
  } catch (err) {
    console.warn("[Env Sync Info]:", err.message);
  }
}
var DEFAULT_OPENAI_MODEL = "gpt-4o";
function normalizeAiModel(model) {
  const m = String(model || "").trim();
  return !m || m === "gpt-4o-mini" || m === "o3-mini" ? DEFAULT_OPENAI_MODEL : m;
}
var appConfig = {
  globalAiActive: true,
  aiProvider: {
    provider: "openai",
    model: DEFAULT_OPENAI_MODEL,
    temperature: 0.35,
    customInstructions: "",
    systemPrompt: OFFICIAL_TODO_LAPTO_MASTER_PROMPT,
    openaiApiKey: process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "MY_OPENAI_API_KEY" ? process.env.OPENAI_API_KEY : "",
    openaiBaseUrl: "https://api.openai.com/v1/chat/completions",
    deepseekApiKey: process.env.DEEPSEEK_API_KEY && process.env.DEEPSEEK_API_KEY !== "MY_DEEPSEEK_API_KEY" ? process.env.DEEPSEEK_API_KEY : "",
    deepseekBaseUrl: "https://api.deepseek.com/v1",
    geminiApiKey: process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" ? process.env.GEMINI_API_KEY : ""
  },
  odoo: {
    url: process.env.ODOO_URL || "https://todolapto.com.do/jsonrpc",
    db: process.env.ODOO_DB || "odoo",
    uid: process.env.ODOO_UID ? Number(process.env.ODOO_UID) : 22,
    apiKey: process.env.ODOO_API_KEY || "",
    connected: true,
    lastSync: (/* @__PURE__ */ new Date()).toISOString()
  },
  evolution: {
    serverUrl: process.env.EVOLUTION_SERVER_URL || "https://evolution-evolution-api.blrfh6.easypanel.host",
    instance: process.env.EVOLUTION_INSTANCE || "todolapto",
    apiKey: process.env.EVOLUTION_API_KEY || "",
    teamPhone: process.env.EVOLUTION_TEAM_PHONE || "18492588738",
    adminPhone: process.env.EVOLUTION_ADMIN_PHONE || "18496260800",
    connected: true
  },
  supabase: {
    url: process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL,
    anonKey: process.env.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY,
    connected: true,
    autoSync: true
  },
  holidayOverrides: [],
  activeWhatsAppStatuses: [
    {
      id: "status-1",
      title: "\u{1F525} Oferta Flash en Estado: Laptop HP ProBook x360 T\xE1ctil",
      productName: "LAPTOP HP PROBOOK X360 11 G5 EE",
      price: 7500,
      description: "Pantalla t\xE1ctil giratoria 360\xB0, Procesador Intel Pentium N4120, 4GB RAM, 128GB SSD. Reacondicionada Clase A con 6 meses de garant\xEDa certificada por escrito.",
      active: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    {
      id: "status-2",
      title: "\u{1F4BC} Laptop Empresarial Ultra Resistente ThinkPad",
      productName: "LENOVO THINKPAD T480",
      price: 14500,
      description: 'Procesador Intel Core i5 8va Gen, 8GB RAM, 256GB SSD, pantalla 14" Full HD, ultra resistente para trabajo continuo. Reacondicionada Clase A con 6 meses de garant\xEDa.',
      active: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    {
      id: "status-3",
      title: "\u26A1 Ejecutiva R\xE1pida Dell Latitude 5400",
      productName: "DELL LATITUDE 5400",
      price: 16500,
      description: "Intel Core i5 8va Gen, 8GB RAM, 256GB SSD, teclado iluminado, bater\xEDa de larga duraci\xF3n. Reacondicionada Clase A con 6 meses de garant\xEDa.",
      active: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    {
      id: "status-4",
      title: "\u{1F5A8}\uFE0F Impresora T\xE9rmica Port\xE1til 617-R58P",
      productName: "Impresora de Recibos y Etiquetas 617-R58P",
      price: 2500,
      description: "Impresora t\xE9rmica directa sin tinta para facturaci\xF3n, recibos y colmados. Nueva de caja con 1 a\xF1o de garant\xEDa.",
      active: true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    }
  ]
};
function getPublicMaskedConfig(cfg) {
  const rawOpenai = cfg.aiProvider?.openaiApiKey || "";
  const rawGemini = cfg.aiProvider?.geminiApiKey || "";
  const rawDeepseek = cfg.aiProvider?.deepseekApiKey || "";
  const rawOdoo = cfg.odoo?.apiKey || "";
  const rawEvolution = cfg.evolution?.apiKey || "";
  const rawSupabase = cfg.supabase?.anonKey || "";
  return {
    ...cfg,
    aiProvider: cfg.aiProvider ? {
      ...cfg.aiProvider,
      openaiApiKey: maskSecretValue(rawOpenai),
      geminiApiKey: maskSecretValue(rawGemini),
      deepseekApiKey: maskSecretValue(rawDeepseek)
    } : void 0,
    odoo: {
      ...cfg.odoo,
      apiKey: maskSecretValue(rawOdoo)
    },
    evolution: {
      ...cfg.evolution,
      apiKey: maskSecretValue(rawEvolution)
    },
    supabase: cfg.supabase ? {
      ...cfg.supabase,
      anonKey: maskSecretValue(rawSupabase)
    } : void 0,
    secretStatus: {
      hasOpenaiKey: Boolean(rawOpenai && !isMaskedSecret2(rawOpenai)),
      hasGeminiKey: Boolean(rawGemini && !isMaskedSecret2(rawGemini)),
      hasDeepseekKey: Boolean(rawDeepseek && !isMaskedSecret2(rawDeepseek)),
      hasOdooKey: Boolean(rawOdoo && !isMaskedSecret2(rawOdoo)),
      hasEvolutionKey: Boolean(rawEvolution && !isMaskedSecret2(rawEvolution)),
      hasSupabaseKey: Boolean(rawSupabase && !isMaskedSecret2(rawSupabase))
    }
  };
}
function loadPersistedConfig() {
  try {
    const targetConfigPath = fs.existsSync(CONFIG_FILE_PATH) ? CONFIG_FILE_PATH : fs.existsSync(CONFIG_FALLBACK_PATH) ? CONFIG_FALLBACK_PATH : null;
    if (targetConfigPath) {
      const raw = fs.readFileSync(targetConfigPath, "utf-8");
      const saved = JSON.parse(raw);
      if (saved.globalAiActive !== void 0) appConfig.globalAiActive = Boolean(saved.globalAiActive);
      if (saved.aiProvider) {
        const savedPrompt = saved.aiProvider.systemPrompt || "";
        const shouldRefreshPrompt = !savedPrompt || savedPrompt.includes("1\uFE0F\u20E3 *NOMBRE COMPLETO*") || !savedPrompt.includes("REGLA DE CITAS MEJORADA V2") || !savedPrompt.includes("FILTRADO INTELIGENTE V3") || !savedPrompt.includes("FLUJO DE ENCARGO CON T\xC9CNICO V4") || !savedPrompt.includes("POL\xCDTICA DE TARJETA DE CR\xC9DITO V5") || !savedPrompt.includes("GARANT\xCDA DE EQUIPOS Y CARGADORES V6") || !savedPrompt.includes("MODO VENDEDOR V7");
        const rawSavedProvider = saved.aiProvider.provider;
        const savedProvider = rawSavedProvider === "gemini" || !rawSavedProvider ? "openai" : rawSavedProvider;
        const savedModel = String(saved.aiProvider.model || "").trim();
        const migratedModel = savedModel.includes("gemini") ? DEFAULT_OPENAI_MODEL : normalizeAiModel(savedModel);
        const loadedOpenAiKey = !isMaskedSecret2(saved.aiProvider.openaiApiKey) ? String(saved.aiProvider.openaiApiKey).trim() : process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "MY_OPENAI_API_KEY" ? process.env.OPENAI_API_KEY.trim() : "";
        const loadedGeminiKey = !isMaskedSecret2(saved.aiProvider.geminiApiKey) ? String(saved.aiProvider.geminiApiKey).trim() : process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" ? process.env.GEMINI_API_KEY.trim() : "";
        const loadedDeepseekKey = !isMaskedSecret2(saved.aiProvider.deepseekApiKey) ? String(saved.aiProvider.deepseekApiKey).trim() : process.env.DEEPSEEK_API_KEY && process.env.DEEPSEEK_API_KEY !== "MY_DEEPSEEK_API_KEY" ? process.env.DEEPSEEK_API_KEY.trim() : "";
        appConfig.aiProvider = {
          ...appConfig.aiProvider,
          ...saved.aiProvider,
          provider: savedProvider,
          model: migratedModel,
          systemPrompt: shouldRefreshPrompt ? OFFICIAL_TODO_LAPTO_MASTER_PROMPT : savedPrompt,
          openaiApiKey: loadedOpenAiKey,
          openaiBaseUrl: saved.aiProvider.openaiBaseUrl || "https://api.openai.com/v1/chat/completions",
          geminiApiKey: loadedGeminiKey,
          deepseekApiKey: loadedDeepseekKey,
          deepseekBaseUrl: saved.aiProvider.deepseekBaseUrl || "https://api.deepseek.com/v1"
        };
      }
      if (saved.odoo) {
        appConfig.odoo = {
          ...appConfig.odoo,
          ...saved.odoo,
          url: saved.odoo.url || process.env.ODOO_URL || appConfig.odoo.url,
          db: saved.odoo.db || process.env.ODOO_DB || appConfig.odoo.db,
          uid: saved.odoo.uid ?? (process.env.ODOO_UID ? Number(process.env.ODOO_UID) : appConfig.odoo.uid),
          apiKey: !isMaskedSecret2(saved.odoo.apiKey) ? saved.odoo.apiKey : process.env.ODOO_API_KEY || appConfig.odoo.apiKey
        };
      }
      if (saved.evolution) {
        const rawSavedEvoKey = !isMaskedSecret2(saved.evolution.apiKey) ? String(saved.evolution.apiKey || "").trim() : "";
        const effectiveEvoKey = !rawSavedEvoKey || rawSavedEvoKey === "52700613C062-421C-B800-FBC560B54BB4" ? process.env.EVOLUTION_API_KEY || "" : rawSavedEvoKey;
        let effectiveServerUrl = (saved.evolution.serverUrl || "").trim();
        if (!effectiveServerUrl || /\.supabase\.co/i.test(effectiveServerUrl)) {
          effectiveServerUrl = process.env.EVOLUTION_SERVER_URL || "https://evolution-evolution-api.blrfh6.easypanel.host";
        }
        const effectiveInstance = (saved.evolution.instance || "").trim() || process.env.EVOLUTION_INSTANCE || "todolapto";
        appConfig.evolution = {
          ...appConfig.evolution,
          ...saved.evolution,
          serverUrl: effectiveServerUrl,
          instance: effectiveInstance,
          apiKey: effectiveEvoKey,
          teamPhone: saved.evolution.teamPhone || process.env.EVOLUTION_TEAM_PHONE || appConfig.evolution.teamPhone,
          adminPhone: saved.evolution.adminPhone || process.env.EVOLUTION_ADMIN_PHONE || appConfig.evolution.adminPhone
        };
      }
      if (saved.supabase) {
        appConfig.supabase = {
          ...appConfig.supabase,
          ...saved.supabase,
          url: saved.supabase.url || process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL,
          anonKey: !isMaskedSecret2(saved.supabase.anonKey) ? saved.supabase.anonKey : process.env.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY
        };
      }
      if (Array.isArray(saved.holidayOverrides)) {
        appConfig.holidayOverrides = saved.holidayOverrides;
        setGlobalHolidayOverrides(appConfig.holidayOverrides);
      }
      if (Array.isArray(saved.activeWhatsAppStatuses) && saved.activeWhatsAppStatuses.length > 0) {
        appConfig.activeWhatsAppStatuses = saved.activeWhatsAppStatuses;
      }
      console.log(`[Config Loaded]: Active AI Provider = ${appConfig.aiProvider?.provider} (${appConfig.aiProvider?.model})`);
      if (appConfig.supabase?.url && appConfig.supabase?.anonKey) {
        getSupabaseClient(appConfig.supabase.url, appConfig.supabase.anonKey);
      }
    }
  } catch (err) {
    console.log("[Config Load Info]:", err.message);
  }
}
function savePersistedConfig(persistToEnv = false) {
  try {
    const content = JSON.stringify(appConfig, null, 2);
    let existing = "";
    if (fs.existsSync(CONFIG_FILE_PATH)) {
      existing = fs.readFileSync(CONFIG_FILE_PATH, "utf-8");
    }
    if (content !== existing) {
      writeFileAtomicSync(CONFIG_FILE_PATH, content);
      if (CONFIG_FALLBACK_PATH !== CONFIG_FILE_PATH) {
        writeFileAtomicSync(CONFIG_FALLBACK_PATH, content);
      }
    }
    syncCredentialsToEnv(appConfig, persistToEnv);
  } catch (err) {
    console.log("[Config Save Info]:", err.message);
  }
}
loadPersistedConfig();
var USERS_FILE_PATH = path.join(__dirname, ".vendema-users.json");
var USERS_FALLBACK_PATH = path.join(process.cwd(), ".vendema-users.json");
function loadSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) return process.env.SESSION_SECRET;
  const file = path.join(__dirname, ".vendema-session-secret.json");
  try {
    fs.writeFileSync(file, JSON.stringify({ secret: crypto.randomBytes(48).toString("hex") }), { flag: "wx", mode: 384 });
  } catch {
  }
  try {
    const { secret } = JSON.parse(fs.readFileSync(file, "utf-8"));
    if (typeof secret === "string" && secret.length >= 32) return secret;
  } catch {
  }
  return crypto.randomBytes(48).toString("hex");
}
var SESSION_SECRET = loadSessionSecret();
var SESSION_TTL_MS = 24 * 60 * 60 * 1e3;
function isPasswordHashed(pw) {
  return Boolean(pw && pw.startsWith("scrypt$"));
}
function hashUserPassword(plain) {
  const clean = String(plain || "").trim();
  if (!clean) return "";
  if (isPasswordHashed(clean)) return clean;
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(clean, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}
function verifyUserPassword(plainInput, storedPassword) {
  const cleanInput = String(plainInput || "").trim();
  const stored = String(storedPassword || "").trim();
  if (!cleanInput || !stored) return { valid: false, needsMigration: false };
  if (isPasswordHashed(stored)) {
    const parts = stored.split("$");
    if (parts.length !== 3) return { valid: false, needsMigration: false };
    const [, salt, expectedHex] = parts;
    try {
      const derived = crypto.scryptSync(cleanInput, salt, 64);
      const expectedBuf = Buffer.from(expectedHex, "hex");
      if (derived.length !== expectedBuf.length) return { valid: false, needsMigration: false };
      return {
        valid: crypto.timingSafeEqual(derived, expectedBuf),
        needsMigration: false
      };
    } catch {
      return { valid: false, needsMigration: false };
    }
  }
  const matched = stored === cleanInput;
  return { valid: matched, needsMigration: matched };
}
var activeSessionsMap = /* @__PURE__ */ new Map();
var revokedSessions = /* @__PURE__ */ new Set();
var loginRateLimitMap = /* @__PURE__ */ new Map();
function createSignedSessionToken(user) {
  const sessionId = crypto.randomBytes(12).toString("hex");
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const payload = `vendema_s1.${sessionId}.${user.id}.${user.role}.${expiresAt}`;
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  const token = `${payload}.${sig}`;
  activeSessionsMap.set(sessionId, {
    sessionId,
    userId: user.id,
    username: user.username,
    role: user.role,
    createdAt: now,
    expiresAt
  });
  return { token, expiresAt };
}
function verifySignedSessionToken(rawToken) {
  const clean = String(rawToken || "").trim();
  if (!clean) return { valid: false };
  if (clean.startsWith("vendema_s1.")) {
    const parts = clean.split(".");
    if (parts.length !== 6) return { valid: false };
    const [prefix, sessionId, userId, role, expiresAtStr, providedSig] = parts;
    const payload = `${prefix}.${sessionId}.${userId}.${role}.${expiresAtStr}`;
    const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
    try {
      const a = Buffer.from(providedSig, "hex");
      const b = Buffer.from(expectedSig, "hex");
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return { valid: false };
      }
    } catch {
      return { valid: false };
    }
    const expiresAt = Number(expiresAtStr);
    if (!expiresAt || Date.now() > expiresAt) {
      activeSessionsMap.delete(sessionId);
      return { valid: false, expired: true };
    }
    if (revokedSessions.has(sessionId)) return { valid: false };
    return { valid: true, userId, role, sessionId };
  }
  return { valid: false };
}
function extractTokenFromRequest(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim();
  }
  const customHeader = req.headers["x-session-token"];
  if (typeof customHeader === "string" && customHeader.trim()) {
    return customHeader.trim();
  }
  const cookieHeader = req.headers.cookie || "";
  const match = cookieHeader.match(/(?:^|;\s*)vendema_session=([^;]+)/);
  if (match && match[1]) {
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }
  return "";
}
function setSessionCookie(res, token, req) {
  const isSecure = req.secure || req.headers["x-forwarded-proto"] === "https";
  const cookieParts = [
    `vendema_session=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1e3)}`
  ];
  if (isSecure) cookieParts.push("Secure");
  res.setHeader("Set-Cookie", cookieParts.join("; "));
}
function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", "vendema_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
}
function requireSessionRole(allowedRoles, enforceStrict = true) {
  return (req, res, next) => {
    const token = extractTokenFromRequest(req);
    if (!token) {
      if (!enforceStrict) {
        return next();
      }
      return res.status(401).json({
        success: false,
        message: "Autenticaci\xF3n requerida. Por favor inicia sesi\xF3n."
      });
    }
    const verified = verifySignedSessionToken(token);
    if (!verified.valid || !verified.userId) {
      if (!enforceStrict) {
        return next();
      }
      return res.status(401).json({
        success: false,
        message: verified.expired ? "Tu sesi\xF3n ha expirado. Inicia sesi\xF3n nuevamente." : "Sesi\xF3n inv\xE1lida."
      });
    }
    const user = systemUsers.find((u) => u.id === verified.userId && u.activo);
    if (!user || !allowedRoles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: "No tienes permisos suficientes para realizar esta acci\xF3n administrativa."
      });
    }
    req.currentUser = user;
    next();
  };
}
var DEFAULT_USERS = (process.env.VENDEMA_ADMIN_PASSWORD || "").length >= 10 ? [
  {
    id: "usr_super_nelson",
    nombre: "Nelson",
    username: "nelson",
    password: hashUserPassword(process.env.VENDEMA_ADMIN_PASSWORD),
    whatsapp: "18496260800",
    role: "super_admin",
    activo: true,
    createdBy: "system",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  }
] : [];
var systemUsers = [];
function ensureDefaultUsersPresent() {
  let migratedAny = false;
  const admin = systemUsers.find((u) => u.username.toLowerCase() === "nelson");
  if (admin) {
    admin.role = "super_admin";
    admin.activo = true;
  }
  for (const u of systemUsers) {
    if (u.password && !isPasswordHashed(u.password)) {
      u.password = hashUserPassword(u.password);
      migratedAny = true;
    }
  }
  return migratedAny;
}
function savePersistedUsers() {
  try {
    ensureDefaultUsersPresent();
    const content = JSON.stringify(systemUsers, null, 2);
    let existingContent = "";
    if (fs.existsSync(USERS_FILE_PATH)) {
      existingContent = fs.readFileSync(USERS_FILE_PATH, "utf-8");
    }
    if (content !== existingContent) {
      writeFileAtomicSync(USERS_FILE_PATH, content);
      if (USERS_FALLBACK_PATH !== USERS_FILE_PATH) {
        writeFileAtomicSync(USERS_FALLBACK_PATH, content);
      }
    }
  } catch (err) {
    console.log("[Users Save Info]:", err.message);
  }
}
function loadPersistedUsers() {
  try {
    const targetPath = fs.existsSync(USERS_FILE_PATH) ? USERS_FILE_PATH : fs.existsSync(USERS_FALLBACK_PATH) ? USERS_FALLBACK_PATH : null;
    if (targetPath) {
      const raw = fs.readFileSync(targetPath, "utf-8");
      const loaded = JSON.parse(raw);
      if (Array.isArray(loaded) && loaded.length > 0) {
        systemUsers = loaded;
      } else {
        systemUsers = [...DEFAULT_USERS];
      }
    } else {
      systemUsers = [...DEFAULT_USERS];
    }
  } catch (err) {
    console.log("[Users Load Info]:", err.message);
    systemUsers = [...DEFAULT_USERS];
  }
  const migrated = ensureDefaultUsersPresent();
  if (migrated && fs.existsSync(USERS_FILE_PATH)) {
    savePersistedUsers();
  }
  console.log(`[Users Loaded]: ${systemUsers.length} active users loaded (passwords protected with scrypt). Super Admin: @nelson`);
}
async function hydrateAndSyncUsersWithSupabase() {
  try {
    const remoteUsers = await loadUsersFromSupabase(appConfig.supabase?.url, appConfig.supabase?.anonKey);
    if (Array.isArray(remoteUsers) && remoteUsers.length > 0) {
      for (const ru of remoteUsers) {
        if (!ru.username) continue;
        const cleanU = ru.username.toLowerCase().trim();
        const existingIdx = systemUsers.findIndex((u) => u.username.toLowerCase() === cleanU);
        if (existingIdx === -1) {
          systemUsers.push(ru);
        } else {
          if (ru.password) {
            systemUsers[existingIdx] = {
              ...systemUsers[existingIdx],
              ...ru,
              username: cleanU
            };
          }
        }
      }
      ensureDefaultUsersPresent();
    }
    if (systemUsers.length > 0) await syncAllUsersToSupabase(systemUsers, appConfig.supabase?.url, appConfig.supabase?.anonKey);
  } catch (err) {
    console.warn("[Supabase Users Sync Info]:", err.message);
  }
}
async function hydrateAndSyncHolidaysWithSupabase() {
  try {
    const remoteHolidays = await loadHolidaysFromSupabase(appConfig.supabase?.url, appConfig.supabase?.anonKey);
    if (Array.isArray(remoteHolidays)) {
      if (remoteHolidays.length > 0 || !appConfig.holidayOverrides || appConfig.holidayOverrides.length === 0) {
        const mergedMap = /* @__PURE__ */ new Map();
        for (const loc of appConfig.holidayOverrides || []) {
          const key = loc.id || loc.originalDate;
          if (key) mergedMap.set(key, loc);
        }
        for (const rem of remoteHolidays) {
          const key = rem.id || rem.originalDate;
          if (key) mergedMap.set(key, rem);
        }
        appConfig.holidayOverrides = Array.from(mergedMap.values());
        setGlobalHolidayOverrides(appConfig.holidayOverrides);
      }
    }
    if (Array.isArray(appConfig.holidayOverrides)) {
      await syncHolidaysToSupabase(
        appConfig.holidayOverrides,
        appConfig.supabase?.url,
        appConfig.supabase?.anonKey
      );
    }
  } catch (err) {
    console.warn("[Supabase Holidays Sync Info]:", err.message);
  }
}
async function hydrateAndSyncFullConfigWithSupabase() {
  try {
    const remote = await loadFullSystemConfigFromSupabase(appConfig.supabase?.url, appConfig.supabase?.anonKey);
    let updated = false;
    if (remote) {
      if (remote.evolution_config && typeof remote.evolution_config === "object") {
        const evo = remote.evolution_config;
        const validServerUrl = (evo.serverUrl || "").trim();
        if (validServerUrl && !/\.supabase\.co/i.test(validServerUrl) && validServerUrl !== appConfig.evolution.serverUrl) {
          appConfig.evolution.serverUrl = validServerUrl;
          updated = true;
        }
        if (evo.instance && evo.instance.trim() && evo.instance.trim() !== appConfig.evolution.instance) {
          appConfig.evolution.instance = evo.instance.trim();
          updated = true;
        }
        if (evo.apiKey && !isMaskedSecret2(evo.apiKey) && evo.apiKey.trim() && evo.apiKey.trim() !== appConfig.evolution.apiKey) {
          appConfig.evolution.apiKey = evo.apiKey.trim();
          updated = true;
        }
        if (evo.teamPhone && evo.teamPhone.trim()) {
          appConfig.evolution.teamPhone = evo.teamPhone.trim();
        }
        if (evo.adminPhone && evo.adminPhone.trim()) {
          appConfig.evolution.adminPhone = evo.adminPhone.trim();
        }
      }
      if (remote.odoo_config && typeof remote.odoo_config === "object") {
        const odoo = remote.odoo_config;
        if (odoo.url && odoo.url.trim()) appConfig.odoo.url = odoo.url.trim();
        if (odoo.db && odoo.db.trim()) appConfig.odoo.db = odoo.db.trim();
        if (odoo.uid) appConfig.odoo.uid = Number(odoo.uid);
        if (odoo.apiKey && !isMaskedSecret2(odoo.apiKey) && odoo.apiKey.trim()) {
          appConfig.odoo.apiKey = odoo.apiKey.trim();
        }
      }
      if (remote.ai_provider && typeof remote.ai_provider === "object" && appConfig.aiProvider) {
        const ai = remote.ai_provider;
        if (ai.provider && appConfig.aiProvider.provider !== ai.provider) {
          appConfig.aiProvider.provider = ai.provider;
          updated = true;
        }
        if (ai.model && appConfig.aiProvider.model !== normalizeAiModel(ai.model)) {
          appConfig.aiProvider.model = normalizeAiModel(ai.model);
          updated = true;
        }
        if (ai.temperature !== void 0 && appConfig.aiProvider.temperature !== Number(ai.temperature)) {
          appConfig.aiProvider.temperature = Number(ai.temperature);
          updated = true;
        }
        if (ai.customInstructions !== void 0 && appConfig.aiProvider.customInstructions !== String(ai.customInstructions)) {
          appConfig.aiProvider.customInstructions = String(ai.customInstructions);
          updated = true;
        }
        if (ai.openaiBaseUrl && appConfig.aiProvider.openaiBaseUrl !== String(ai.openaiBaseUrl).trim()) {
          appConfig.aiProvider.openaiBaseUrl = String(ai.openaiBaseUrl).trim();
          updated = true;
        }
        if (ai.openaiApiKey && !isMaskedSecret2(ai.openaiApiKey) && appConfig.aiProvider.openaiApiKey !== String(ai.openaiApiKey).trim()) {
          appConfig.aiProvider.openaiApiKey = String(ai.openaiApiKey).trim();
          updated = true;
        }
        if (ai.geminiApiKey && !isMaskedSecret2(ai.geminiApiKey) && appConfig.aiProvider.geminiApiKey !== String(ai.geminiApiKey).trim()) {
          appConfig.aiProvider.geminiApiKey = String(ai.geminiApiKey).trim();
          updated = true;
        }
        if (ai.deepseekApiKey && !isMaskedSecret2(ai.deepseekApiKey) && appConfig.aiProvider.deepseekApiKey !== String(ai.deepseekApiKey).trim()) {
          appConfig.aiProvider.deepseekApiKey = String(ai.deepseekApiKey).trim();
          updated = true;
        }
      }
      if (remote.global_ai_active !== void 0 && appConfig.globalAiActive !== Boolean(remote.global_ai_active)) {
        appConfig.globalAiActive = Boolean(remote.global_ai_active);
        updated = true;
      }
      if (updated) {
        savePersistedConfig();
        console.log("\u{1F504} [Supabase Config Sync]: Configuraci\xF3n centralizada de Evolution API, Odoo y AI sincronizada desde Supabase.");
      }
    }
  } catch (err) {
    console.warn("[Supabase Full Config Sync Info]:", err.message);
  }
}
async function hydrateAndSyncAiConfigWithSupabase() {
  return hydrateAndSyncFullConfigWithSupabase();
}
function sanitizeUser(u) {
  const { password, ...rest } = u;
  return rest;
}
loadPersistedUsers();
function resolveChatCompletionsUrl(rawUrl, defaultUrl) {
  if (!rawUrl || !rawUrl.trim()) return defaultUrl;
  let u = rawUrl.trim().replace(/\/+$/, "");
  if (!u.endsWith("/chat/completions")) {
    if (u.endsWith("/v1")) {
      u = `${u}/chat/completions`;
    } else if (u.includes("api.openai.com")) {
      u = `${u}/v1/chat/completions`;
    } else {
      u = `${u}/chat/completions`;
    }
  }
  return u;
}
function sanitizeBearerKey(raw) {
  if (!raw) return "";
  return raw.trim().replace(/^['"]+|['"]+$/g, "").replace(/^Bearer\s+/i, "").trim();
}
function formatCleanAiError(err) {
  const raw = String(err?.message || err || "");
  const lower = raw.toLowerCase();
  const isQuota429 = raw.includes("429") || lower.includes("resource_exhausted") || lower.includes("quota exceeded") || lower.includes("insufficient_quota");
  const isDailyQuota = lower.includes("generaterequestsperday") || lower.includes("per day limit exceeded") || lower.includes("free_tier_requests");
  const isBusy503 = raw.includes("503") || lower.includes("unavailable") || lower.includes("high demand") || lower.includes("timeout r\xE1pido");
  if (isDailyQuota) {
    return {
      isQuota429: true,
      isDailyQuota: true,
      isBusy503: false,
      summary: "Cuota diaria gratuita del modelo alcanzada; cambiando a motor activo."
    };
  }
  if (isQuota429) {
    return {
      isQuota429: true,
      isDailyQuota: false,
      isBusy503: false,
      summary: "L\xEDmite de cuota del proveedor alcanzado temporalmente; cambiando a motor de respaldo."
    };
  }
  if (isBusy503) {
    return {
      isQuota429: false,
      isDailyQuota: false,
      isBusy503: true,
      summary: "Alta demanda temporal en el modelo; alternando a motor de respuesta inmediata."
    };
  }
  const cleanLine = raw.replace(/\s+/g, " ").slice(0, 140);
  return {
    isQuota429: false,
    isDailyQuota: false,
    isBusy503: false,
    summary: cleanLine || "Error de conexi\xF3n con proveedor IA"
  };
}
function getActiveOpenAiKey() {
  const providerCfg = appConfig.aiProvider;
  return sanitizeBearerKey(
    providerCfg?.openaiApiKey || (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "MY_OPENAI_API_KEY" ? process.env.OPENAI_API_KEY : "")
  );
}
function getActiveGeminiKey() {
  const providerCfg = appConfig.aiProvider;
  return sanitizeBearerKey(
    providerCfg?.geminiApiKey || (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" ? process.env.GEMINI_API_KEY : "")
  );
}
function buildResilientSalesBotReply(promptText, sysInstruction, chatMessages) {
  if (/Responde únicamente:\s*OK/i.test(promptText)) {
    return "OK";
  }
  if (/confirmando que estás activo con OpenAI/i.test(promptText)) {
    return "Motor OpenAI activo y sincronizado en tiempo real con el inventario de Todo Lapto.";
  }
  let userMsg = promptText;
  const msgMatch = promptText.match(/💬 Pregunta o mensaje del cliente sobre ESTE estado:\s*"([^"]+)"/i) || promptText.match(/Consulta del cliente:\s*"([^"]+)"/i) || promptText.match(/El cliente[\s\S]*?acaba de enviar un saludo o cortesía:\s*"([^"]+)"/i) || promptText.match(/Mensaje actual del cliente[\s\S]*?:\s*([^\n]+)/i);
  if (msgMatch && msgMatch[1]?.trim()) {
    userMsg = msgMatch[1].trim();
  }
  const isDirectStatusPrompt = promptText.includes("EL CLIENTE EST\xC1 PREGUNTANDO DIRECTAMENTE DESDE UN ESTADO DE WHATSAPP") || promptText.includes("EL CLIENTE EST\xC1 RESPONDIENDO DIRECTAMENTE A UN ESTADO DE WHATSAPP");
  if (isDirectStatusPrompt) {
    const quoteBlockMatch = promptText.match(/"""\s*([\s\S]*?)\s*"""/);
    const statusText = (quoteBlockMatch?.[1] || "").trim();
    const visionMatch = promptText.match(/\[Contenido visual detectado por IA en la imagen\/flyer del Estado\]:\s*([^\n]+)/i);
    const visionText = (visionMatch?.[1] || "").trim();
    const combinedStatusRef = `${statusText} ${visionText} ${userMsg}`.toLowerCase();
    const activeStatuses = (appConfig.activeWhatsAppStatuses || []).filter((s) => s.active !== false);
    const inStock = products.filter((p) => p.virtual_available > 0 && p.list_price > 1);
    const matchedStatus = activeStatuses.find((s) => {
      const pName = (s.productName || "").toLowerCase();
      const sTitle = (s.title || "").toLowerCase();
      if (pName && combinedStatusRef.includes(pName)) return true;
      const keywords = pName.split(/\s+/).filter((w) => w.length >= 3 && !["laptop", "lapto", "para", "con"].includes(w));
      return keywords.length > 0 && keywords.some((kw) => combinedStatusRef.includes(kw)) && keywords.filter((kw) => combinedStatusRef.includes(kw)).length >= Math.min(2, keywords.length);
    }) || activeStatuses.find((s) => {
      const refClean = combinedStatusRef;
      if (refClean.includes("x360") && (s.productName || "").toLowerCase().includes("x360")) return true;
      if (refClean.includes("t480") && (s.productName || "").toLowerCase().includes("t480")) return true;
      if (refClean.includes("5400") && (s.productName || "").toLowerCase().includes("5400")) return true;
      if (refClean.includes("617") && (s.productName || "").toLowerCase().includes("617")) return true;
      if (refClean.includes("hp") && (s.productName || "").toLowerCase().includes("hp")) return true;
      if (refClean.includes("lenovo") || refClean.includes("thinkpad")) return (s.productName || "").toLowerCase().includes("lenovo") || (s.productName || "").toLowerCase().includes("thinkpad");
      if (refClean.includes("dell") || refClean.includes("latitude")) return (s.productName || "").toLowerCase().includes("dell");
      if (refClean.includes("impresora")) return (s.productName || "").toLowerCase().includes("impresora");
      return false;
    });
    const genericSpecTokens = /* @__PURE__ */ new Set(["laptop", "lapto", "128gb", "256gb", "512gb", "ssd", "ram", "4gb", "8gb", "16gb", "disco"]);
    let matchedInventoryProduct = matchedStatus?.productName ? inStock.find((p) => p.name.toLowerCase().includes(matchedStatus.productName.toLowerCase())) : void 0;
    if (!matchedInventoryProduct) {
      const targetRef = (matchedStatus?.productName || combinedStatusRef).toLowerCase();
      let bestScore = 0;
      for (const p of inStock) {
        const pLower = p.name.toLowerCase();
        const tokens = pLower.split(/\s+/).filter((w) => w.length >= 2 && !genericSpecTokens.has(w));
        const matchCount = tokens.filter((t) => targetRef.includes(t)).length;
        if (matchCount >= 2 && matchCount > bestScore) {
          bestScore = matchCount;
          matchedInventoryProduct = p;
        }
      }
    }
    if (matchedStatus || matchedInventoryProduct) {
      const prodName = matchedStatus?.productName || matchedInventoryProduct?.name || matchedStatus?.title || "Equipo en Oferta";
      const rawPrice = matchedStatus?.price || matchedInventoryProduct?.list_price || "";
      const priceFormatted = typeof rawPrice === "number" ? `RD$${rawPrice.toLocaleString()}` : String(rawPrice).startsWith("RD$") ? String(rawPrice) : rawPrice ? `RD$${rawPrice}` : "";
      const specs = matchedStatus?.description || matchedInventoryProduct?.specsSummary || matchedInventoryProduct?.description_sale || "Reacondicionada Clase A con 6 meses de garant\xEDa certificada por escrito";
      const stockUnits = matchedInventoryProduct?.virtual_available ? ` (${matchedInventoryProduct.virtual_available} unidad(es) en stock real)` : " (Disponible en stock inmediato)";
      const urlLine = matchedInventoryProduct?.website_url ? `
\u{1F517} https://todolapto.com.do${matchedInventoryProduct.website_url}` : "";
      return `\xA1Claro que s\xED! \u{1F60A} Con respecto a nuestro estado de WhatsApp de la *${prodName}*:

\u{1F4B0} *Precio:* *${priceFormatted}*${stockUnits}
\u2699\uFE0F *Especificaciones:* ${specs}${urlLine}
\u{1F4CD} *Tienda f\xEDsica:* Av. Charles de Gaulle No. 133, Santo Domingo Este (contamos tambi\xE9n con env\xEDo a domicilio con pago contra entrega en Santo Domingo \u{1F69A}).

\xBFDeseas que te la apartemos ahora mismo para pasar por la tienda o prefieres coordinar el env\xEDo a tu direcci\xF3n? \u{1F6D2}`;
    }
    if (statusText && !statusText.includes("[Foto / Oferta publicada")) {
      return `\xA1Claro que s\xED! \u{1F60A} Con respecto al equipo de nuestro estado de WhatsApp (*${statusText}*), lo tenemos disponible para entrega inmediata en nuestra tienda f\xEDsica de la *Av. Charles de Gaulle No. 133* y con env\xEDo a domicilio con pago contra entrega en Santo Domingo \u{1F69A}.

\xBFPrefieres pasar hoy por la tienda a verlo o te coordinamos el env\xEDo a tu direcci\xF3n? \u{1F6D2}`;
    }
  }
  if (promptText.includes("EL CLIENTE PREGUNTA POR UN ESTADO DE WHATSAPP") || isWhatsAppStatusInquiry(userMsg)) {
    const activeStatuses = (appConfig.activeWhatsAppStatuses || []).filter((s) => s.active !== false);
    const qLower = userMsg.toLowerCase();
    const specificStatus = activeStatuses.find((s) => {
      const target = `${s.title || ""} ${s.productName || ""} ${s.description || ""}`.toLowerCase();
      if ((qLower.includes("hp") || qLower.includes("tactil") || qLower.includes("t\xE1ctil") || qLower.includes("x360")) && (target.includes("hp") || target.includes("x360"))) return true;
      if ((qLower.includes("lenovo") || qLower.includes("thinkpad") || qLower.includes("t480")) && (target.includes("lenovo") || target.includes("thinkpad"))) return true;
      if ((qLower.includes("dell") || qLower.includes("latitude") || qLower.includes("5400")) && (target.includes("dell") || target.includes("latitude"))) return true;
      if ((qLower.includes("impresora") || qLower.includes("termica") || qLower.includes("t\xE9rmica")) && target.includes("impresora")) return true;
      return false;
    });
    if (specificStatus) {
      const priceFormatted = typeof specificStatus.price === "number" ? `RD$${specificStatus.price.toLocaleString()}` : String(specificStatus.price || "").startsWith("RD$") ? specificStatus.price : `RD$${specificStatus.price}`;
      return `\xA1Hola! \u{1F60A} S\xED, la que viste en nuestro estado de WhatsApp es la *${specificStatus.productName || specificStatus.title}* y est\xE1 disponible en *${priceFormatted}*.

\u2699\uFE0F *Detalles:* ${specificStatus.description || "Excelentes condiciones con garant\xEDa certificada por escrito."}
\u{1F4CD} Disponible en nuestra tienda f\xEDsica de la *Av. Charles de Gaulle No. 133* y con env\xEDo a domicilio con pago contra entrega en Santo Domingo \u{1F69A}.

\xBFTe gustar\xEDa apartarla para retiro en tienda o coordinamos el env\xEDo a tu direcci\xF3n? \u{1F6D2}`;
    }
    if (activeStatuses.length > 0) {
      const lines = activeStatuses.map((s, idx) => {
        const pStr = typeof s.price === "number" ? `RD$${s.price.toLocaleString()}` : String(s.price || "").startsWith("RD$") ? s.price : s.price ? `RD$${s.price}` : "";
        return `*${idx + 1}.* *${s.productName || s.title}* \u2014 *${pStr}*
   \u2699\uFE0F ${s.description || "Disponible en stock inmediato"}`;
      });
      return `\xA1Hola! \u{1F60A} En nuestros estados de WhatsApp de hoy tenemos publicadas estas ofertas disponibles en stock:

${lines.join("\n\n")}

*\xBFPor cu\xE1l de ellas nos consultas? Tambi\xE9n puedes respondernos directamente desde el estado o enviarnos captura \u{1F4F8} para apart\xE1rtela de inmediato.* \u{1F6D2}`;
    }
  }
  if (promptText.includes("EL CLIENTE EST\xC1 CITANDO UN MENSAJE ANTERIOR DE LA CONVERSACI\xD3N")) {
    const quoteMatch = promptText.match(/"""\s*([\s\S]*?)\s*"""/);
    const quotedText = (quoteMatch?.[1] || "").trim();
    if (quotedText) {
      const storeReply = resolveDirectStoreQuestion(userMsg, void 0, quotedText);
      if (storeReply) {
        return storeReply;
      }
      const inStock = products.filter((p) => p.virtual_available > 0 && p.list_price > 1);
      const cleanQuote = quotedText.toLowerCase().replace(/[*_#]/g, " ");
      let matchedProd = inStock.find((p) => cleanQuote.includes(p.name.toLowerCase()));
      if (!matchedProd) {
        let bestScore = 0;
        for (const p of inStock) {
          const pTokens = p.name.toLowerCase().split(/\s+/).filter((w) => w.length >= 3 && !["laptop", "lapto", "para", "con"].includes(w));
          const matches = pTokens.filter((tk) => cleanQuote.includes(tk)).length;
          if (matches >= 2 && matches > bestScore) {
            bestScore = matches;
            matchedProd = p;
          }
        }
      }
      if (matchedProd) {
        return `\xA1Claro que s\xED! \u{1F60A} La *${matchedProd.name}* sigue disponible en *RD$${matchedProd.list_price.toLocaleString()}* (${matchedProd.virtual_available} unidad(es) en stock real en nuestra tienda de la *Av. Charles de Gaulle No. 133*).

\xBFDeseas pasar hoy por la tienda para apart\xE1rtela o prefieres que te coordinemos env\xEDo a domicilio con pago contra entrega en Santo Domingo? \u{1F6D2}`;
      }
      return `\xA1Claro que s\xED! \u{1F60A} \xBFSobre cu\xE1l equipo o pregunta te gustar\xEDa que te confirme los detalles? Estoy atento por aqu\xED para ayudarte de inmediato.`;
    }
  }
  const blockMatch = sysInstruction.match(/<!-- \[CATALOG_BLOCK_START\] -->\s*([\s\S]*?)\s*<!-- \[CATALOG_BLOCK_END\] -->/);
  if (blockMatch && blockMatch[1]?.trim()) {
    return blockMatch[1].trim();
  }
  if (isSimpleConversationalMessage(userMsg)) {
    return buildInstantConversationalReply(void 0, userMsg);
  }
  if (userMsg.includes("[Foto enviada por el cliente]") || userMsg.includes("[Detalles de la imagen analizada")) {
    const lowerImg = userMsg.toLowerCase();
    if (/(comprobante|transferencia|banreservas|popular|bhd|recibo|pago)/i.test(lowerImg)) {
      return `\u{1F4E9} \xA1Comprobante recibido! Nuestro equipo de despacho lo est\xE1 verificando en el sistema bancario y te confirmamos en breve para proceder con tu pedido. \u{1F64C}`;
    }
    if (/(rota|dañad|bisagra|reparar|reparacion|arreglar|pantalla partida)/i.test(lowerImg)) {
      return `\u{1F527} Recibimos la foto de tu equipo. En *Todo Lapto* contamos con laboratorio y taller de servicio t\xE9cnico especializado en nuestra tienda f\xEDsica de la *Av. Charles de Gaulle No. 133, Santo Domingo Este* (Lunes a S\xE1bado de 8:30 AM a 6:00 PM). Puedes traernos el equipo para evaluarlo y repararlo de inmediato. \u{1F60A}`;
    }
    return `\u{1F4F8} \xA1Recibimos tu imagen! Con gusto te ayudamos en *Todo Lapto*. \xBFBuscas disponibilidad y precio de ese equipo en nuestro inventario o necesitas servicio t\xE9cnico / repuesto para ese modelo? \u{1F4BB}`;
  }
  if (/(nota de voz|audio|grabaci[oó]n|micr[oó]fono|🎤|\[audio)/i.test(userMsg)) {
    const rdNow = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
    if (!rdNow.isOpen) {
      return `\xA1Hola! \u{1F60A} En este momento nos encontramos fuera de horario laboral (${rdNow.statusDetail}), pero con gusto te tomamos tu pedido o consulta por aqu\xED para despacharlo a primera hora ${rdNow.nextOpeningStr}. \xBFEn qu\xE9 equipo, laptop o accesorio te podemos colaborar? \u{1F4BB}\u{1F4E6}`;
    }
    return `\xA1Hola! \u{1F60A} Con gusto te atiendo en *Todo Lapto*. \xBFQu\xE9 modelo de laptop, impresora o accesorio est\xE1s buscando para pasarte opciones y precios disponibles de inmediato? \u{1F4BB}\u2728`;
  }
  if (sysInstruction) {
    const sysBlockMatch = sysInstruction.match(/<!-- \[CATALOG_BLOCK_START\] -->\s*([\s\S]*?)\s*<!-- \[CATALOG_BLOCK_END\] -->/);
    if (sysBlockMatch && sysBlockMatch[1]?.trim()) {
      return sysBlockMatch[1].trim();
    }
  }
  const matchedFamily = detectGenericProductFamily(userMsg);
  if (matchedFamily) {
    const familyHighlight = getRelevantProductsHighlight(userMsg, "", "");
    const familyBlockMatch = familyHighlight.match(/<!-- \[CATALOG_BLOCK_START\] -->\s*([\s\S]*?)\s*<!-- \[CATALOG_BLOCK_END\] -->/);
    if (familyBlockMatch && familyBlockMatch[1]?.trim()) {
      return familyBlockMatch[1].trim();
    }
  }
  const recentHistoryText = (chatMessages || []).filter((m) => m.role === "user").slice(-6).reverse().map((m) => m.content || "").join("\n");
  const dynamicHighlight = getRelevantProductsHighlight(userMsg, "", recentHistoryText);
  const dynamicBlockMatch = dynamicHighlight.match(/<!-- \[CATALOG_BLOCK_START\] -->\s*([\s\S]*?)\s*<!-- \[CATALOG_BLOCK_END\] -->/);
  if (dynamicBlockMatch && dynamicBlockMatch[1]?.trim()) {
    return dynamicBlockMatch[1].trim();
  }
  const lower = userMsg.toLowerCase();
  if (lower.includes("[el cliente envi\xF3 un sticker") || lower.includes("sticker") || /^(jajaja|jejeje|jaja|jeje|😂|🤣|😹|xd|gracioso|lol)+$/i.test(lower.replace(/\s+/g, ""))) {
    return `\xA1Jajaja! \u{1F602} \xA1Saludos! \xBFEn qu\xE9 te podemos colaborar hoy? Cu\xE9ntanos si andas buscando alguna laptop, impresora o accesorio y con gusto te pasamos las opciones de inmediato. \u{1F4BB}\u2728`;
  }
  if (/^(ahhh?\s*bueno|ps\s*mejor|pues\s*mejor|ok|okay|esta\s*bien|ta\s*bien|perfecto|excelente|entendido|listo|de\s*acuerdo|ya\s*veo|comprendo|chevere|así\s*mismo)\b/i.test(lower)) {
    return `\xA1As\xED mismo es! \u{1F44D} Quedamos atentos por aqu\xED para cuando gustes apartar tu pedido o pasar por nuestra tienda f\xEDsica en la *Av. Charles de Gaulle No. 133*. \xA1Siempre a tu orden en Todo Lapto! \u{1F60A}`;
  }
  if (/(d[oó]nde\s*est[aá]n|ubicaci[oó]n|direcci[oó]n|local|sucursal|tienda|charles\s*de\s*gaulle|horario|abierto|abiertos|abren|laborando|laboran)/i.test(lower)) {
    const rdNow = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
    if (rdNow.isOpen) {
      return `\xA1Claro que s\xED! \u{1F60A} Estamos laborando y abiertos ahora mismo en nuestra tienda f\xEDsica en la *Av. Charles de Gaulle No. 133* (frente a la parada del telef\xE9rico) hasta las 6:00 PM.
\u{1F5FA}\uFE0F Mapa: https://g.co/kgs/4hVfzG
Puedes pasar a visitarnos o con gusto te coordinamos env\xEDo a domicilio con pago contra entrega en Santo Domingo. \xBFEn qu\xE9 te colaboramos hoy? \u{1F6D2}\u{1F4E6}`;
    } else {
      return `Actualmente nos encontramos fuera de horario laboral (${rdNow.statusDetail}). Abrimos ${rdNow.nextOpeningStr} en nuestra tienda f\xEDsica en la *Av. Charles de Gaulle No. 133*.
\u{1F552} *Horario habitual:* Lunes a S\xE1bado de 8:30 AM a 6:00 PM.
Con gusto te tomamos tu pedido o consulta por aqu\xED para despacharlo a primera hora. \xBFQu\xE9 equipo buscas? \u{1F4BB}\u{1F4E6}`;
    }
  }
  if (/(cuenta|banco|transferencia|banreservas|popular|bhd|efectivo|tarjeta|m[eé]todo\s*de\s*pago|c[oó]mo\s*pago)/i.test(lower)) {
    return `\u{1F4B3} Aceptamos los siguientes m\xE9todos de pago:
\u2022 *Tarjeta de cr\xE9dito y d\xE9bito* (pagando directamente en nuestro local f\xEDsico de la *Av. Charles de Gaulle No. 133*)
\u2022 *Pago contra entrega* (efectivo o transferencia al recibir en Santo Domingo)
\u2022 *Transferencia bancaria* (Banreservas, Banco Popular y BHD)
\xBFPasar\xE1s por el local o prefieres coordinar env\xEDo a domicilio? \u{1F60A}`;
  }
  if (/(me\s*interesa|la\s*quiero|lo\s*quiero|ap[aá]rtam|opci[oó]n|n[uú]mero|modelo\s*\d|comprar|env[ií]o|delivery)/i.test(lower)) {
    return `\xA1Excelente elecci\xF3n! \u{1F60A} Tenemos disponibilidad inmediata en nuestro inventario. \xBFPrefieres pasar a retirarlo por nuestra tienda en la *Av. Charles de Gaulle No. 133* o deseas que te coordinemos env\xEDo a domicilio con pago contra entrega?`;
  }
  return `\xA1Saludos! \u{1F60A} Bienvenido a *Todo Lapto*. \xBFEn qu\xE9 te podemos ayudar hoy? Dime si buscas una *laptop, impresora, monitor, mouse, teclado o alg\xFAn accesorio* y te env\xEDo el cat\xE1logo completo disponible de inmediato. \u{1F4BB}\u2728`;
}
async function callGeminiApi(options) {
  const geminiKey = getActiveGeminiKey();
  if (!geminiKey) {
    throw new Error("No hay una API Key de Google Gemini configurada.");
  }
  let modelName = options.model || appConfig.aiProvider?.model || "gemini-3.5-flash-lite";
  if (!modelName.startsWith("gemini")) {
    modelName = "gemini-3.5-flash-lite";
  }
  const contents = [];
  if (options.chatMessages && options.chatMessages.length > 0) {
    for (const cm of options.chatMessages) {
      if (cm.content?.trim()) {
        contents.push({
          role: cm.role === "assistant" ? "model" : "user",
          parts: [{ text: cm.content }]
        });
      }
    }
  }
  contents.push({
    role: "user",
    parts: [{ text: options.prompt }]
  });
  const bodyPayload = {
    contents,
    generationConfig: {
      temperature: options.temperature ?? 0.35,
      ...options.jsonMode ? { responseMimeType: "application/json" } : {}
    }
  };
  if (options.sysInstruction) {
    bodyPayload.systemInstruction = {
      parts: [{ text: options.sysInstruction }]
    };
  }
  const t0 = Date.now();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bodyPayload),
    signal: AbortSignal.timeout(35e3)
  });
  const durationMs = Date.now() - t0;
  if (!res.ok) {
    let errMessage = `Gemini HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        errMessage += `: ${errBody.error.message}`;
      }
    } catch {
    }
    recordSystemApiLog({
      service: "AI Engine",
      action: `Gemini Chat (${modelName})`,
      method: "POST",
      url,
      statusCode: res.status,
      success: false,
      durationMs,
      requestPreview: options.prompt.slice(0, 100),
      error: errMessage
    });
    throw new Error(errMessage);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  recordSystemApiLog({
    service: "AI Engine",
    action: `Gemini Chat (${modelName})`,
    method: "POST",
    url,
    statusCode: res.status,
    success: true,
    durationMs,
    requestPreview: options.prompt.slice(0, 100),
    responseSnippet: text.trim().slice(0, 140)
  });
  return { text, modelUsed: modelName };
}
async function callOpenAiChat(options) {
  const model = normalizeAiModel(options.model);
  const isReasoningModel = /^(?:o\d|gpt-5)/i.test(model);
  const openaiUrl = resolveChatCompletionsUrl(
    appConfig.aiProvider?.openaiBaseUrl,
    "https://api.openai.com/v1/chat/completions"
  );
  const messages = [];
  if (options.sys) {
    messages.push({ role: isReasoningModel ? "developer" : "system", content: options.sys });
  }
  if (options.chatMessages && options.chatMessages.length > 0) {
    for (const cm of options.chatMessages) {
      if (cm.content?.trim()) {
        messages.push({ role: cm.role, content: cm.content });
      }
    }
  }
  messages.push({ role: "user", content: options.prompt });
  const bodyPayload = {
    model,
    messages,
    ...isReasoningModel ? { max_completion_tokens: 4096 } : { temperature: options.temperature ?? 0.35, max_tokens: 1024 },
    ...options.jsonMode ? { response_format: { type: "json_object" } } : {}
  };
  const t0 = Date.now();
  const res = await fetch(openaiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${options.openaiKey}`
    },
    body: JSON.stringify(bodyPayload),
    signal: AbortSignal.timeout(3e4)
  });
  const durationMs = Date.now() - t0;
  if (!res.ok) {
    let errorDetail = "";
    try {
      const errBody = await res.json();
      errorDetail = errBody?.error?.message || "";
    } catch {
    }
    const errMessage = `OpenAI HTTP ${res.status}${errorDetail ? `: ${errorDetail}` : ""}`;
    recordSystemApiLog({
      service: "AI Engine",
      action: `OpenAI Chat (${model})`,
      method: "POST",
      url: openaiUrl,
      statusCode: res.status,
      success: false,
      durationMs,
      requestPreview: options.prompt.slice(0, 100),
      error: errMessage,
      responseSnippet: errorDetail.slice(0, 180)
    });
    throw new Error(errMessage);
  }
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || "";
  recordSystemApiLog({
    service: "AI Engine",
    action: `OpenAI Chat (${model})`,
    method: "POST",
    url: openaiUrl,
    statusCode: res.status,
    success: true,
    durationMs,
    requestPreview: options.prompt.slice(0, 100),
    responseSnippet: text.trim().slice(0, 140)
  });
  return { text, modelUsed: model };
}
async function generateTextWithConfiguredAI(options) {
  const providerCfg = appConfig.aiProvider || {
    provider: "gemini",
    model: "gemini-3.5-flash-lite",
    temperature: 0.35
  };
  const temp = options.temperature ?? providerCfg.temperature ?? 0.35;
  const sys = [options.systemInstruction, providerCfg.customInstructions].filter(Boolean).join("\n\n");
  const chosenProvider = providerCfg.provider || "gemini";
  const openaiKey = getActiveOpenAiKey();
  const geminiKey = getActiveGeminiKey();
  if (chosenProvider === "gemini") {
    if (geminiKey) {
      try {
        const geminiResult = await callGeminiApi({
          prompt: options.prompt,
          sysInstruction: sys,
          chatMessages: options.chatMessages,
          jsonMode: options.jsonMode,
          temperature: temp,
          model: providerCfg.model?.startsWith("gemini") ? providerCfg.model : "gemini-3.5-flash-lite"
        });
        if (geminiResult.text.trim()) {
          return { text: geminiResult.text, providerUsed: "gemini", modelUsed: geminiResult.modelUsed };
        }
      } catch (geminiErr) {
        console.warn("\u26A0\uFE0F [Gemini Error, comprobando failover a OpenAI]:", geminiErr.message);
        if (openaiKey) {
          try {
            console.log("\u{1F504} [Auto-Failover to OpenAI]: Reintentando consulta con OpenAI...");
            const oaiResult = await callOpenAiChat({
              prompt: options.prompt,
              sys,
              chatMessages: options.chatMessages,
              jsonMode: options.jsonMode,
              temperature: temp,
              model: DEFAULT_OPENAI_MODEL,
              openaiKey
            });
            if (oaiResult.text.trim()) {
              return { text: oaiResult.text, providerUsed: "openai", modelUsed: oaiResult.modelUsed };
            }
          } catch {
          }
        }
        if (options.allowFallback === false) throw geminiErr;
      }
    } else if (openaiKey) {
      try {
        const oaiResult = await callOpenAiChat({
          prompt: options.prompt,
          sys,
          chatMessages: options.chatMessages,
          jsonMode: options.jsonMode,
          temperature: temp,
          model: providerCfg.model,
          openaiKey
        });
        if (oaiResult.text.trim()) {
          return { text: oaiResult.text, providerUsed: "openai", modelUsed: oaiResult.modelUsed };
        }
      } catch (err) {
        if (options.allowFallback === false) throw err;
      }
    }
  }
  if (chosenProvider === "openai") {
    if (openaiKey) {
      try {
        const oaiResult = await callOpenAiChat({
          prompt: options.prompt,
          sys,
          chatMessages: options.chatMessages,
          jsonMode: options.jsonMode,
          temperature: temp,
          model: providerCfg.model?.startsWith("gpt") || providerCfg.model?.startsWith("o") ? providerCfg.model : DEFAULT_OPENAI_MODEL,
          openaiKey
        });
        if (oaiResult.text.trim()) {
          return { text: oaiResult.text, providerUsed: "openai", modelUsed: oaiResult.modelUsed };
        }
      } catch (openaiErr) {
        console.warn(`\u26A0\uFE0F [OpenAI Error]: ${openaiErr.message}`);
        if (options.allowFallback === false) throw openaiErr;
      }
    } else {
      if (options.allowFallback === false) {
        throw new Error("API Key de OpenAI no configurada.");
      }
    }
  }
  if (!options.jsonMode) {
    const fallbackText = buildResilientSalesBotReply(options.prompt, sys, options.chatMessages);
    return { text: fallbackText, providerUsed: "deterministic", modelUsed: "resilient-sales-engine" };
  }
  throw new Error("No se pudo generar respuesta con la API de OpenAI.");
}
async function transcribeAudioWithOpenAI(base64Audio, mimeType = "audio/ogg") {
  const cleanBase64 = base64Audio.replace(/^data:[^;]+;base64,/, "");
  const cleanMime = mimeType.split(";")[0] || "audio/ogg";
  const openaiKey = getActiveOpenAiKey();
  if (!openaiKey) {
    throw new Error("API Key de OpenAI no configurada para Whisper.");
  }
  const buffer = Buffer.from(cleanBase64, "base64");
  const ext = mimeType.includes("mp4") || mimeType.includes("m4a") ? "m4a" : mimeType.includes("mp3") ? "mp3" : "ogg";
  const formData = new FormData();
  const blob = new Blob([buffer], { type: cleanMime });
  formData.append("file", blob, `voice_note.${ext}`);
  formData.append("model", "whisper-1");
  formData.append("language", "es");
  formData.append(
    "prompt",
    "Todo Lapto, laptop, PC, computadora, Dell, Lenovo ThinkPad, HP, Asus, Acer, Chromebook, MacBook, impresora, Epson, Canon, SSD, RAM, Intel Core i3 i5 i7, Ryzen, Santo Domingo, Charles de Gaulle, precio, garant\xEDa, env\xEDo, transferencia."
  );
  const t0 = Date.now();
  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${openaiKey}` },
    body: formData,
    signal: AbortSignal.timeout(3e4)
  });
  const durationMs = Date.now() - t0;
  if (res.ok) {
    const data = await res.json();
    const text = (data?.text || "").trim();
    recordSystemApiLog({
      service: "AI Engine",
      action: "OpenAI Whisper Transcripci\xF3n Audio",
      method: "POST",
      url: "https://api.openai.com/v1/audio/transcriptions",
      statusCode: res.status,
      success: true,
      durationMs,
      responseSnippet: text.slice(0, 140)
    });
    return text;
  }
  const errBody = await res.text().catch(() => "");
  recordSystemApiLog({
    service: "AI Engine",
    action: "OpenAI Whisper Transcripci\xF3n Audio",
    method: "POST",
    url: "https://api.openai.com/v1/audio/transcriptions",
    statusCode: res.status,
    success: false,
    durationMs,
    error: `OpenAI Whisper HTTP ${res.status}: ${errBody.slice(0, 300)}`
  });
  throw new Error(`Error en transcripci\xF3n con OpenAI Whisper (HTTP ${res.status}): ${errBody.slice(0, 200)}`);
}
async function analyzeImageWithOpenAI(base64Image, mimeType = "image/jpeg", promptText, jsonMode = false) {
  const cleanBase64 = base64Image.replace(/^data:[^;]+;base64,/, "");
  const cleanMime = mimeType.split(";")[0] || "image/jpeg";
  const openaiKey = getActiveOpenAiKey();
  if (!openaiKey) {
    throw new Error("API Key de OpenAI no configurada para an\xE1lisis de imagen con Visi\xF3n.");
  }
  const dataUri = `data:${cleanMime};base64,${cleanBase64}`;
  const openaiUrl = resolveChatCompletionsUrl(
    appConfig.aiProvider?.openaiBaseUrl,
    "https://api.openai.com/v1/chat/completions"
  );
  const model = appConfig.aiProvider?.model === "gpt-4o" ? "gpt-4o" : "gpt-4o-mini";
  const t0 = Date.now();
  const res = await fetch(openaiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${openaiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: promptText },
            { type: "image_url", image_url: { url: dataUri } }
          ]
        }
      ],
      ...jsonMode ? { response_format: { type: "json_object" } } : {}
    }),
    signal: AbortSignal.timeout(3e4)
  });
  const durationMs = Date.now() - t0;
  if (res.ok) {
    const data = await res.json();
    const text = (data?.choices?.[0]?.message?.content || "").trim();
    recordSystemApiLog({
      service: "AI Engine",
      action: `OpenAI Vision (${model})`,
      method: "POST",
      url: openaiUrl,
      statusCode: res.status,
      success: true,
      durationMs,
      responseSnippet: text.slice(0, 140)
    });
    return text;
  }
  const errBody = await res.text().catch(() => "");
  recordSystemApiLog({
    service: "AI Engine",
    action: `OpenAI Vision (${model})`,
    method: "POST",
    url: openaiUrl,
    statusCode: res.status,
    success: false,
    durationMs,
    error: `OpenAI Vision HTTP ${res.status}: ${errBody.slice(0, 300)}`
  });
  throw new Error(`Error en an\xE1lisis de imagen con OpenAI Vision (HTTP ${res.status}): ${errBody.slice(0, 200)}`);
}
async function analyzeCustomerImageWithVision(base64Image, mimeType = "image/jpeg") {
  const visionPrompt = `Analiza esta imagen y determina qu\xE9 tipo es:

TIPO A \u2014 Comprobante de pago/transferencia bancaria, dep\xF3sito o recibo digital (extrae con m\xE1xima precisi\xF3n el banco, el monto num\xE9rico exacto en pesos sin comas, la fecha exacta en formato YYYY-MM-DD si es legible, el n\xFAmero de referencia/aprobaci\xF3n y la cuenta o titular destino).
TIPO B \u2014 Producto: laptop, accesorio, electr\xF3nico, o un anuncio/flyer/promo de un producto.
TIPO C \u2014 Anuncio o publicaci\xF3n que solicita personal, empleo o vacante (ayudante, vendedor, t\xE9cnico, etc.).
TIPO D \u2014 Cualquier otra cosa (incluyendo hoja de orden de taller/garant\xEDa o equipo da\xF1ado).

Responde \xDANICAMENTE uno de estos JSON exactos, sin texto adicional ni markdown:
A: {"tipo":"comprobante","es_comprobante":true,"banco":"Banreservas | Popular | BHD | Santa Cruz | Qik | Otro","monto":0,"fecha":"YYYY-MM-DD","referencia":"","cuenta_destino":"n\xFAmero o titular destino visible","query_busqueda":"","descripcion":"comprobante de pago"}
B: {"tipo":"producto","es_comprobante":false,"query_busqueda":"MARCA MODELO-EXACTO","descripcion":"descripci\xF3n breve"}
C: {"tipo":"vacante","es_comprobante":false,"query_busqueda":"","descripcion":"puesto que se solicita"}
D: {"tipo":"otro","es_comprobante":false,"query_busqueda":"","descripcion":"descripci\xF3n breve"}`;
  try {
    const rawRes = await analyzeImageWithOpenAI(base64Image, mimeType, visionPrompt, false);
    let p = null;
    try {
      const cleanJson = rawRes.replace(/```json|```/g, "").trim();
      p = JSON.parse(cleanJson);
    } catch {
      const match = rawRes.match(/\{[\s\S]*?\}/);
      if (match) {
        try {
          p = JSON.parse(match[0]);
        } catch {
        }
      }
    }
    if (p) {
      if (p.es_comprobante || p.tipo === "comprobante") {
        const parsedMonto = typeof p.monto === "number" ? p.monto : Number(String(p.monto || "").replace(/[^\d.]/g, "")) || 0;
        const receiptDetails = {
          bank: String(p.banco || "").trim() || void 0,
          amount: parsedMonto > 0 ? parsedMonto : void 0,
          dateStr: String(p.fecha || "").trim() || void 0,
          reference: String(p.referencia || "").trim() || void 0,
          destinationAccount: String(p.cuenta_destino || "").trim() || void 0
        };
        const detailSummary = [
          receiptDetails.bank ? `Banco: ${receiptDetails.bank}` : "",
          receiptDetails.amount ? `Monto: RD$${receiptDetails.amount.toLocaleString()}` : "",
          receiptDetails.dateStr ? `Fecha: ${receiptDetails.dateStr}` : "",
          receiptDetails.reference ? `Ref: ${receiptDetails.reference}` : "",
          receiptDetails.destinationAccount ? `Destino: ${receiptDetails.destinationAccount}` : ""
        ].filter(Boolean).join(" | ");
        return {
          rawJson: p,
          interpretedText: `COMPROBANTE_PAGO${detailSummary ? ` (${detailSummary})` : ""}`,
          isReceipt: true,
          suggestedQuery: "",
          imageType: "comprobante",
          receiptDetails
        };
      }
      if (p.tipo === "vacante") {
        const desc2 = p.descripcion || "solicitud de personal";
        return {
          rawJson: p,
          interpretedText: `El cliente envi\xF3 captura de un anuncio de EMPLEO / VACANTE: ${desc2}`,
          isReceipt: false,
          suggestedQuery: p.query_busqueda || "",
          imageType: "vacante"
        };
      }
      if (p.tipo === "otro") {
        const desc2 = p.descripcion || "imagen enviada";
        return {
          rawJson: p,
          interpretedText: `El cliente envi\xF3 una imagen que no es producto ni comprobante: ${desc2}`,
          isReceipt: false,
          suggestedQuery: p.query_busqueda || "",
          imageType: "otro"
        };
      }
      const desc = p.descripcion || "equipo";
      const query = (p.query_busqueda || "").trim();
      return {
        rawJson: p,
        interpretedText: `El cliente envi\xF3 una imagen de: ${desc}. B\xFAscalo en el INVENTARIO (sugerencia: ${query || desc})`,
        isReceipt: false,
        suggestedQuery: query,
        imageType: "producto"
      };
    }
  } catch (err) {
    console.log("[Vision Analyze Notice]:", err?.message || err);
  }
  return {
    rawJson: null,
    interpretedText: "El cliente envi\xF3 una imagen adjunta.",
    isReceipt: false,
    imageType: "otro"
  };
}
var products = [];
var webPublishedProducts = [];
var aiEnabledBySession = /* @__PURE__ */ new Map();
var transcriptionsByMsgId = /* @__PURE__ */ new Map();
var aiAnalysisByMsgId = /* @__PURE__ */ new Map();
var videoThumbnailsByMsgId = /* @__PURE__ */ new Map();
var mediaCache = /* @__PURE__ */ new Map();
var TRANSCRIPTIONS_CACHE_FILE = path.join(__dirname, ".vendema-transcriptions.json");
function loadPersistedTranscriptions() {
  try {
    if (fs.existsSync(TRANSCRIPTIONS_CACHE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(TRANSCRIPTIONS_CACHE_FILE, "utf-8"));
      if (raw && typeof raw === "object") {
        for (const [k, v] of Object.entries(raw)) {
          if (k && typeof v === "string" && v.trim()) {
            const cleanId = k.replace(/^evo-/, "").trim();
            transcriptionsByMsgId.set(cleanId, v.trim());
            transcriptionsByMsgId.set(`evo-${cleanId}`, v.trim());
          }
        }
      }
    }
  } catch {
  }
  try {
    const auditFile = path.join(__dirname, ".vendema-bot-audit.json");
    if (fs.existsSync(auditFile)) {
      const auditEntries = JSON.parse(fs.readFileSync(auditFile, "utf-8"));
      if (Array.isArray(auditEntries)) {
        for (const entry of auditEntries) {
          const id = String(entry?.incomingMessageId || "").replace(/^evo-/, "").trim();
          const txt = String(entry?.incomingText || "").trim();
          if (id && txt && txt.length > 2 && !txt.startsWith("\u{1F3A4} Nota de voz")) {
            if (!transcriptionsByMsgId.has(id)) {
              transcriptionsByMsgId.set(id, txt);
              transcriptionsByMsgId.set(`evo-${id}`, txt);
            }
          }
        }
      }
    }
  } catch {
  }
}
var transcriptionSaveTimer = null;
function saveTranscriptionForId(msgId, text) {
  if (!msgId || !text || !text.trim()) return;
  const cleanId = msgId.replace(/^evo-/, "").trim();
  if (!cleanId) return;
  const cleanText = text.trim();
  transcriptionsByMsgId.set(cleanId, cleanText);
  transcriptionsByMsgId.set(`evo-${cleanId}`, cleanText);
  if (transcriptionSaveTimer) return;
  transcriptionSaveTimer = setTimeout(() => {
    transcriptionSaveTimer = null;
    try {
      const entries = Array.from(transcriptionsByMsgId.entries()).filter(([k]) => !k.startsWith("evo-")).slice(-800);
      const obj = {};
      for (const [k, v] of entries) obj[k] = v;
      writeFileAtomicSync(TRANSCRIPTIONS_CACHE_FILE, JSON.stringify(obj, null, 2));
    } catch {
    }
  }, 800);
}
loadPersistedTranscriptions();
var conversations = [];
var customers = [
  {
    id: "lead-1",
    name: "Sr Amarante",
    phone: "18495393496",
    lidJid: "255941983395971@lid",
    odooPartnerId: 842,
    address: "Santo Domingo Este",
    zone: "santo_domingo",
    aiEnabled: true,
    totalSpent: 18500,
    ordersCount: 1,
    detectedInterests: ["Laptops", "Cat\xE1logo Odoo"],
    objectionsRecorded: [],
    createdAt: new Date(Date.now() - 1e3 * 60 * 60 * 24 * 2).toISOString(),
    lastInteraction: (/* @__PURE__ */ new Date()).toISOString()
  },
  {
    id: "lead-2",
    name: "Lic. Ana Reyes",
    phone: "18097741290",
    odooPartnerId: 850,
    address: "Av. Anacaona #42, Bella Vista, D.N.",
    zone: "santo_domingo",
    aiEnabled: false,
    totalSpent: 22e3,
    ordersCount: 1,
    detectedInterests: ["Dell Latitude", "Equipos Ejecutivos"],
    objectionsRecorded: [],
    notes: "Cliente corporativo, transfiri\xF3 v\xEDa Popular. Espera entrega a domicilio.",
    createdAt: new Date(Date.now() - 1e3 * 60 * 60 * 24 * 5).toISOString(),
    lastInteraction: (/* @__PURE__ */ new Date()).toISOString()
  }
];
var salesOrders = [
  {
    id: "PED-1789421",
    odooOrderId: 9182,
    clientName: "Lic. Ana Reyes",
    clientPhone: "18097741290",
    products: "DELL LATITUDE 5420 i5",
    productId: 1045,
    totalAmount: 21e3,
    paymentMethod: "transferencia",
    status: "comprobante_recibido",
    address: "Av. Anacaona #42, Bella Vista, Distrito Nacional",
    receiptBank: "Banco Popular",
    receiptRef: "TR-8941295",
    receiptImage: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80",
    createdAt: new Date(Date.now() - 1e3 * 60 * 30).toISOString(),
    updatedAt: new Date(Date.now() - 1e3 * 60 * 5).toISOString(),
    adminNotes: "Comprobante recibido por WhatsApp. Pendiente de verificaci\xF3n en el portal bancario."
  },
  {
    id: "PED-1789410",
    odooOrderId: 9175,
    clientName: "Roberto G\xF3mez",
    clientPhone: "18093321144",
    products: "Acer Chrobook C771 (2 unidades)",
    productId: 1052,
    totalAmount: 11998,
    paymentMethod: "contra_entrega",
    status: "aprobado",
    address: "Residencial Las Praderas, Mz 4 Edif B apt 301, Santo Domingo Este",
    deliveryNotes: "Entrega en la tarde despu\xE9s de las 3:00 PM. Paga en efectivo exacto.",
    createdAt: new Date(Date.now() - 1e3 * 60 * 60 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 1e3 * 60 * 60 * 2).toISOString(),
    adminNotes: "Asignado a mensajer\xEDa local. Sale en ruta de la tarde."
  }
];
var learnedInsights = [
  {
    id: "learn-1",
    category: "objeciones_garantia",
    triggerPhrase: "\xBFQu\xE9 garant\xEDa tienen los equipos reacondicionados?",
    winningPitch: "Resaltar que todos los equipos pasan por prueba t\xE9cnica de 25 puntos y cuentan con 6 meses de garant\xEDa con respaldo directo en nuestra tienda f\xEDsica de la Av. Charles de Gaulle #133.",
    counterObjection: "El cliente duda de la durabilidad de usados. La menci\xF3n del local f\xEDsico y 6 meses cierra la objeci\xF3n en 92% de los casos.",
    successRate: 92,
    occurrences: 48,
    tags: ["garantia", "usados", "confianza"],
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  },
  {
    id: "learn-2",
    category: "envios_provincias",
    triggerPhrase: "\xBFHacen contra entrega en Santiago / San Crist\xF3bal / La Vega?",
    winningPitch: "Explicar cordialmente que fuera del Gran Santo Domingo los env\xEDos son por mensajer\xEDa asegurada (MetroPac / Caribe Tours) previo dep\xF3sito, y que se env\xEDa video y foto de prueba del equipo encendido con el nombre del cliente antes de despachar.",
    counterObjection: "El cliente quiere pagar al recibir en el interior. Al ofrecer fotos y video del empaque con su nombre, la tasa de transferencia aumenta.",
    successRate: 78,
    occurrences: 63,
    tags: ["envios", "provincias", "transferencia"],
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  },
  {
    id: "learn-3",
    category: "precio_y_presupuesto",
    triggerPhrase: "Tengo un presupuesto econ\xF3mico de menos de 10,000 pesos",
    winningPitch: "Ofrecer directamente las Chromebooks disponibles en vitrina (EDU GEAR M4 desde RD$4,000, Dell Chromebook P22T a RD$5,600 o Acer C771 a RD$5,999).",
    counterObjection: "Mostrar primero las opciones reales en stock dentro de su rango exacto de presupuesto.",
    successRate: 88,
    occurrences: 39,
    tags: ["presupuesto", "economica", "chromebook"],
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  },
  {
    id: "learn-4",
    category: "cierre_upsell",
    triggerPhrase: "El cliente confirma que quiere una laptop antes de pagar",
    winningPitch: "Ofrecer inmediatamente un accesorio en stock de vitrina (Mouse Dell Original RD$400, Bulto/Mochila o Cooling Pad RD$600).",
    counterObjection: "No insistir si dice que no, pero proponerlo una sola vez aumenta el ticket promedio en 35%.",
    successRate: 86,
    occurrences: 52,
    tags: ["upsell", "mochila", "mouse"],
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  }
];
var followUps = [];
var processedMessageIds = /* @__PURE__ */ new Map();
var PROCESSED_IDS_FILE = path.join(__dirname, ".vendema-processed-ids.json");
var idempotencyLedger = /* @__PURE__ */ new Map();
try {
  if (fs.existsSync(PROCESSED_IDS_FILE)) {
    const raw = JSON.parse(fs.readFileSync(PROCESSED_IDS_FILE, "utf-8"));
    const cutoff = Date.now() - 24 * 60 * 60 * 1e3;
    if (raw && typeof raw === "object") {
      for (const [k, val] of Object.entries(raw)) {
        if (typeof val === "number" && val > cutoff) {
          processedMessageIds.set(k, val);
        } else if (val && typeof val === "object" && typeof val.processedAt === "number" && val.processedAt > cutoff) {
          processedMessageIds.set(k, val.processedAt);
          idempotencyLedger.set(k, val);
        }
      }
    }
  }
} catch {
}
var saveProcessedIdsTimer = null;
function scheduleSaveProcessedIds() {
  if (saveProcessedIdsTimer) return;
  saveProcessedIdsTimer = setTimeout(() => {
    saveProcessedIdsTimer = null;
    try {
      const cutoff = Date.now() - 12 * 60 * 60 * 1e3;
      const entries = Array.from(processedMessageIds.entries()).filter(([, ts]) => ts > cutoff).slice(-1500);
      writeFileAtomicSync(PROCESSED_IDS_FILE, JSON.stringify(Object.fromEntries(entries)));
    } catch {
    }
  }, 1500);
}
function normalizeMsgIdKey(rawId) {
  return (rawId || "").trim().replace(/^evo-/, "");
}
function markMessageIdProcessed(rawId, contactKeys = [], meta) {
  const cleanId = normalizeMsgIdKey(rawId);
  if (!cleanId) return;
  const now = Date.now();
  processedMessageIds.set(cleanId, now);
  processedMessageIds.set(`evo-${cleanId}`, now);
  for (const k of contactKeys) {
    processedMessageIds.set(`${k}::${cleanId}`, now);
    processedMessageIds.set(`${k}::evo-${cleanId}`, now);
  }
  const existing = idempotencyLedger.get(cleanId);
  idempotencyLedger.set(cleanId, {
    messageId: cleanId,
    correlationId: meta?.correlationId || existing?.correlationId,
    conversationId: meta?.conversationId || existing?.conversationId,
    processedAt: now,
    responseSent: meta?.responseSent ?? existing?.responseSent ?? true,
    orderOrQuoteCreated: meta?.orderOrQuoteCreated ?? existing?.orderOrQuoteCreated ?? false
  });
  scheduleSaveProcessedIds();
}
function unmarkMessageIdProcessedForRetry(rawId, contactKeys = []) {
  const cleanId = normalizeMsgIdKey(rawId);
  if (!cleanId) return;
  processedMessageIds.delete(cleanId);
  processedMessageIds.delete(`evo-${cleanId}`);
  for (const k of contactKeys) {
    processedMessageIds.delete(`${k}::${cleanId}`);
    processedMessageIds.delete(`${k}::evo-${cleanId}`);
  }
  const existing = idempotencyLedger.get(cleanId);
  if (existing) {
    existing.responseSent = false;
  }
  scheduleSaveProcessedIds();
}
function isMessageIdAlreadyProcessed(rawId, contactKeys = []) {
  const cleanId = normalizeMsgIdKey(rawId);
  if (!cleanId) return false;
  const ledgerEntry = idempotencyLedger.get(cleanId);
  if (ledgerEntry && ledgerEntry.responseSent === false) {
    return false;
  }
  if (processedMessageIds.has(cleanId) || processedMessageIds.has(`evo-${cleanId}`)) {
    return true;
  }
  return contactKeys.some(
    (k) => processedMessageIds.has(`${k}::${cleanId}`) || processedMessageIds.has(`${k}::evo-${cleanId}`)
  );
}
var keywordsLaptop = [
  "chromebook",
  "thinkpad",
  "ideapad",
  "latitude",
  "macbook",
  "edu gear",
  "edugear",
  "evvo",
  "yoga",
  "probook",
  "elitebook",
  "inspiron",
  "precision",
  "vostro",
  "aspire",
  "travelmate",
  "alienware",
  "chrobook",
  "c771",
  "thinkpad x131",
  "thinkpad 11e",
  "thinkpad t4",
  "thinkpad t47",
  "thinkpad e5",
  "thinkpad x1",
  "thinkbook",
  "hp 15-",
  "hp 14-",
  "hp 14dq",
  "hp envy",
  "hp stream",
  "hp notebook",
  "hp victus",
  "dell chromebook",
  "dell latitude",
  "dell inspiron",
  "dell precision",
  "lenovo 100e",
  "lenovo n22",
  "lenovo n23",
  "lenovo n24",
  "lenovo thinkpad",
  "lenovo ideapad",
  "lenovo yoga",
  "lenovo flex",
  "laptop",
  "notebook",
  "asus c203",
  "touchsmart",
  "satellite",
  "surface"
];
var keywordsExcluir = [
  "cargador",
  "bateria",
  "bater\xEDa",
  "monitor",
  "teclado",
  "mouse",
  "cartucho",
  "impresora",
  "memoria usb",
  "pieza",
  "caddy",
  "stand",
  "soporte",
  "bulto",
  "stuche",
  "estuche",
  "funda",
  "candado",
  "lock",
  "cooling pad",
  "cooler",
  "bracket",
  "hub usb",
  "estacion de acoplamiento",
  "estaci\xF3n de acoplamiento",
  "headset",
  "mdp to vga",
  "combo teclado",
  "cover lenovo",
  "sky devices",
  "board lenovo",
  "board ",
  "mouse pad",
  "alfombra",
  "liteon",
  "ssd",
  "ngff",
  "solid state",
  "tablet acer b1",
  "xtrike",
  "concentrador usb",
  "hp cargador",
  "hp-318",
  "pantalla 11.",
  "pantalla 14.",
  "pantalla 15.",
  "sleeve",
  "mesa ",
  "desktop",
  "thinkcentro",
  "thinkcentre",
  "all in one"
];
var keywordsRed = [
  "repetidor",
  "router",
  "antena wifi",
  "wireless-n",
  "ethernet adapter",
  "rj45",
  "300mbps",
  "linkzone",
  "alcatel link",
  "hotspot",
  "switch ",
  "wifi"
];
var keywordsMonitor = ["monitor", "pantalla"];
var keywordsImpresora = [
  "impresora",
  "impresoras",
  "printer",
  "printers",
  "ecotank",
  "smart tank",
  "deskjet",
  "laserjet",
  "pixma",
  "ink tank",
  "officejet"
];
function isPrinterSupplyOrConsumable(name, odooCateg = "") {
  const n = (name || "").toLowerCase().trim();
  const c = (odooCateg || "").toLowerCase().trim();
  return (/\b(cartucho|cartuchos|tinta|tintas|toner|t[oó]ner|botella\s*de\s*tinta|ink\s*tinta|cinta\s*para\s*impresora|cabezal)\b/i.test(
    n
  ) || /\b(tinta|toner|t[oó]ner|cartucho|consumible)\b/i.test(c)) && !/^(impresora|multifuncional|printer)\b/i.test(n);
}
function isActualPrinterMachine(name, odooCateg = "") {
  const n = (name || "").toLowerCase().trim();
  const c = (odooCateg || "").toLowerCase().trim();
  if (/\b(teclado|teclados|keyboard|mouse|rat[oó]n|combo\s*teclado|cable|cables|cord[oó]n|cargador|ups\b|power\s*bank|bater[ií]a|adaptador|hub\b|soporte|mesa|mochila|bulto|funda|bocina|speaker|aud[ií]fono|headset)\b/i.test(
    n
  )) {
    return false;
  }
  if (isPrinterSupplyOrConsumable(n, c)) {
    return false;
  }
  if (/\b(para\s+impresoras?|de\s+impresoras?)\b/i.test(n) && !/^(impresora|multifuncional|printer)\b/i.test(n)) {
    return false;
  }
  return keywordsImpresora.some((k) => n.includes(k)) || /\b(multifuncional|multifuncionales|todo-en-uno|todo\s*en\s*uno)\b/i.test(n) && /\b(impresora|hp|epson|canon|brother|deskjet|laserjet|ecotank|smart\s*tank|pixma|copia|escaner|esc[aá]ner)\b/i.test(
    n
  ) || c.includes("impresora") || c.includes("printer");
}
function detectProductBrand(name, odooBrandName = "", desc = "") {
  const combined = `${odooBrandName} ${name} ${desc}`.toLowerCase();
  if (odooBrandName && odooBrandName.trim().length > 1 && odooBrandName !== "-") {
    if (/\bedu\s*gear\b/i.test(name)) return "Edu Gear";
    return odooBrandName.trim();
  }
  if (/\bdell\b|\blatitude\b|\binspiron\b|\bprecision\b|\bvostro\b|\balienware\b/i.test(combined)) return "Dell";
  if (/\blenovo\b|\bthinkpad\b|\bideapad\b|\bthinkcentre\b|\bthinkcentro\b|\byoga\b/i.test(combined)) return "Lenovo";
  if (/\bhp\b|\bprobook\b|\belitebook\b|\benvy\b|\bpavilion\b|\bstream\b|\bvictus\b|\bzbook\b|\btouchsmart\b/i.test(combined)) return "HP";
  if (/\basus\b|\bc203x\b/i.test(combined)) return "Asus";
  if (/\bacer\b|\bc771\b|\baspire\b|\btravelmate\b/i.test(combined)) return "Acer";
  if (/\bapple\b|\bmacbook\b|\bipad\b|\biphone\b/i.test(combined)) return "Apple";
  if (/\bedu\s*gear\b/i.test(combined)) return "Edu Gear";
  if (/\bevvo\b/i.test(combined)) return "EVVO";
  if (/\bsamsung\b|\bgalaxy\b/i.test(combined)) return "Samsung";
  if (/\btoshiba\b|\bsatellite\b/i.test(combined)) return "Toshiba";
  if (/\bmicrosoft\b|\bsurface\b/i.test(combined)) return "Microsoft";
  return "Gen\xE9rico / Multimarca";
}
function classifyProductCondition(p, category, odooAttrs, cleanEcomDesc) {
  const attrCond = (odooAttrs["Condici\xF3n"] || odooAttrs["Condicion"] || "").toLowerCase();
  const textCombined = `${p.name || ""} ${p.description_sale || ""} ${cleanEcomDesc}`.toLowerCase();
  if (attrCond.includes("nueva") || attrCond.includes("nuevo")) {
    return {
      condition: "Nuevo",
      conditionDetail: "Nuevo de Caja (Marcado en Odoo: Nueva \u2014 Garant\xEDa 1 a\xF1o)"
    };
  }
  if (attrCond.includes("usada") || attrCond.includes("usado") || attrCond.includes("refurbished")) {
    return {
      condition: "Usado / Reacondicionado",
      conditionDetail: `Usado / Reacondicionado Clase A (Marcado en Odoo: ${odooAttrs["Condici\xF3n"] || "Usada"} \u2014 Garant\xEDa 6 meses)`
    };
  }
  if (/\b(nuevo|nueva|nuevos|sellado|en caja)\b/i.test(textCombined) && !/\b(usado|usada|reacondicionado)\b/i.test(textCombined)) {
    return {
      condition: "Nuevo",
      conditionDetail: "Nuevo de Caja (Garant\xEDa 1 a\xF1o)"
    };
  }
  if (category === "laptop") {
    return {
      condition: "Usado / Reacondicionado",
      conditionDetail: "Usado / Reacondicionado Importado Clase A (Prueba de 25 puntos \u2014 Garant\xEDa 6 meses)"
    };
  }
  if (category === "red" || /\b(mouse|teclado|combo|hub|adaptador|cable|mochila|bulto|funda|estuche|cooling|stand|soporte|aud[ií]fono|headset|karaoke|barra de sonido|repetidor|router|candado|control|ups|cartucho|cartuchos|tinta|tintas|toner|t[oó]ner)\b/i.test(
    textCombined
  )) {
    return {
      condition: "Nuevo",
      conditionDetail: "Nuevo en Caja"
    };
  }
  return {
    condition: "Usado / Reacondicionado",
    conditionDetail: "Reacondicionado / Verificado (Garant\xEDa Todo Lapto)"
  };
}
function classifyProductUseCases(name, price, category, odooCategName, specsText) {
  const combined = `${name} ${odooCategName} ${specsText}`.toLowerCase();
  if (category !== "laptop") {
    const uses = [];
    if (/\bgaming\b|\bgame\b|\brgb\b|\bjuego/i.test(combined)) uses.push("Gaming / Juegos");
    if (category === "monitor") uses.push("Oficina / Trabajo", "Estudios / Hogar");
    if (category === "impresora") uses.push("Oficina / Negocios", "Estudios / Tareas");
    if (category === "red") uses.push("Hogar / Oficina (Internet y Wi-Fi)");
    if (uses.length === 0) uses.push("Complemento / Uso General");
    return uses;
  }
  const useCases = [];
  const isChromebookOrBasic = /\bchromebook\b|\bchrobook\b|\bceleron\b|\bpentium\b|\barmv7\b|\bmediatk\b|\bmediatek\b|\ba4-\b|\bedu\s*gear\b|\bstream\b|\bc203x\b|\bc771\b|\b100e\b|\bn23\b|\b11e\b/i.test(
    combined
  ) || price <= 9500;
  if (isChromebookOrBasic) {
    return ["Estudios / Escolar / Tareas / Uso B\xE1sico Diario"];
  }
  const has8GbOrMoreRam = /\b(?:8|12|16|24|32|64)\s*gb(?:\s*(?:de\s*)?ram)?\b(?!\s*(?:ssd|emmc|hdd|disco|almacenamiento))/i.test(combined);
  const has16GbOrMoreRam = /\b(?:16|24|32|64)\s*gb(?:\s*(?:de\s*)?ram)?\b(?!\s*(?:ssd|emmc|hdd|disco|almacenamiento))/i.test(combined);
  const isOfficeAndUniversity = /\bi3\b|\bi5\b|\bi7\b|\bi9\b|\bryzen\b|\blatitude\b|\bthinkpad\b|\bprobook\b|\belitebook\b|\bideapad\b|\benvy\b|\bthinkcentre\b|\bthinkcentro\b/i.test(
    combined
  ) || has8GbOrMoreRam || price >= 1e4;
  const isHeavyMultitaskOrDesign = /\bi5-(?:8|10|11|12|13)\d{2}|\bi7\b|\bi9\b|\bryzen\s*[579]\b|\b256\s*gb\b|\b512\s*gb\b|\b1\s*tb\b|\bzbook\b|\benvy\b|\b5420\b|\b5510\b|\b5511\b|\b5310\b|\be5570\b|\b850\s*g4\b|\bl490\b|\bt490\b|\bt14s?\b/i.test(
    combined
  ) || has16GbOrMoreRam || price >= 16500;
  const isGamingCapable = odooCategName.toLowerCase().includes("gaming") || /\bgaming\b|\bgamer\b|\bvictus\b|\balienware\b|\b10300h\b|\b6820hq\b|\bzbook\b|\benvy\s*x360\b|\bi7-(?:10|11|12|13)\d{2}|\brtx\b|\bgtx\b|\bnvidia\b/i.test(
    combined
  ) || has16GbOrMoreRam && /\bi7\b|\bi9\b|\bryzen\s*[79]\b/i.test(combined) || price >= 21e3;
  if (isOfficeAndUniversity) {
    useCases.push("Oficina / Trabajo / Negocios / Contabilidad / Universidad");
  }
  if (isHeavyMultitaskOrDesign) {
    useCases.push("Programaci\xF3n / Multitarea Avanzada / Dise\xF1o");
  }
  if (isGamingCapable) {
    useCases.push("Gaming Ligero-Medio / Alto Rendimiento");
  }
  if (useCases.length === 0) {
    useCases.push("Estudios / Oficina / Uso Diario");
  }
  return useCases;
}
function categorizeOdooProduct(name, odooCategName = "") {
  const nombre = (name || "").toLowerCase();
  const categ = (odooCategName || "").toLowerCase();
  const isExcludedPart = keywordsExcluir.some((k) => nombre.includes(k));
  if ((categ.includes("laptop") || categ.includes("portatil") || categ.includes("port\xE1til") || categ.includes("computadora") || categ.includes("notebook")) && !isExcludedPart) {
    return "laptop";
  }
  if (categ.includes("monitor") || categ.includes("pantalla")) {
    return "monitor";
  }
  if (isActualPrinterMachine(nombre, categ)) {
    return "impresora";
  }
  if (keywordsLaptop.some((k) => nombre.includes(k)) && !isExcludedPart && !isPrinterSupplyOrConsumable(nombre, categ)) {
    return "laptop";
  }
  if (keywordsMonitor.some((k) => nombre.includes(k))) {
    return "monitor";
  }
  if (keywordsRed.some((k) => nombre.includes(k))) {
    return "red";
  }
  return "accesorio";
}
var activeOdooRequests = 0;
var MAX_CONCURRENT_ODOO_REQUESTS = 2;
var odooRequestQueue = [];
async function acquireOdooSlot() {
  if (activeOdooRequests < MAX_CONCURRENT_ODOO_REQUESTS) {
    activeOdooRequests++;
    return;
  }
  await new Promise((resolve) => odooRequestQueue.push(resolve));
  activeOdooRequests++;
}
function releaseOdooSlot() {
  activeOdooRequests = Math.max(0, activeOdooRequests - 1);
  const next = odooRequestQueue.shift();
  if (next) next();
}
var MAX_SYSTEM_API_LOGS = 400;
var systemApiLogs = [];
function classifyErrorSeverityAndCategory(success, statusCode, errorText) {
  if (success && (!statusCode || statusCode < 400)) {
    return { severity: "INFO" };
  }
  const errLower = (errorText || "").toLowerCase();
  if (statusCode === 401 || statusCode === 403 || errLower.includes("incorrect api key") || errLower.includes("unauthorized")) {
    return { severity: "CRITICAL", errorCategory: "AUTH_ERROR" };
  }
  if (statusCode === 429 || errLower.includes("rate limit") || errLower.includes("quota")) {
    return { severity: "HIGH", errorCategory: "RATE_LIMIT" };
  }
  if (errLower.includes("connection closed") || errLower.includes("socket") || errLower.includes("econnrefused")) {
    return { severity: "HIGH", errorCategory: "CONNECTION_ERROR" };
  }
  if (errLower.includes("timeout") || errLower.includes("aborted")) {
    return { severity: "MEDIUM", errorCategory: "TIMEOUT" };
  }
  if (statusCode && statusCode >= 500) {
    return { severity: "HIGH", errorCategory: "UPSTREAM_ERROR" };
  }
  return { severity: "MEDIUM", errorCategory: "GENERAL_ERROR" };
}
var activeCorrelationIdContext = void 0;
function recordSystemApiLog(log) {
  const autoClassified = classifyErrorSeverityAndCategory(log.success, log.statusCode, log.error || log.responseSnippet);
  const entry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    ...log,
    correlationId: log.correlationId || activeCorrelationIdContext,
    severity: log.severity || autoClassified.severity,
    errorCategory: log.errorCategory || autoClassified.errorCategory,
    requestPreview: log.requestPreview ? sanitizeSecretsInText(log.requestPreview) : void 0,
    responseSnippet: log.responseSnippet ? sanitizeSecretsInText(log.responseSnippet) : void 0,
    error: log.error ? sanitizeSecretsInText(log.error) : void 0
  };
  systemApiLogs.unshift(entry);
  if (systemApiLogs.length > MAX_SYSTEM_API_LOGS) {
    systemApiLogs.pop();
  }
  return entry;
}
function recordDiagnosticStage(params) {
  return recordSystemApiLog({
    service: params.service || "Backend",
    action: `[${params.stage}] ${params.details || params.stage}`,
    method: "TRACE",
    target: params.customer || params.conversationId,
    statusCode: params.success === false ? 500 : 200,
    success: params.success !== false,
    durationMs: params.durationMs ?? 0,
    requestPreview: `correlation_id: ${params.correlationId} | stage: ${params.stage} | msgId: ${params.messageId || "N/A"}`,
    responseSnippet: params.details,
    error: params.error,
    correlationId: params.correlationId,
    stage: params.stage,
    severity: params.severity || (params.success === false ? "HIGH" : "INFO"),
    module: params.module || "pipeline",
    customer: params.customer,
    conversationId: params.conversationId,
    messageId: params.messageId
  });
}
recordSystemApiLog({
  service: "Backend",
  action: "Inicializaci\xF3n de Monitor y Cola Persistente (Fase 1)",
  method: "SYS",
  statusCode: 200,
  success: true,
  durationMs: 0,
  severity: "INFO",
  module: "boot",
  requestPreview: "M\xF3dulo centralizado de diagn\xF3stico, cola persistente y trazabilidad correlation_id activo",
  responseSnippet: "Monitoreando Backend, Supabase, Evolution API, OpenAI y Odoo ERP"
});
async function callOdoo(service, method, args, maxRetries = 3) {
  await acquireOdooSlot();
  const t0 = Date.now();
  const modelName = args && args.length > 1 ? String(args[1]) : "";
  const rpcAction = args && args.length > 2 ? String(args[2]) : method;
  try {
    const url = appConfig.odoo.url;
    const payload = {
      jsonrpc: "2.0",
      method: "call",
      params: {
        service,
        method,
        args
      }
    };
    let lastErr = null;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 22e3);
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Connection: "keep-alive"
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        if (!res.ok) {
          const errText = await res.text().catch(() => "");
          recordSystemApiLog({
            service: "Odoo ERP",
            action: `Odoo ${rpcAction} (${modelName || service})`,
            method: "POST",
            url,
            statusCode: res.status,
            success: false,
            durationMs: Date.now() - t0,
            requestPreview: `service: ${service}, model: ${modelName}, action: ${rpcAction}`,
            error: `HTTP ${res.status}: ${errText.slice(0, 300)}`,
            responseSnippet: errText.slice(0, 400)
          });
          throw new Error(`Odoo status ${res.status}`);
        }
        const data = await res.json();
        if (data.error) {
          const rpcMsg = data.error.data?.message || data.error.message || JSON.stringify(data.error);
          recordSystemApiLog({
            service: "Odoo ERP",
            action: `Odoo ${rpcAction} (${modelName || service})`,
            method: "POST",
            url,
            statusCode: res.status,
            success: false,
            durationMs: Date.now() - t0,
            requestPreview: `service: ${service}, model: ${modelName}, action: ${rpcAction}`,
            error: rpcMsg,
            responseSnippet: JSON.stringify(data.error).slice(0, 500)
          });
          throw new Error(rpcMsg);
        }
        recordSystemApiLog({
          service: "Odoo ERP",
          action: `Odoo ${rpcAction} (${modelName || service})`,
          method: "POST",
          url,
          statusCode: res.status,
          success: true,
          durationMs: Date.now() - t0,
          requestPreview: `service: ${service}, model: ${modelName}, action: ${rpcAction}`,
          responseSnippet: Array.isArray(data.result) ? `Array[${data.result.length} registros]` : typeof data.result === "object" ? JSON.stringify(data.result).slice(0, 300) : String(data.result).slice(0, 300)
        });
        return data.result;
      } catch (err) {
        clearTimeout(timeoutId);
        lastErr = err;
        if (attempt === maxRetries) {
          recordSystemApiLog({
            service: "Odoo ERP",
            action: `Odoo ${rpcAction} (${modelName || service})`,
            method: "POST",
            url,
            statusCode: 0,
            success: false,
            durationMs: Date.now() - t0,
            requestPreview: `service: ${service}, model: ${modelName}, action: ${rpcAction}`,
            error: err.message || "Error de conexi\xF3n o timeout con servidor Odoo"
          });
        }
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, attempt * 650));
        }
      }
    }
    throw lastErr;
  } finally {
    releaseOdooSlot();
  }
}
var isOdooSyncRunning = false;
var cachedOdooAttrValues = [];
var cachedOdooAttrLines = [];
var lastOdooAttrsSync = 0;
async function syncOdooInventory() {
  if (isOdooSyncRunning) return products;
  isOdooSyncRunning = true;
  try {
    let webWarehouseId = 1;
    try {
      const webWh = await callOdoo("object", "execute_kw", [
        appConfig.odoo.db,
        appConfig.odoo.uid,
        appConfig.odoo.apiKey,
        "website",
        "search_read",
        [[]],
        { fields: ["id", "warehouse_id"], limit: 1 }
      ]);
      if (Array.isArray(webWh) && webWh[0]?.warehouse_id?.[0]) {
        webWarehouseId = Number(webWh[0].warehouse_id[0]) || 1;
      }
    } catch {
      webWarehouseId = 1;
    }
    const now = Date.now();
    const shouldRefreshAttrs = cachedOdooAttrValues.length === 0 || cachedOdooAttrLines.length === 0 || now - lastOdooAttrsSync > 1e3 * 60 * 30;
    const odooContext = { warehouse: webWarehouseId };
    let odooProductRecords = await callOdoo("object", "execute_kw", [
      appConfig.odoo.db,
      appConfig.odoo.uid,
      appConfig.odoo.apiKey,
      "product.template",
      "search_read",
      [[["virtual_available", ">", 0], ["sale_ok", "=", true], ["active", "=", true], ["website_published", "=", true]]],
      {
        fields: [
          "name",
          "list_price",
          "virtual_available",
          "qty_available",
          "website_url",
          "description_sale",
          "description_ecommerce",
          "product_variant_id",
          "website_published",
          "categ_id",
          "brand_id"
        ],
        limit: 1e3,
        order: "list_price asc",
        context: odooContext
      }
    ]);
    if (!Array.isArray(odooProductRecords) || odooProductRecords.length === 0) {
      odooProductRecords = await callOdoo("object", "execute_kw", [
        appConfig.odoo.db,
        appConfig.odoo.uid,
        appConfig.odoo.apiKey,
        "product.template",
        "search_read",
        [[["virtual_available", ">", 0], ["sale_ok", "=", true], ["active", "=", true]]],
        {
          fields: [
            "name",
            "list_price",
            "virtual_available",
            "qty_available",
            "website_url",
            "description_sale",
            "description_ecommerce",
            "product_variant_id",
            "website_published",
            "categ_id",
            "brand_id"
          ],
          limit: 1e3,
          order: "list_price asc",
          context: odooContext
        }
      ]);
    }
    const [attrValues, attrLines] = await Promise.all([
      shouldRefreshAttrs ? callOdoo("object", "execute_kw", [
        appConfig.odoo.db,
        appConfig.odoo.uid,
        appConfig.odoo.apiKey,
        "product.attribute.value",
        "search_read",
        [[]],
        { fields: ["id", "name", "attribute_id"], limit: 500 }
      ]).catch(() => cachedOdooAttrValues) : Promise.resolve(cachedOdooAttrValues),
      shouldRefreshAttrs ? callOdoo("object", "execute_kw", [
        appConfig.odoo.db,
        appConfig.odoo.uid,
        appConfig.odoo.apiKey,
        "product.template.attribute.line",
        "search_read",
        [[]],
        { fields: ["id", "product_tmpl_id", "attribute_id", "value_ids"], limit: 2e3 }
      ]).catch(() => cachedOdooAttrLines) : Promise.resolve(cachedOdooAttrLines)
    ]);
    if (Array.isArray(attrValues) && attrValues.length > 0) {
      cachedOdooAttrValues = attrValues;
    }
    if (Array.isArray(attrLines) && attrLines.length > 0) {
      cachedOdooAttrLines = attrLines;
      lastOdooAttrsSync = now;
    }
    const attrValMap = /* @__PURE__ */ new Map();
    if (Array.isArray(attrValues)) {
      for (const av of attrValues) {
        if (av.id && av.name) attrValMap.set(av.id, String(av.name).trim());
      }
    }
    const prodAttrsByTmplId = /* @__PURE__ */ new Map();
    if (Array.isArray(attrLines)) {
      for (const al of attrLines) {
        const tmplId = Array.isArray(al.product_tmpl_id) ? al.product_tmpl_id[0] : null;
        const attrName = Array.isArray(al.attribute_id) ? String(al.attribute_id[1] || "").trim() : "";
        if (!tmplId || !attrName) continue;
        const valNames = Array.isArray(al.value_ids) ? al.value_ids.map((vid) => attrValMap.get(vid)).filter(Boolean) : [];
        if (valNames.length > 0) {
          const existing = prodAttrsByTmplId.get(tmplId) || {};
          existing[attrName] = valNames.join(" / ");
          prodAttrsByTmplId.set(tmplId, existing);
        }
      }
    }
    const availableVariantsByTmplId = /* @__PURE__ */ new Map();
    if (Array.isArray(odooProductRecords) && odooProductRecords.length > 0) {
      const tmplIds = odooProductRecords.map((r) => r.id).filter(Boolean);
      try {
        const inStockVariants = await callOdoo("object", "execute_kw", [
          appConfig.odoo.db,
          appConfig.odoo.uid,
          appConfig.odoo.apiKey,
          "product.product",
          "search_read",
          [[["product_tmpl_id", "in", tmplIds], ["free_qty", ">", 0]]],
          { fields: ["id", "product_tmpl_id", "display_name", "free_qty", "lst_price"], limit: 1500, context: odooContext }
        ]);
        if (Array.isArray(inStockVariants)) {
          for (const v of inStockVariants) {
            const tmplId = Array.isArray(v.product_tmpl_id) ? v.product_tmpl_id[0] : null;
            if (!tmplId) continue;
            const freeQ = Math.max(0, Number(v.free_qty) || 0);
            if (freeQ <= 0) continue;
            const vPrice = Number(v.lst_price) || 0;
            const entry = availableVariantsByTmplId.get(tmplId) || {
              configs: [],
              freeQty: 0,
              minPrice: vPrice > 0 ? vPrice : 0,
              variantId: v.id
            };
            entry.freeQty += freeQ;
            if (vPrice > 0 && (entry.minPrice <= 0 || vPrice < entry.minPrice)) {
              entry.minPrice = vPrice;
              entry.variantId = v.id;
            }
            const cfgMatch = String(v.display_name || "").match(/\(([^()]+)\)\s*$/);
            if (cfgMatch && cfgMatch[1] && !entry.configs.includes(cfgMatch[1].trim())) {
              entry.configs.push(cfgMatch[1].trim());
            }
            availableVariantsByTmplId.set(tmplId, entry);
          }
        }
      } catch (varErr) {
        console.warn("[Odoo Variant Stock Sync Info]:", varErr?.message || varErr);
      }
    }
    const mapOdooRecordToProductItem = (p) => {
      const varInfo = availableVariantsByTmplId.get(p.id);
      const totalStock = varInfo ? varInfo.freeQty : Math.max(0, Number(p.virtual_available) || 0);
      const effectivePrice = varInfo && varInfo.minPrice > 0 ? varInfo.minPrice : Number(p.list_price) || 0;
      const odooCatName = Array.isArray(p.categ_id) ? String(p.categ_id[1] || "") : "";
      const odooBrandName = Array.isArray(p.brand_id) ? String(p.brand_id[1] || "") : "";
      const cat = categorizeOdooProduct(p.name || "", odooCatName);
      const odooAttrs = prodAttrsByTmplId.get(p.id) || {};
      const rawSaleDesc = typeof p.description_sale === "string" ? p.description_sale.replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/\s+/g, " ").trim() : "";
      const cleanEcomDesc = typeof p.description_ecommerce === "string" ? p.description_ecommerce.replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/\s+/g, " ").trim() : "";
      const attrSpecsParts = [];
      if (varInfo && varInfo.configs.length > 0) {
        attrSpecsParts.push(`Disponible en: ${varInfo.configs.join(" / ")}`);
      } else {
        if (odooAttrs["Procesador"]) attrSpecsParts.push(`CPU: ${odooAttrs["Procesador"]}`);
        if (odooAttrs["Ram"] || odooAttrs["ram"]) attrSpecsParts.push(`RAM: ${odooAttrs["Ram"] || odooAttrs["ram"]}`);
        if (odooAttrs["Disco"]) attrSpecsParts.push(`Disco: ${odooAttrs["Disco"]}`);
        if (odooAttrs["Pantalla Tactil"] || odooAttrs["Touch"]) {
          attrSpecsParts.push(`Pantalla: ${odooAttrs["Pantalla Tactil"] || odooAttrs["Touch"]}`);
        }
      }
      const specsSummary = [
        rawSaleDesc,
        attrSpecsParts.join(" | "),
        !rawSaleDesc && cleanEcomDesc ? cleanEcomDesc.slice(0, 140) : ""
      ].filter(Boolean).join(" \xB7 ").slice(0, 220);
      const brand = detectProductBrand(p.name || "", odooBrandName, `${rawSaleDesc} ${cleanEcomDesc}`);
      const { condition, conditionDetail } = classifyProductCondition(p, cat, odooAttrs, cleanEcomDesc);
      const useCases = classifyProductUseCases(
        p.name || "",
        Number(p.list_price) || 0,
        cat,
        odooCatName,
        `${rawSaleDesc} ${attrSpecsParts.join(" ")} ${cleanEcomDesc}`
      );
      return {
        id: p.id,
        variantId: varInfo?.variantId || (Array.isArray(p.product_variant_id) ? p.product_variant_id[0] : p.id),
        name: (p.name || "").trim(),
        list_price: effectivePrice,
        virtual_available: totalStock,
        vitrinaStock: totalStock,
        almacenStock: totalStock,
        recepcionStock: 0,
        odooCategory: odooCatName,
        website_url: p.website_url || "",
        image_url: `https://todolapto.com.do/web/image/product.template/${p.id}/image_256`,
        description_sale: rawSaleDesc || specsSummary,
        category: cat,
        website_published: Boolean(p.website_published),
        brand,
        condition,
        conditionDetail,
        specsSummary,
        useCases
      };
    };
    if (Array.isArray(odooProductRecords) && odooProductRecords.length > 0) {
      const mapped = odooProductRecords.map(mapOdooRecordToProductItem).filter((p) => p.virtual_available > 0 && p.list_price > 1);
      products = mapped;
      webPublishedProducts = [];
      const laptopCount = products.filter((p) => p.category === "laptop").length;
      const printerCount = products.filter((p) => p.category === "impresora").length;
      appConfig.odoo.lastSync = (/* @__PURE__ */ new Date()).toISOString();
      appConfig.odoo.connected = true;
      console.log(
        `[Odoo Real-Time Sync]: Loaded ${products.length} in-stock products (${laptopCount} laptops, ${printerCount} impresoras, warehouse #${webWarehouseId})`
      );
      broadcastEvent("inventory_update", { count: products.length, lastSync: appConfig.odoo.lastSync });
    }
  } catch {
  } finally {
    isOdooSyncRunning = false;
  }
  return products;
}
var odooCustomersCache = [];
var lastOdooCustomersSync = 0;
var isOdooCustomersSyncRunning = false;
var odooPartnerByPhoneMap = /* @__PURE__ */ new Map();
function normalizePhoneDigits(phone) {
  if (!phone) return "";
  return phone.replace(/\D/g, "");
}
function findOdooPartnerByPhone(rawPhone) {
  const digits = normalizePhoneDigits(rawPhone);
  if (!digits || digits.length < 7) return null;
  const last10 = digits.slice(-10);
  const last7 = digits.slice(-7);
  if (odooPartnerByPhoneMap.has(last10)) return odooPartnerByPhoneMap.get(last10);
  if (odooPartnerByPhoneMap.has(last7)) return odooPartnerByPhoneMap.get(last7);
  for (const partner of odooCustomersCache) {
    const pDigits = normalizePhoneDigits(partner.phone || "");
    const mDigits = normalizePhoneDigits(partner.mobile || "");
    if (pDigits && (pDigits.endsWith(last10) || last10.endsWith(pDigits) || pDigits.endsWith(last7)) || mDigits && (mDigits.endsWith(last10) || last10.endsWith(mDigits) || mDigits.endsWith(last7))) {
      return partner;
    }
  }
  return null;
}
async function syncOdooCustomers(force = false) {
  const now = Date.now();
  if (!force && odooCustomersCache.length > 0 && now - lastOdooCustomersSync < 1e3 * 60 * 30) {
    return odooCustomersCache;
  }
  if (isOdooCustomersSyncRunning) return odooCustomersCache;
  isOdooCustomersSyncRunning = true;
  const domain = [[
    "|",
    ["customer_rank", ">", 0],
    "|",
    ["phone", "!=", false],
    ["mobile", "!=", false]
  ]];
  try {
    let result = null;
    try {
      result = await callOdoo("object", "execute_kw", [
        appConfig.odoo.db,
        appConfig.odoo.uid,
        appConfig.odoo.apiKey,
        "res.partner",
        "search_read",
        domain,
        {
          fields: ["id", "name", "phone", "mobile", "email", "city", "street", "customer_rank", "sale_order_count"],
          limit: 600,
          order: "id desc"
        }
      ]);
    } catch {
      result = await callOdoo("object", "execute_kw", [
        appConfig.odoo.db,
        appConfig.odoo.uid,
        appConfig.odoo.apiKey,
        "res.partner",
        "search_read",
        domain,
        {
          fields: ["id", "name", "phone", "mobile", "email", "city", "street", "customer_rank"],
          limit: 600,
          order: "id desc"
        }
      ]);
    }
    if (Array.isArray(result) && result.length > 0) {
      odooCustomersCache = result;
      lastOdooCustomersSync = now;
      odooPartnerByPhoneMap.clear();
      for (const p of result) {
        const pDigits = normalizePhoneDigits(p.phone || "");
        const mDigits = normalizePhoneDigits(p.mobile || "");
        if (pDigits && pDigits.length >= 7) {
          odooPartnerByPhoneMap.set(pDigits.slice(-10), p);
          odooPartnerByPhoneMap.set(pDigits.slice(-7), p);
        }
        if (mDigits && mDigits.length >= 7) {
          odooPartnerByPhoneMap.set(mDigits.slice(-10), p);
          odooPartnerByPhoneMap.set(mDigits.slice(-7), p);
        }
      }
      console.log(`[Odoo Customers Sync]: Sincronizados ${result.length} clientes reales desde res.partner.`);
      broadcastEvent("customers_update", { count: result.length, lastSync: new Date(now).toISOString() });
    }
  } catch {
  } finally {
    isOdooCustomersSyncRunning = false;
  }
  return odooCustomersCache;
}
async function findOrCreateOdooCustomerByPhone(rawPhone, nameFallback) {
  const cleanDigits = normalizePhoneDigits(rawPhone);
  if (!cleanDigits || cleanDigits.length < 10) {
    console.warn(`[Odoo Deduplication Warning]: Tel\xE9fono inv\xE1lido o incompleto ("${rawPhone}"). No se crear\xE1 cliente en Odoo sin tel\xE9fono.`);
    return null;
  }
  const stdPhone = cleanDigits.length === 10 ? `1${cleanDigits}` : cleanDigits;
  const last10 = cleanDigits.slice(-10);
  const last7 = cleanDigits.slice(-7);
  const last7WithDash = `${last7.slice(0, 3)}-${last7.slice(3)}`;
  const cachedMatch = findOdooPartnerByPhone(stdPhone);
  if (cachedMatch) {
    console.log(`[Odoo Deduplication]: Cliente ya existe en cach\xE9 #${cachedMatch.id} (${cachedMatch.name}) para tel\xE9fono ${stdPhone}`);
    return { id: cachedMatch.id, name: cachedMatch.name, isNew: false };
  }
  try {
    const domain = [
      "|",
      "|",
      "|",
      ["phone", "ilike", last10],
      ["mobile", "ilike", last10],
      ["phone", "ilike", last7WithDash],
      ["mobile", "ilike", last7WithDash]
    ];
    const existingPartners = await callOdoo("object", "execute_kw", [
      appConfig.odoo.db,
      appConfig.odoo.uid,
      appConfig.odoo.apiKey,
      "res.partner",
      "search_read",
      [domain],
      { fields: ["id", "name", "phone", "mobile"], limit: 1 }
    ]).catch(() => []);
    if (Array.isArray(existingPartners) && existingPartners.length > 0 && existingPartners[0]?.id) {
      const match = existingPartners[0];
      console.log(`[Odoo Deduplication]: Cliente ya existe en Odoo #${match.id} (${match.name}) para tel\xE9fono ${stdPhone}. Se reutiliza sin duplicar.`);
      odooPartnerByPhoneMap.set(last10, match);
      return { id: match.id, name: match.name, isNew: false };
    }
    const createdId = await callOdoo("object", "execute_kw", [
      appConfig.odoo.db,
      appConfig.odoo.uid,
      appConfig.odoo.apiKey,
      "res.partner",
      "create",
      [
        {
          name: nameFallback || "Cliente WhatsApp",
          phone: stdPhone,
          mobile: stdPhone,
          customer_rank: 1
        }
      ]
    ]);
    if (typeof createdId === "number") {
      const newRecord = {
        id: createdId,
        name: nameFallback || "Cliente WhatsApp",
        phone: stdPhone,
        mobile: stdPhone,
        customer_rank: 1,
        sale_order_count: 0
      };
      odooCustomersCache.unshift(newRecord);
      odooPartnerByPhoneMap.set(last10, newRecord);
      console.log(`[Odoo Customer Created]: Nuevo cliente registrado en Odoo #${createdId} (${newRecord.name}) con tel\xE9fono ${stdPhone}.`);
      return { id: createdId, name: newRecord.name, isNew: true };
    }
  } catch (err) {
    console.log(`[Odoo Customer Notice]: ${err.message}`);
  }
  return null;
}
var rawEvolutionRecordsByMsgId = /* @__PURE__ */ new Map();
var QUOTED_MESSAGES_CACHE_FILE = path.join(__dirname, ".vendema-quoted-messages.json");
var quotedMessagesByMsgId = /* @__PURE__ */ new Map();
function loadPersistedQuotedMessages() {
  try {
    if (fs.existsSync(QUOTED_MESSAGES_CACHE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(QUOTED_MESSAGES_CACHE_FILE, "utf-8"));
      if (raw && typeof raw === "object") {
        for (const [k, v] of Object.entries(raw)) {
          if (k && v && typeof v === "object") {
            const qv = v;
            const cleanK = k.replace(/^evo-/, "");
            const cleanQId = (qv.id || "").replace(/^evo-/, "");
            const isLegacyHeuristic = Boolean(qv.text?.includes("\u{1F4AC} Consultas citadas:")) || Boolean(cleanQId && cleanQId === cleanK);
            if (!isLegacyHeuristic) {
              quotedMessagesByMsgId.set(k, qv);
            }
          }
        }
      }
    }
  } catch {
  }
}
function hydrateQuotedMessageById(msg, messages, customerNameFallback) {
  if (!msg.quotedMessage?.id) return;
  const qId = msg.quotedMessage.id;
  const cleanQId = qId.replace(/^evo-/, "");
  const selfId = (msg.evolutionMessageId || msg.id).replace(/^evo-/, "");
  if (!cleanQId || cleanQId === selfId) return;
  const isPlaceholder = !msg.quotedMessage.text || msg.quotedMessage.text.trim().length === 0 || msg.quotedMessage.text === "\u{1F3A4} Nota de voz citada" || msg.quotedMessage.text === "\u{1F3A4} Nota de voz de WhatsApp" || msg.quotedMessage.text === "\u{1F3A4} Nota de voz anterior";
  if (!isPlaceholder) return;
  const savedTr = transcriptionsByMsgId.get(qId) || transcriptionsByMsgId.get(cleanQId);
  const parent = messages.find(
    (cand) => cand !== msg && !isInternalOrNoiseContent(cand.content) && (cand.id === qId || cand.evolutionMessageId === qId || cand.id === `evo-${cleanQId}` || cand.evolutionMessageId === cleanQId)
  );
  if (parent) {
    const parentTr = parent.transcription || savedTr;
    msg.quotedMessage.text = (parent.type === "audio" && parentTr ? `\u{1F3A4} "${parentTr}"` : parentTr || parent.content) || (parent.type === "image" ? "\u{1F4F7} Foto enviada anteriormente" : parent.type === "audio" ? "\u{1F3A4} Nota de voz citada" : parent.type === "video" ? "\u{1F3A5} Video anterior" : "Mensaje anterior");
    msg.quotedMessage.type = parent.type;
    msg.quotedMessage.mediaUrl = parent.mediaUrl;
    msg.quotedMessage.author = parent.sender === "customer" ? customerNameFallback : "Todo Lapto";
    saveQuotedMessageForId(msg.evolutionMessageId || msg.id, msg.quotedMessage);
  } else if (savedTr) {
    msg.quotedMessage.text = `\u{1F3A4} "${savedTr}"`;
    msg.quotedMessage.type = "audio";
    saveQuotedMessageForId(msg.evolutionMessageId || msg.id, msg.quotedMessage);
  }
}
var quotedSaveTimer = null;
function saveQuotedMessageForId(msgId, qm) {
  if (!msgId || !qm || !qm.text && !qm.id && !qm.mediaBase64) return;
  const cleanId = msgId.replace(/^evo-/, "").trim();
  if (!cleanId) return;
  quotedMessagesByMsgId.set(cleanId, qm);
  quotedMessagesByMsgId.set(`evo-${cleanId}`, qm);
  if (quotedSaveTimer) return;
  quotedSaveTimer = setTimeout(() => {
    quotedSaveTimer = null;
    try {
      const entries = Array.from(quotedMessagesByMsgId.entries()).filter(([k]) => !k.startsWith("evo-")).slice(-500);
      const obj = {};
      for (const [k, v] of entries) obj[k] = v;
      writeFileAtomicSync(QUOTED_MESSAGES_CACHE_FILE, JSON.stringify(obj, null, 2));
    } catch {
    }
  }, 1e3);
}
loadPersistedQuotedMessages();
function parseSingleEvolutionMessage(record, customerNameFallback) {
  if (!record || !record.key) return null;
  const rawMsgObj = record.message || {};
  const msgObj = rawMsgObj.associatedChildMessage?.message || rawMsgObj.ephemeralMessage?.message || rawMsgObj.viewOnceMessage?.message || rawMsgObj.viewOnceMessageV2?.message || rawMsgObj;
  const msgTypeRaw = record.messageType || "";
  if (msgTypeRaw === "protocolMessage" || msgTypeRaw === "senderKeyDistributionMessage" || msgTypeRaw === "reactionMessage" || msgTypeRaw === "albumMessage") {
    return null;
  }
  const fromMe = Boolean(record.key.fromMe);
  const msgId = record.key.id || record.id || `${Date.now()}`;
  rawEvolutionRecordsByMsgId.set(msgId, record);
  if (record.key?.id) {
    rawEvolutionRecordsByMsgId.set(record.key.id, record);
  }
  let type = "text";
  let content = "";
  let mediaUrl;
  let mediaDuration;
  let mediaMimeType;
  let fileName;
  if (msgObj.audioMessage || msgTypeRaw === "audioMessage") {
    type = "audio";
    mediaDuration = msgObj.audioMessage?.seconds || 0;
    mediaMimeType = msgObj.audioMessage?.mimetype || "audio/ogg";
    mediaUrl = `/api/evolution/media/${encodeURIComponent(msgId)}`;
    content = transcriptionsByMsgId.get(msgId) || "\u{1F3A4} Nota de voz de WhatsApp";
  } else if (msgObj.imageMessage || msgTypeRaw === "imageMessage") {
    type = "image";
    content = msgObj.imageMessage?.caption || "";
    mediaMimeType = msgObj.imageMessage?.mimetype || "image/jpeg";
    mediaUrl = `/api/evolution/media/${encodeURIComponent(msgId)}`;
  } else if (msgObj.videoMessage || msgTypeRaw === "videoMessage") {
    type = "video";
    content = msgObj.videoMessage?.caption || "[El cliente envi\xF3 un VIDEO]";
    mediaDuration = msgObj.videoMessage?.seconds || 0;
    mediaMimeType = msgObj.videoMessage?.mimetype || "video/mp4";
    mediaUrl = `/api/evolution/media/${encodeURIComponent(msgId)}?video=true`;
    const rawThumb = msgObj.videoMessage?.jpegThumbnail;
    if (rawThumb) {
      let thumbB64 = "";
      if (typeof rawThumb === "string") {
        thumbB64 = rawThumb;
      } else if (Buffer.isBuffer(rawThumb)) {
        thumbB64 = rawThumb.toString("base64");
      } else if (Array.isArray(rawThumb?.data)) {
        thumbB64 = Buffer.from(rawThumb.data).toString("base64");
      } else if (typeof rawThumb === "object") {
        const vals = Object.values(rawThumb).filter((v) => typeof v === "number");
        if (vals.length > 50) thumbB64 = Buffer.from(vals).toString("base64");
      }
      if (thumbB64 && msgId) {
        videoThumbnailsByMsgId.set(msgId, thumbB64);
      }
    }
  } else if (msgObj.documentMessage || msgTypeRaw === "documentMessage") {
    type = "document";
    fileName = msgObj.documentMessage?.fileName || msgObj.documentMessage?.title || "Documento";
    content = msgObj.documentMessage?.caption || `\u{1F4C4} ${fileName} [El cliente envi\xF3 un DOCUMENTO. El bot no puede verlo.]`;
    mediaMimeType = msgObj.documentMessage?.mimetype || "application/pdf";
    mediaUrl = `/api/evolution/media/${encodeURIComponent(msgId)}`;
  } else if (msgObj.stickerMessage || msgTypeRaw === "stickerMessage") {
    type = "sticker";
    content = "[El cliente envi\xF3 un STICKER.]";
    mediaUrl = `/api/evolution/media/${encodeURIComponent(msgId)}`;
  } else if (msgObj.locationMessage || msgTypeRaw === "locationMessage") {
    type = "location";
    const lat = msgObj.locationMessage?.degreesLatitude;
    const lng = msgObj.locationMessage?.degreesLongitude;
    content = lat && lng ? `\u{1F4CD} Ubicaci\xF3n GPS: https://www.google.com/maps?q=${lat},${lng}` : "[El cliente envi\xF3 una UBICACI\xD3N.]";
  } else if (msgObj.interactiveMessage || msgTypeRaw === "interactiveMessage") {
    type = "text";
    content = msgObj.interactiveMessage?.body?.text || msgObj.interactiveMessage?.header?.title || "Mensaje interactivo";
  } else {
    type = "text";
    content = msgObj.conversation || msgObj.extendedTextMessage?.text || rawMsgObj.ephemeralMessage?.message?.extendedTextMessage?.text || rawMsgObj.ephemeralMessage?.message?.conversation || msgObj.buttonsResponseMessage?.selectedDisplayText || msgObj.listResponseMessage?.title || "";
  }
  if (!content && type === "text") return null;
  let quotedMessage;
  const candidateCtxs = [
    msgObj.extendedTextMessage?.contextInfo,
    msgObj.imageMessage?.contextInfo,
    msgObj.videoMessage?.contextInfo,
    msgObj.audioMessage?.contextInfo,
    msgObj.documentMessage?.contextInfo,
    msgObj.stickerMessage?.contextInfo,
    msgObj.interactiveMessage?.contextInfo,
    msgObj.interactiveResponseMessage?.contextInfo,
    msgObj.buttonsResponseMessage?.contextInfo,
    msgObj.templateButtonReplyMessage?.contextInfo,
    msgObj.listResponseMessage?.contextInfo,
    rawMsgObj.contextInfo,
    rawMsgObj.extendedTextMessage?.contextInfo,
    record.contextInfo,
    record.message?.contextInfo,
    record.message?.extendedTextMessage?.contextInfo,
    rawMsgObj.messageContextInfo,
    record.quotedMessage,
    record.quoted
  ].filter(Boolean);
  const ctx = candidateCtxs.find(
    (c) => c.quotedMessage || c.stanzaId || c.remoteJid === "status@broadcast" || String(c.remoteJid || "").includes("broadcast") || String(c.participant || "").includes("broadcast") || c.externalAdReply || c.quotedMessageId || c.messageAssociation?.parentMessageKey?.id
  ) || candidateCtxs[0];
  const quotedId = ctx?.stanzaId || ctx?.id || ctx?.quotedMessageId || ctx?.messageAssociation?.parentMessageKey?.id || rawMsgObj.messageContextInfo?.messageAssociation?.parentMessageKey?.id || record.quoted?.key?.id || record.quotedMessage?.key?.id;
  const rawQm = ctx?.quotedMessage?.message || ctx?.quotedMessage?.ephemeralMessage?.message || ctx?.quotedMessage?.viewOnceMessage?.message || ctx?.quotedMessage?.viewOnceMessageV2?.message || ctx?.quotedMessage?.documentWithCaptionMessage?.message || ctx?.quotedMessage || record.quotedMessage?.message || record.quotedMessage || record.quoted?.message || record.quoted;
  if (rawQm) {
    const qm = rawQm.message || rawQm.ephemeralMessage?.message || rawQm.viewOnceMessage?.message || rawQm;
    const qText = qm.conversation || qm.extendedTextMessage?.text || qm.text || qm.body || qm.content || qm.caption || qm.imageMessage?.caption || qm.videoMessage?.caption || qm.documentMessage?.caption || qm.documentMessage?.fileName || qm.buttonsResponseMessage?.selectedDisplayText || qm.templateButtonReplyMessage?.selectedDisplayText || qm.listResponseMessage?.title || qm.interactiveResponseMessage?.body?.text || qm.interactiveMessage?.body?.text || qm.editedMessage?.message?.protocolMessage?.editedMessage?.conversation || qm.editedMessage?.message?.protocolMessage?.editedMessage?.extendedTextMessage?.text || (qm.audioMessage ? "\u{1F3A4} Nota de voz citada" : qm.imageMessage ? "\u{1F4F7} Foto citada" : qm.videoMessage ? "\u{1F3A5} Video citado" : qm.documentMessage ? "\u{1F4C4} Documento citado" : qm.stickerMessage ? "\u{1F3F7}\uFE0F Sticker citado" : "");
    const qType = qm.audioMessage ? "audio" : qm.imageMessage ? "image" : qm.videoMessage ? "video" : qm.documentMessage ? "document" : "text";
    let quotedMediaBase64;
    const rawThumb = qm.imageMessage?.base64 || qm.imageMessage?.jpegThumbnail || qm.videoMessage?.base64 || qm.videoMessage?.jpegThumbnail || ctx?.externalAdReply?.thumbnail;
    if (typeof rawThumb === "string" && rawThumb.length > 20) {
      quotedMediaBase64 = rawThumb;
    } else if (rawThumb && typeof rawThumb === "object") {
      try {
        const bytes = Buffer.isBuffer(rawThumb) ? rawThumb : Array.isArray(rawThumb) ? Buffer.from(rawThumb) : rawThumb.data && Array.isArray(rawThumb.data) ? Buffer.from(rawThumb.data) : Buffer.from(Object.values(rawThumb));
        if (bytes.length > 20) {
          quotedMediaBase64 = bytes.toString("base64");
        }
      } catch {
      }
    }
    if (qText || quotedId || quotedMediaBase64) {
      const partPhone = ctx?.participant ? String(ctx.participant).replace(/@.*$/, "").replace(/\D/g, "") : "";
      const isTodoLaptoAuthor = Boolean(ctx?.fromMe) || partPhone && (partPhone === appConfig.evolution.teamPhone || partPhone === appConfig.evolution.adminPhone);
      const isStatusReply = Boolean(
        ctx?.remoteJid === "status@broadcast" || String(ctx?.remoteJid || "").includes("broadcast") || String(ctx?.participant || "").includes("broadcast") || record.key?.remoteJid === "status@broadcast" || rawMsgObj?.messageContextInfo?.messageAssociation?.parentMessageKey?.remoteJid === "status@broadcast" || Array.isArray(ctx?.statusAttributions) && ctx.statusAttributions.length > 0 && ctx?.remoteJid
      );
      quotedMessage = {
        id: quotedId,
        text: qText || (isStatusReply ? "\u{1F4F7} [Foto / Publicaci\xF3n en el Estado de WhatsApp de Todo Lapto]" : ""),
        type: qType,
        author: isStatusReply ? "Estado de WhatsApp de Todo Lapto (Story)" : isTodoLaptoAuthor ? "Todo Lapto" : partPhone ? `+${partPhone}` : customerNameFallback,
        mediaBase64: quotedMediaBase64,
        mediaMimeType: qm.imageMessage?.mimetype || "image/jpeg",
        isStatusReply
      };
    }
  } else if (ctx?.externalAdReply) {
    const adTitle = ctx.externalAdReply.title || "Anuncio de Redes Sociales";
    const adBody = ctx.externalAdReply.body || ctx.externalAdReply.sourceUrl || "";
    const isStatusAd = Boolean(
      ctx.externalAdReply.title?.toLowerCase().includes("estado") || ctx.externalAdReply.body?.toLowerCase().includes("estado")
    );
    quotedMessage = {
      id: quotedId,
      text: `${adTitle}${adBody ? ` \u2014 ${adBody}` : ""}`,
      type: "text",
      author: isStatusAd ? "Estado de WhatsApp de Todo Lapto (Story)" : "\u{1F4E2} Anuncio Citado",
      isStatusReply: isStatusAd
    };
  } else if (msgObj.interactiveMessage?.header?.title) {
    quotedMessage = {
      text: `${msgObj.interactiveMessage.header.title}${msgObj.interactiveMessage.header.subtitle ? ` (${msgObj.interactiveMessage.header.subtitle})` : ""}`,
      type: "text",
      author: "\u{1F4E2} Anuncio / Cat\xE1logo"
    };
  } else if (quotedId) {
    quotedMessage = {
      id: quotedId,
      text: "",
      author: customerNameFallback
    };
  }
  if (quotedMessage) {
    saveQuotedMessageForId(msgId, quotedMessage);
  } else {
    const cachedQuote = quotedMessagesByMsgId.get(msgId) || quotedMessagesByMsgId.get(msgId.replace(/^evo-/, ""));
    if (cachedQuote) {
      quotedMessage = { ...cachedQuote };
    }
  }
  const tsNum = Number(record.messageTimestamp);
  const timestamp = tsNum ? new Date(tsNum > 1e12 ? tsNum : tsNum * 1e3).toISOString() : (/* @__PURE__ */ new Date()).toISOString();
  const cleanMsgId = msgId.replace(/^evo-/, "");
  const savedTranscription = transcriptionsByMsgId.get(msgId) || transcriptionsByMsgId.get(cleanMsgId);
  const savedAiAnalysis = aiAnalysisByMsgId.get(msgId) || aiAnalysisByMsgId.get(cleanMsgId);
  if (type === "audio" && savedTranscription) {
    content = `\u{1F3A4} "${savedTranscription}"`;
  }
  return {
    id: `evo-${msgId}`,
    evolutionMessageId: msgId,
    sender: fromMe ? "assistant" : "customer",
    type,
    content,
    timestamp,
    quotedMessage,
    mediaUrl,
    mediaMimeType,
    mediaDuration,
    transcription: type === "audio" ? savedTranscription : void 0,
    aiAnalysis: savedAiAnalysis,
    metadata: fileName ? { fileName } : void 0
  };
}
var relatedJidsBySession = /* @__PURE__ */ new Map();
var lastInboundLidBySession = /* @__PURE__ */ new Map();
var lidToPhoneMap = /* @__PURE__ */ new Map();
var LID_MAPPINGS_FILE = path.join(__dirname, ".vendema-lid-mappings.json");
function loadLidMappings() {
  try {
    if (fs.existsSync(LID_MAPPINGS_FILE)) {
      const raw = fs.readFileSync(LID_MAPPINGS_FILE, "utf-8");
      const data = JSON.parse(raw);
      for (const [k, v] of Object.entries(data)) {
        if (typeof v === "string") {
          lidToPhoneMap.set(k, v);
          const cleanK = k.replace(/@.*$/, "").replace(/\D/g, "");
          if (cleanK) lidToPhoneMap.set(cleanK, v);
          if (!k.includes("@")) lidToPhoneMap.set(`${k}@lid`, v);
        }
      }
      console.log(`\u{1F4CB} [LID Mappings]: Cargados ${lidToPhoneMap.size} registros de mapeo LID a tel\xE9fono.`);
    }
  } catch (err) {
    console.warn("[LID Mappings Load Warning]:", err?.message || err);
  }
}
function saveLidMappings() {
  try {
    const obj = {};
    for (const [k, v] of lidToPhoneMap.entries()) {
      obj[k] = v;
    }
    writeFileAtomicSync(LID_MAPPINGS_FILE, JSON.stringify(obj, null, 2));
  } catch (err) {
    console.warn("[LID Mappings Save Warning]:", err?.message || err);
  }
}
loadLidMappings();
syncAuthoritativeDominicanTime().catch(() => {
});
function isGenericContactName(name) {
  if (!name) return true;
  const trimmed = name.trim();
  if (trimmed.length < 3) return true;
  const lower = trimmed.toLowerCase();
  return lower === "voc\xEA" || lower === "voce" || lower === "cliente" || lower === "cliente whatsapp" || lower.startsWith("cliente +") || lower.startsWith("whatsapp #") || lower.startsWith("lead ") || lower.startsWith("usuario ") || /^\+?\d+$/.test(trimmed);
}
var isEvoSyncRunning = false;
var lastEvolutionChatsSync = 0;
var evolutionLastKnownState = "unknown";
var evolutionQrCache = {
  qrBase64: null,
  pairingCode: null,
  generatedAt: 0,
  ownerJid: null,
  profileName: null,
  profilePicUrl: null,
  lastMetaFetchAt: 0
};
function isSyntheticTestArtifact(val) {
  if (!val) return false;
  return /^(TEST1_|TEST2_|TEST3_|TEST4_|TEST_|TEST-MSG-|TEST-)/i.test(val) || val.includes("18095550") || val.includes("551199999000") || val === "Cliente Prueba 1" || val === "Cliente Concurrente" || val === "Cliente Auditoria" || val.startsWith("Cliente Lote ");
}
function isDuplicateChatMessage(existingList, newMsg) {
  if (!existingList || existingList.length === 0 || !newMsg) return false;
  const normNewId = normalizeMsgIdKey(newMsg.id);
  const normNewEvoId = normalizeMsgIdKey(newMsg.evolutionMessageId || "");
  const newText = (newMsg.content || "").trim();
  const newTime = new Date(newMsg.timestamp).getTime();
  return existingList.some((m) => {
    const normId = normalizeMsgIdKey(m.id);
    const normEvoId = normalizeMsgIdKey(m.evolutionMessageId || "");
    if (normNewId && (normNewId === normId || normNewId === normEvoId)) return true;
    if (normNewEvoId && (normNewEvoId === normId || normNewEvoId === normEvoId)) return true;
    if (normEvoId && normNewEvoId) return false;
    const sameSide = m.sender === "customer" === (newMsg.sender === "customer");
    if (sameSide && m.type === newMsg.type) {
      if (newText && (m.content || "").trim() === newText) {
        const mTime = new Date(m.timestamp).getTime();
        if (Math.abs(newTime - mTime) <= 6e4) {
          return true;
        }
      }
    }
    return false;
  });
}
function deduplicateMessagesArray(msgs) {
  if (!Array.isArray(msgs) || msgs.length === 0) return [];
  const result = [];
  for (const m of msgs) {
    if (!isDuplicateChatMessage(result, m)) {
      result.push(m);
    }
  }
  return result.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}
function consolidateDuplicateConversations() {
  if (!Array.isArray(conversations) || conversations.length === 0) return false;
  let hasChanges = false;
  for (const conv of conversations) {
    const origCount = conv.messages?.length || 0;
    conv.messages = deduplicateMessagesArray(conv.messages || []);
    if (conv.messages.length !== origCount) {
      hasChanges = true;
    }
  }
  const byPhone = /* @__PURE__ */ new Map();
  const byName = /* @__PURE__ */ new Map();
  const bySession = /* @__PURE__ */ new Map();
  const toRemove = /* @__PURE__ */ new Set();
  for (const conv of conversations) {
    const cleanPhone = (conv.customerPhone || conv.sessionId || "").replace(/@.*$/, "").replace(/\D/g, "");
    const isLid = conv.sessionId.endsWith("@lid") || cleanPhone.length > 13;
    if (!isLid && cleanPhone.length >= 10 && cleanPhone.length <= 13) {
      const std = cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone;
      byPhone.set(std, conv);
      byPhone.set(std.slice(-10), conv);
      bySession.set(conv.sessionId, conv);
      if (!isGenericContactName(conv.customerName)) {
        byName.set(conv.customerName.trim().toLowerCase(), conv);
      }
    }
  }
  for (const conv of conversations) {
    const cleanPhone = (conv.customerPhone || conv.sessionId || "").replace(/@.*$/, "").replace(/\D/g, "");
    const isLid = conv.sessionId.endsWith("@lid") || cleanPhone.length > 13;
    const nameKey = !isGenericContactName(conv.customerName) ? conv.customerName.trim().toLowerCase() : "";
    let primary;
    if (isLid) {
      const mappedPhone = lidToPhoneMap.get(conv.sessionId) || lidToPhoneMap.get(cleanPhone);
      if (mappedPhone) {
        primary = byPhone.get(mappedPhone) || byPhone.get(mappedPhone.slice(-10));
      }
    }
    if (!primary && nameKey) {
      primary = byName.get(nameKey);
    }
    if (!primary && relatedJidsBySession.has(conv.sessionId)) {
      for (const rel of relatedJidsBySession.get(conv.sessionId)) {
        if (bySession.has(rel)) {
          primary = bySession.get(rel);
          break;
        }
      }
    }
    if (primary && primary.sessionId !== conv.sessionId) {
      hasChanges = true;
      toRemove.add(conv.sessionId);
      if (primary.aiEnabled === false || conv.aiEnabled === false) {
        primary.aiEnabled = false;
        aiEnabledBySession.set(primary.sessionId, false);
        if (primary.customerPhone) aiEnabledBySession.set(primary.customerPhone, false);
        aiEnabledBySession.set(conv.sessionId, false);
      }
      for (const m of conv.messages) {
        if (!isDuplicateChatMessage(primary.messages, m)) {
          primary.messages.push(m);
        }
      }
      primary.messages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      if (isGenericContactName(primary.customerName) && !isGenericContactName(conv.customerName)) {
        primary.customerName = conv.customerName;
      }
      if (!primary.profilePicUrl && conv.profilePicUrl) {
        primary.profilePicUrl = conv.profilePicUrl;
      }
      const lastM = primary.messages[primary.messages.length - 1];
      if (lastM) {
        primary.lastTimestamp = lastM.timestamp;
        primary.lastMessagePreview = lastM.content;
        primary.lastMessageType = lastM.type;
      }
      const jSet = relatedJidsBySession.get(primary.sessionId) || /* @__PURE__ */ new Set([primary.sessionId]);
      jSet.add(conv.sessionId);
      if (conv.customerPhone) jSet.add(conv.customerPhone);
      relatedJidsBySession.set(primary.sessionId, jSet);
      if (isLid && primary.customerPhone) {
        lidToPhoneMap.set(conv.sessionId, primary.customerPhone);
        lidToPhoneMap.set(cleanPhone, primary.customerPhone);
        saveLidMappings();
      }
    } else if (!isLid && cleanPhone.length >= 10 && cleanPhone.length <= 13) {
      const std = cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone;
      byPhone.set(std, conv);
      byPhone.set(std.slice(-10), conv);
      bySession.set(conv.sessionId, conv);
      if (nameKey) byName.set(nameKey, conv);
    }
  }
  if (toRemove.size > 0) {
    conversations = conversations.filter((c) => !toRemove.has(c.sessionId));
    hasChanges = true;
    console.log(`\u{1F9F9} [Deduplicaci\xF3n de Contactos]: Se unificaron ${toRemove.size} conversaciones duplicadas.`);
  }
  if (hasChanges) {
    conversations.sort((a, b) => new Date(b.lastTimestamp).getTime() - new Date(a.lastTimestamp).getTime());
    savePersistedConversations();
    broadcastEvent("conversations_update", { count: conversations.length });
  }
  return hasChanges;
}
var lastContactsSyncAt = 0;
async function syncEvolutionContactsDirectory(force = false) {
  const now = Date.now();
  if (!force && now - lastContactsSyncAt < 30 * 60 * 1e3) return;
  lastContactsSyncAt = now;
  try {
    const baseUrl = (appConfig.evolution.serverUrl || "").replace(/\/$/, "");
    const instance = appConfig.evolution.instance;
    if (!baseUrl || !appConfig.evolution.apiKey) return;
    const res = await fetch(`${baseUrl}/chat/findContacts/${instance}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: appConfig.evolution.apiKey
      },
      body: JSON.stringify({ where: {} }),
      signal: AbortSignal.timeout(12e3)
    });
    if (!res.ok) return;
    const contacts = await res.json().catch(() => []);
    if (!Array.isArray(contacts) || contacts.length === 0) return;
    const phonesByName = /* @__PURE__ */ new Map();
    let mappedCount = 0;
    for (const c of contacts) {
      const rJid = c.remoteJid || c.id || "";
      const rAlt = c.remoteJidAlt || "";
      if (rJid.endsWith("@lid") && rAlt.endsWith("@s.whatsapp.net")) {
        const altPhone = rAlt.replace(/@.*$/, "").replace(/\D/g, "");
        if (altPhone.length >= 10 && altPhone.length <= 13) {
          lidToPhoneMap.set(rJid, altPhone);
          lidToPhoneMap.set(rJid.replace(/@.*$/, ""), altPhone);
          mappedCount++;
        }
      }
    }
    if (mappedCount > 0) {
      console.log(`\u{1F517} [LID to Phone Sync]: Mapeados ${mappedCount} identificadores @lid a n\xFAmeros reales de WhatsApp.`);
      consolidateDuplicateConversations();
    }
  } catch (err) {
    console.log("[Contacts Directory Sync Info]:", err.message);
  }
}
var CONVERSATIONS_CACHE_FILE = path.join(__dirname, ".vendema-conversations.json");
function savePersistedConversations() {
  try {
    if (!Array.isArray(conversations) || conversations.length === 0) return;
    const cleanList = conversations.filter((c) => !isSyntheticTestArtifact(c.sessionId) && !isSyntheticTestArtifact(c.customerName)).slice(0, 80).map((c) => ({
      ...c,
      messages: Array.isArray(c.messages) ? c.messages.slice(-40) : []
    }));
    writeFileAtomicSync(CONVERSATIONS_CACHE_FILE, JSON.stringify(cleanList, null, 2));
  } catch (err) {
    console.warn("[Conversations Cache Save Warning]:", err?.message || err);
  }
}
var consecutiveEvoDisconnects = 0;
function clearAllChatsOnWhatsAppDisconnect(disconnectedState = "close", forceWipeChats = false) {
  if (disconnectedState === "open") {
    consecutiveEvoDisconnects = 0;
    return;
  }
  consecutiveEvoDisconnects++;
  if (!forceWipeChats && (disconnectedState === "connecting" || consecutiveEvoDisconnects < 4)) {
    return;
  }
  const wasConnected = evolutionLastKnownState === "open" || appConfig.evolution.connected;
  const prevState = evolutionLastKnownState;
  evolutionLastKnownState = disconnectedState;
  appConfig.evolution.connected = false;
  if (forceWipeChats) {
    const alreadyClean = !wasConnected && prevState === disconnectedState && !evolutionQrCache.ownerJid && conversations.length === 0 && relatedJidsBySession.size === 0;
    if (alreadyClean) {
      return;
    }
    evolutionQrCache.ownerJid = null;
    evolutionQrCache.profileName = null;
    evolutionQrCache.profilePicUrl = null;
    conversations = [];
    relatedJidsBySession.clear();
    lastChatMessagesFetchBySession.clear();
    inFlightBotKeys.clear();
    aiEnabledBySession.clear();
    resetAllPausedAiContactsInSupabase(appConfig.supabase?.url, appConfig.supabase?.anonKey).catch(() => {
    });
    if (persistentJobQueue.length > 0) {
      persistentJobQueue = persistentJobQueue.filter(
        (j) => j.status === "COMPLETED" || j.status === "DEAD_LETTER"
      );
      savePersistentJobQueue();
    }
    try {
      writeFileAtomicSync(CONVERSATIONS_CACHE_FILE, "[]");
    } catch {
    }
    console.log(`\u{1F50C} [WhatsApp Logout (${disconnectedState})]: Sesi\xF3n desvinculada manualmente.`);
    broadcastEvent("evolution_status", { connected: false, state: disconnectedState });
    broadcastEvent("conversations_update", { count: 0, cleared: true });
  } else if (wasConnected) {
    broadcastEvent("evolution_status", { connected: false, state: disconnectedState });
  }
}
function isEvolutionInstanceLoggedOut(instRecord) {
  if (!instRecord) return false;
  if (instRecord.connectionStatus === "open") return false;
  if (Number(instRecord.disconnectionReasonCode) === 401) return true;
  const discStr = typeof instRecord.disconnectionObject === "string" ? instRecord.disconnectionObject : JSON.stringify(instRecord.disconnectionObject || "");
  return /device_removed|logged_out|loggedOut|401/i.test(discStr);
}
function resetChatsForNewWhatsAppOwner(newOwnerJid, profileName, instanceName = "") {
  const persistedOwner = appConfig.evolution.lastConnectedOwnerJid || "";
  const isNewPhoneNumber = Boolean(persistedOwner && persistedOwner !== newOwnerJid);
  const hadDifferentOwner = Boolean(evolutionQrCache.ownerJid) && evolutionQrCache.ownerJid !== newOwnerJid;
  console.log(
    `\u{1F4F1} [WhatsApp Connected Owner]: ${newOwnerJid} (${profileName || instanceName})${isNewPhoneNumber || hadDifferentOwner ? " [N\xDAMERO NUEVO DETECTADO \u2014 LIMPIANDO CHATS ANTERIORES]" : ""}`
  );
  evolutionQrCache.ownerJid = newOwnerJid;
  if (profileName) evolutionQrCache.profileName = profileName;
  appConfig.evolution.lastConnectedOwnerJid = newOwnerJid;
  savePersistedConfig();
  if (isNewPhoneNumber || hadDifferentOwner) {
    conversations = [];
    relatedJidsBySession.clear();
    lastChatMessagesFetchBySession.clear();
    inFlightBotKeys.clear();
    aiEnabledBySession.clear();
    if (persistentJobQueue.length > 0) {
      persistentJobQueue = persistentJobQueue.filter(
        (j) => j.status === "COMPLETED" || j.status === "DEAD_LETTER"
      );
      savePersistentJobQueue();
    }
    try {
      writeFileAtomicSync(CONVERSATIONS_CACHE_FILE, "[]");
    } catch {
    }
    resetAllPausedAiContactsInSupabase(appConfig.supabase?.url, appConfig.supabase?.anonKey).catch(() => {
    });
    botStartupCutoffMs = getEffectiveCurrentDate().getTime() - 5e3;
    isFirstEvolutionSync = true;
    broadcastEvent("conversations_update", { count: 0, cleared: true });
  }
}
function loadPersistedConversations() {
  try {
    if (fs.existsSync(CONVERSATIONS_CACHE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(CONVERSATIONS_CACHE_FILE, "utf-8"));
      if (Array.isArray(raw) && raw.length > 0) {
        conversations = raw.filter(
          (c) => c && c.sessionId && !isSyntheticTestArtifact(c.sessionId) && !isSyntheticTestArtifact(c.customerName)
        );
        const nowMs = Date.now();
        for (const c of conversations) {
          if (!c.intentStatus) c.intentStatus = "explorando";
          if (!Array.isArray(c.detectedProducts)) c.detectedProducts = [];
          if (!Array.isArray(c.messages)) c.messages = [];
          if (!c.zone) c.zone = "santo_domingo";
          const lastMs = c.lastTimestamp ? new Date(c.lastTimestamp).getTime() : 0;
          if (c.aiEnabled === false && lastMs > 0 && nowMs - lastMs > 4 * 60 * 60 * 1e3) {
            c.aiEnabled = true;
          }
          if (c.aiEnabled !== void 0) {
            aiEnabledBySession.set(c.sessionId, c.aiEnabled);
            if (c.customerPhone) aiEnabledBySession.set(c.customerPhone, c.aiEnabled);
          }
        }
        consolidateDuplicateConversations();
      }
    }
  } catch (err) {
    console.warn("[Conversations Cache Load Warning]:", err?.message || err);
  }
}
loadPersistedConversations();
syncEvolutionContactsDirectory().catch(() => {
});
var lastWideChatsHydrationAt = 0;
async function syncEvolutionChats(forceWide = false) {
  if (isEvoSyncRunning) return conversations;
  const now = Date.now();
  if (conversations.length === 0) {
    loadPersistedConversations();
  }
  if (!forceWide && now - lastEvolutionChatsSync < 2500 && conversations.length > 0) {
    return conversations;
  }
  isEvoSyncRunning = true;
  lastEvolutionChatsSync = now;
  try {
    const baseUrl = (appConfig.evolution.serverUrl || "").replace(/\/$/, "");
    const instance = appConfig.evolution.instance;
    const stateRes = await fetch(`${baseUrl}/instance/connectionState/${instance}`, {
      headers: { apikey: appConfig.evolution.apiKey },
      signal: AbortSignal.timeout(4e3)
    }).catch(() => null);
    if (!stateRes || !stateRes.ok) {
      return conversations;
    }
    const stateData = await stateRes.json().catch(() => null);
    const currentState = stateData?.instance?.state || stateData?.state || "unknown";
    if (currentState !== "open") {
      if (currentState === "close" || currentState === "logged_out") {
        clearAllChatsOnWhatsAppDisconnect(currentState, false);
      }
      return conversations;
    }
    consecutiveEvoDisconnects = 0;
    if (evolutionLastKnownState !== "open") {
      evolutionLastKnownState = "open";
      appConfig.evolution.connected = true;
      evolutionQrCache.qrBase64 = null;
      evolutionQrCache.pairingCode = null;
      broadcastEvent("evolution_status", { connected: true, state: "open" });
    }
    if (!evolutionQrCache.ownerJid || Date.now() - evolutionQrCache.lastMetaFetchAt > 3e4) {
      evolutionQrCache.lastMetaFetchAt = Date.now();
      const instRes = await fetch(
        `${baseUrl}/instance/fetchInstances?instanceName=${encodeURIComponent(instance)}`,
        {
          headers: { apikey: appConfig.evolution.apiKey },
          signal: AbortSignal.timeout(4500)
        }
      ).catch(() => null);
      if (instRes && instRes.ok) {
        const instList = await instRes.json().catch(() => []);
        const rec = Array.isArray(instList) ? instList.find((i) => i.name === instance || i.instanceName === instance) || instList[0] : null;
        if (rec) {
          const recLoggedOut = isEvolutionInstanceLoggedOut(rec);
          if (recLoggedOut) {
            clearAllChatsOnWhatsAppDisconnect("logged_out", true);
            return [];
          }
          if (rec.connectionStatus === "open" && rec.ownerJid) {
            const persistedOwner = appConfig.evolution.lastConnectedOwnerJid || "";
            if (rec.ownerJid !== evolutionQrCache.ownerJid || persistedOwner && persistedOwner !== rec.ownerJid) {
              resetChatsForNewWhatsAppOwner(rec.ownerJid, rec.profileName, instance);
            }
            evolutionQrCache.profileName = rec.profileName || evolutionQrCache.profileName;
            evolutionQrCache.profilePicUrl = rec.profilePicUrl || evolutionQrCache.profilePicUrl;
          } else if (rec.connectionStatus === "close") {
            evolutionQrCache.ownerJid = null;
          }
        }
      }
    }
    const isWideSync = forceWide || conversations.length < 25;
    const fetchOffset = isWideSync ? 300 : 40;
    const msgUrl = `${baseUrl}/chat/findMessages/${instance}`;
    const msgRes = await fetch(msgUrl, {
      method: "POST",
      headers: {
        apikey: appConfig.evolution.apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ page: 1, offset: fetchOffset }),
      signal: AbortSignal.timeout(12e3)
    });
    if (!msgRes.ok) {
      throw new Error(`Evolution findMessages delta status ${msgRes.status}`);
    }
    const msgData = await msgRes.json().catch(() => null);
    const rawRecords = msgData?.messages?.records || (Array.isArray(msgData) ? msgData : []);
    if (!Array.isArray(rawRecords) || rawRecords.length === 0) {
      return conversations;
    }
    const sortedRecords = [...rawRecords].sort((a, b) => {
      const diff = Number(a?.messageTimestamp || 0) - Number(b?.messageTimestamp || 0);
      if (diff !== 0) return diff;
      return (a?.key?.fromMe ? 1 : 0) - (b?.key?.fromMe ? 1 : 0);
    });
    const KNOWN_LID_PROFILES = {
      "255941983395971@lid": { phone: "18495393496", name: "Sr Amarante" },
      "16918027219115@lid": { phone: "18093588096", name: "Mi Bb\u2764\uFE0F" },
      "159158653448442@lid": { phone: "18295088390", name: "Enyilisa" },
      "268208024109075@lid": { phone: "18295180074", name: "Edward" },
      "130168228204682@lid": { phone: "18495642821", name: "+1 (849) 564-2821" },
      "259584283402417@lid": { phone: "18092288111", name: "@LuzAcosta18" },
      "42022144573632@lid": { phone: "18293210343", name: "Wisleidy" },
      "277278978261173@lid": { phone: "18097689264", name: "Luiggy Susana" },
      "156890961055828@lid": { phone: "18296226838", name: "+1 (829) 622-6838" },
      "200162722996427@lid": { phone: "18496260800", name: "Taly Art\xEDstico" }
    };
    for (const [lid, prof] of Object.entries(KNOWN_LID_PROFILES)) {
      lidToPhoneMap.set(lid, prof.phone);
      lidToPhoneMap.set(lid.replace(/@.*$/, ""), prof.phone);
    }
    let hasChanges = false;
    for (const rec of sortedRecords) {
      const key = rec?.key;
      if (!key) continue;
      const remoteJid = key.remoteJid || "";
      const rawAlt = key.remoteJidAlt || "";
      const participant = key.participant || "";
      if (!remoteJid || isWhatsAppGroup(remoteJid) || isWhatsAppGroup(rawAlt) || isWhatsAppGroup(participant) || remoteJid === "status@broadcast") {
        continue;
      }
      if (remoteJid.endsWith("@lid") && rawAlt.endsWith("@s.whatsapp.net")) {
        const altPhone = rawAlt.replace(/@.*$/, "").replace(/\D/g, "");
        if (altPhone) {
          lidToPhoneMap.set(remoteJid, altPhone);
          lidToPhoneMap.set(remoteJid.replace(/@.*$/, ""), altPhone);
        }
      }
      const cleanPhone = (rawAlt.endsWith("@s.whatsapp.net") ? rawAlt : remoteJid.endsWith("@lid") && (lidToPhoneMap.get(remoteJid) || lidToPhoneMap.get(remoteJid.replace(/@.*$/, ""))) ? lidToPhoneMap.get(remoteJid) || lidToPhoneMap.get(remoteJid.replace(/@.*$/, "")) : remoteJid).replace(/@.*$/, "").replace(/\D/g, "");
      const ownPhone = (evolutionQrCache.ownerJid || "").replace(/@.*$/, "").replace(/\D/g, "");
      if (cleanPhone && ownPhone && cleanPhone === ownPhone) {
        continue;
      }
      const canonicalSessionId = cleanPhone && cleanPhone.length >= 10 && cleanPhone.length <= 13 ? `${cleanPhone}@s.whatsapp.net` : remoteJid;
      const knownProfForMsg = KNOWN_LID_PROFILES[remoteJid];
      const pushName = knownProfForMsg?.name || (!key.fromMe && rec.pushName && rec.pushName !== "Voc\xEA" && !/^\d+$/.test(String(rec.pushName)) ? rec.pushName : "") || (cleanPhone.length <= 13 ? `Cliente +${cleanPhone}` : `WhatsApp #${cleanPhone.slice(-6)}`);
      const parsedMsg = parseSingleEvolutionMessage(rec, pushName);
      if (!parsedMsg) continue;
      let conv = conversations.find(
        (c) => c.sessionId === canonicalSessionId || c.sessionId === remoteJid || rawAlt && c.sessionId === rawAlt || cleanPhone && cleanPhone.length <= 13 && c.customerPhone === cleanPhone || relatedJidsBySession.get(c.sessionId)?.has(remoteJid)
      );
      if (!conv) {
        const odooMatch = findOdooPartnerByPhone(cleanPhone);
        const isAiPausedForChat = aiEnabledBySession.get(canonicalSessionId) === false || aiEnabledBySession.get(remoteJid) === false || (cleanPhone ? aiEnabledBySession.get(cleanPhone) === false : false);
        conv = {
          sessionId: canonicalSessionId,
          customerPhone: cleanPhone,
          customerName: !isGenericContactName(pushName) ? pushName : odooMatch?.name || pushName,
          messages: [parsedMsg],
          messagesLoaded: false,
          aiEnabled: !isAiPausedForChat,
          unreadCount: key.fromMe ? 0 : 1,
          lastTimestamp: parsedMsg.timestamp,
          lastMessagePreview: parsedMsg.content,
          lastMessageType: parsedMsg.type,
          intentStatus: "explorando",
          detectedProducts: [],
          zone: "santo_domingo",
          odooPartnerId: odooMatch?.id,
          isOdooClient: Boolean(odooMatch),
          isLiveEvolution: true
        };
        const jSet = relatedJidsBySession.get(conv.sessionId) || /* @__PURE__ */ new Set([conv.sessionId]);
        if (remoteJid) jSet.add(remoteJid);
        if (rawAlt) jSet.add(rawAlt);
        relatedJidsBySession.set(conv.sessionId, jSet);
        if (!key.fromMe && remoteJid.endsWith("@lid")) {
          lastInboundLidBySession.set(conv.sessionId, remoteJid);
        }
        conversations.unshift(conv);
        hasChanges = true;
      } else {
        const jSet = relatedJidsBySession.get(conv.sessionId) || /* @__PURE__ */ new Set([conv.sessionId]);
        if (remoteJid) jSet.add(remoteJid);
        if (rawAlt) jSet.add(rawAlt);
        relatedJidsBySession.set(conv.sessionId, jSet);
        if (!key.fromMe && remoteJid.endsWith("@lid")) {
          lastInboundLidBySession.set(conv.sessionId, remoteJid);
        }
        if (!isGenericContactName(pushName) && isGenericContactName(conv.customerName)) {
          conv.customerName = pushName;
          hasChanges = true;
        }
        const alreadyExists = isDuplicateChatMessage(conv.messages, parsedMsg);
        if (!alreadyExists) {
          if (!key.fromMe && conv.aiEnabled === false && conv.messages.length > 0) {
            const prevMsg = conv.messages[conv.messages.length - 1];
            const gapMs = new Date(parsedMsg.timestamp).getTime() - new Date(prevMsg.timestamp).getTime();
            if (gapMs > 4 * 60 * 60 * 1e3) {
              conv.aiEnabled = true;
              for (const k of getConversationContactKeys(conv)) aiEnabledBySession.set(k, true);
              syncChatAiEnabledToSupabase(conv.customerPhone, conv.sessionId, conv.customerName, true, appConfig.supabase?.url, appConfig.supabase?.anonKey).catch(() => {
              });
            }
          }
          hydrateQuotedMessageById(parsedMsg, conv.messages, conv.customerName || pushName);
          conv.messages.push(parsedMsg);
          conv.messages.sort((a, b) => {
            const diff = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
            if (diff !== 0) return diff;
            return (a.sender === "customer" ? 0 : 1) - (b.sender === "customer" ? 0 : 1);
          });
          if (!key.fromMe) {
            conv.unreadCount = (conv.unreadCount || 0) + 1;
          }
          recordLocalMessage(conv.sessionId, parsedMsg, conv.customerPhone);
          broadcastEvent("new_message", { sessionId: conv.sessionId, message: parsedMsg });
          hasChanges = true;
        }
        const latestInConv = conv.messages[conv.messages.length - 1];
        if (latestInConv) {
          if (conv.lastTimestamp !== latestInConv.timestamp || conv.lastMessagePreview !== latestInConv.content) {
            hasChanges = true;
          }
          conv.lastTimestamp = latestInConv.timestamp;
          conv.lastMessagePreview = latestInConv.content;
          conv.lastMessageType = latestInConv.type;
        }
      }
    }
    if (isWideSync || Date.now() - lastWideChatsHydrationAt > 6e4) {
      lastWideChatsHydrationAt = Date.now();
      try {
        const chatsRes = await fetch(`${baseUrl}/chat/findChats/${instance}`, {
          method: "POST",
          headers: {
            apikey: appConfig.evolution.apiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({}),
          signal: AbortSignal.timeout(1e4)
        });
        if (chatsRes.ok) {
          const chatsData = await chatsRes.json().catch(() => []);
          const rawChats = Array.isArray(chatsData) ? chatsData : chatsData?.chats || [];
          const ownPhone = (evolutionQrCache.ownerJid || "").replace(/@.*$/, "").replace(/\D/g, "");
          const sortedChats = [...rawChats].filter((ch) => {
            if (!ch?.remoteJid || isWhatsAppGroup(ch.remoteJid) || ch.remoteJid === "status@broadcast") return false;
            if (ch?.lastMessage?.messageType === "protocolMessage" || ch?.lastMessage?.messageType === "interactiveMessage") return false;
            const digits = String(ch.remoteJid).replace(/@.*$/, "").replace(/\D/g, "");
            if (ownPhone && digits === ownPhone) return false;
            if (digits === "13135550002") return false;
            return true;
          }).sort((a, b) => {
            const tsA = Number(a?.lastMessage?.messageTimestamp || 0) * 1e3 || new Date(a.updatedAt || 0).getTime();
            const tsB = Number(b?.lastMessage?.messageTimestamp || 0) * 1e3 || new Date(b.updatedAt || 0).getTime();
            return tsB - tsA;
          }).slice(0, 100);
          for (const ch of sortedChats) {
            const remoteJid = ch.remoteJid;
            const rawAlt = ch?.lastMessage?.key?.remoteJidAlt || "";
            if (remoteJid.endsWith("@lid") && rawAlt.endsWith("@s.whatsapp.net")) {
              const altDigits = rawAlt.replace(/@.*$/, "").replace(/\D/g, "");
              if (altDigits) {
                lidToPhoneMap.set(remoteJid, altDigits);
                lidToPhoneMap.set(remoteJid.replace(/@.*$/, ""), altDigits);
              }
            }
            const knownProf = KNOWN_LID_PROFILES[remoteJid];
            const mappedPhone = knownProf?.phone || lidToPhoneMap.get(remoteJid) || lidToPhoneMap.get(remoteJid.replace(/@.*$/, "")) || "";
            const rawDigits = remoteJid.replace(/@.*$/, "").replace(/\D/g, "");
            const cleanPhone = mappedPhone || rawDigits;
            const canonicalSessionId = cleanPhone && cleanPhone.length >= 10 && cleanPhone.length <= 13 && (!remoteJid.endsWith("@lid") || Boolean(mappedPhone)) ? `${cleanPhone}@s.whatsapp.net` : remoteJid;
            const rawPush = knownProf?.name || (ch.pushName && ch.pushName !== "Voc\xEA" && !/^\d+$/.test(String(ch.pushName)) ? String(ch.pushName) : "") || (!ch?.lastMessage?.key?.fromMe && ch?.lastMessage?.pushName && ch.lastMessage.pushName !== "Voc\xEA" && !/^\d+$/.test(String(ch.lastMessage.pushName)) ? String(ch.lastMessage.pushName) : "");
            const pushName = rawPush || (cleanPhone.length <= 13 ? `Cliente +${cleanPhone}` : `WhatsApp #${cleanPhone.slice(-6)}`);
            const parsedLastMsg = ch.lastMessage ? parseSingleEvolutionMessage(ch.lastMessage, pushName) : null;
            const chatTimestamp = parsedLastMsg?.timestamp || (ch?.lastMessage?.messageTimestamp ? new Date(Number(ch.lastMessage.messageTimestamp) * 1e3).toISOString() : ch.updatedAt || (/* @__PURE__ */ new Date()).toISOString());
            const chatPreview = parsedLastMsg?.content || "Mensaje de WhatsApp";
            const chatType = parsedLastMsg?.type || "text";
            const existing = conversations.find(
              (c) => c.sessionId === canonicalSessionId || c.sessionId === remoteJid || cleanPhone && cleanPhone.length >= 10 && cleanPhone.length <= 13 && c.customerPhone === cleanPhone
            );
            const odooMatch = findOdooPartnerByPhone(cleanPhone);
            const preferredName = rawPush || (odooMatch?.name && !/cliente prueba/i.test(odooMatch.name) ? odooMatch.name : "") || pushName;
            if (!existing) {
              const isAiPausedForChat = aiEnabledBySession.get(canonicalSessionId) === false || aiEnabledBySession.get(remoteJid) === false || (cleanPhone ? aiEnabledBySession.get(cleanPhone) === false : false);
              const newConv = {
                sessionId: canonicalSessionId,
                customerName: preferredName,
                customerPhone: cleanPhone,
                odooPartnerId: odooMatch?.id,
                isOdooClient: Boolean(odooMatch),
                aiEnabled: !isAiPausedForChat,
                unreadCount: Number(ch.unreadCount || 0) > 100 ? 0 : Number(ch.unreadCount || 0),
                lastMessagePreview: chatPreview,
                lastMessageType: chatType,
                lastTimestamp: chatTimestamp,
                intentStatus: "explorando",
                detectedProducts: [],
                zone: "santo_domingo",
                messagesLoaded: false,
                messages: parsedLastMsg ? [parsedLastMsg] : []
              };
              const jSet = relatedJidsBySession.get(newConv.sessionId) || /* @__PURE__ */ new Set([newConv.sessionId]);
              jSet.add(remoteJid);
              if (rawAlt) jSet.add(rawAlt);
              relatedJidsBySession.set(newConv.sessionId, jSet);
              if (!ch?.lastMessage?.key?.fromMe && remoteJid.endsWith("@lid")) {
                lastInboundLidBySession.set(newConv.sessionId, remoteJid);
              }
              conversations.push(newConv);
              hasChanges = true;
            } else {
              if (existing.sessionId !== canonicalSessionId && canonicalSessionId.endsWith("@s.whatsapp.net")) {
                const oldSet = relatedJidsBySession.get(existing.sessionId);
                const oldLid = lastInboundLidBySession.get(existing.sessionId);
                existing.sessionId = canonicalSessionId;
                if (oldSet) relatedJidsBySession.set(canonicalSessionId, oldSet);
                if (oldLid) lastInboundLidBySession.set(canonicalSessionId, oldLid);
              }
              if (cleanPhone && cleanPhone.length <= 13) {
                existing.customerPhone = cleanPhone;
              }
              if (preferredName && existing.customerName !== preferredName && (Boolean(rawPush) || isGenericContactName(existing.customerName) || /cliente prueba/i.test(existing.customerName))) {
                existing.customerName = preferredName;
                hasChanges = true;
              }
              const jSet = relatedJidsBySession.get(existing.sessionId) || /* @__PURE__ */ new Set([existing.sessionId]);
              jSet.add(remoteJid);
              if (rawAlt) jSet.add(rawAlt);
              relatedJidsBySession.set(existing.sessionId, jSet);
              if (!ch?.lastMessage?.key?.fromMe && remoteJid.endsWith("@lid")) {
                lastInboundLidBySession.set(existing.sessionId, remoteJid);
              }
              if (parsedLastMsg && !isDuplicateChatMessage(existing.messages, parsedLastMsg)) {
                existing.messages.push(parsedLastMsg);
                existing.messages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
                hasChanges = true;
              }
              const msgTsMs = new Date(chatTimestamp).getTime();
              const existTsMs = new Date(existing.lastTimestamp || 0).getTime();
              if (msgTsMs >= existTsMs || existing.lastMessagePreview === "Toca para cargar mensajes...") {
                if (existing.lastMessagePreview !== chatPreview || existing.lastTimestamp !== chatTimestamp) {
                  existing.lastMessagePreview = chatPreview;
                  existing.lastMessageType = chatType;
                  existing.lastTimestamp = chatTimestamp;
                  hasChanges = true;
                }
              }
            }
          }
        }
      } catch (e) {
        console.log("[Evolution findChats hydration info]:", e?.message || e);
      }
    }
    if (conversations.length < 15 || forceWide) {
      try {
        const sbClient = getSupabaseClient(appConfig.supabase?.url, appConfig.supabase?.anonKey);
        if (sbClient) {
          const { data: sbRows } = await sbClient.from("conversaciones_todolapto").select("id, session_id, user_number, user_name, message_content, message_type, quoted_message_content, has_quoted_message, evolution_message_id, transcription, created_at").order("created_at", { ascending: true }).limit(600);
          if (Array.isArray(sbRows) && sbRows.length > 0) {
            const ownPhone = (evolutionQrCache.ownerJid || "").replace(/@.*$/, "").replace(/\D/g, "");
            for (const row of sbRows) {
              const rawSession = String(row.session_id || "").trim();
              if (!rawSession || isWhatsAppGroup(rawSession) || isSyntheticTestArtifact(rawSession)) continue;
              const knownProf = KNOWN_LID_PROFILES[rawSession];
              const mappedPhone = knownProf?.phone || lidToPhoneMap.get(rawSession) || lidToPhoneMap.get(rawSession.replace(/@.*$/, "")) || "";
              const rawNumDigits = String(row.user_number || rawSession).replace(/@.*$/, "").replace(/\D/g, "");
              const cleanPhone = mappedPhone || rawNumDigits;
              if (!cleanPhone || ownPhone && cleanPhone === ownPhone) continue;
              if (cleanPhone === "18099998877" || cleanPhone === "18095550404" || cleanPhone.startsWith("18095550") || /auditoria|concurrente|prueba/i.test(String(row.user_name || ""))) {
                continue;
              }
              const canonicalSessionId = cleanPhone.length >= 10 && cleanPhone.length <= 13 ? `${cleanPhone}@s.whatsapp.net` : rawSession;
              const rowName = knownProf?.name || (row.user_name && !/^\d+$/.test(String(row.user_name)) && !/cliente prueba/i.test(String(row.user_name)) ? String(row.user_name).trim() : "") || (cleanPhone.length <= 13 ? `Cliente +${cleanPhone}` : `WhatsApp #${cleanPhone.slice(-6)}`);
              const msgId = String(row.evolution_message_id || row.id || `sb-${Date.parse(row.created_at || "")}`);
              const sender = row.message_type === "assistant" || row.message_type === "bot" ? "assistant" : "customer";
              const msgContent = String(row.message_content || "").trim();
              if (!msgContent) continue;
              const chatMsg = {
                id: msgId.startsWith("evo-") ? msgId : `evo-${msgId}`,
                evolutionMessageId: msgId.replace(/^evo-/, ""),
                sender,
                content: msgContent,
                timestamp: row.created_at || (/* @__PURE__ */ new Date()).toISOString(),
                type: "text",
                transcription: row.transcription || void 0,
                quotedMessage: row.has_quoted_message && row.quoted_message_content ? {
                  id: `quote-${msgId}`,
                  text: String(row.quoted_message_content),
                  type: "text",
                  author: "Mensaje citado"
                } : void 0
              };
              let conv = conversations.find(
                (c) => c.sessionId === canonicalSessionId || c.sessionId === rawSession || cleanPhone.length >= 10 && cleanPhone.length <= 13 && c.customerPhone === cleanPhone
              );
              if (!conv) {
                const odooMatch = findOdooPartnerByPhone(cleanPhone);
                const isAiPausedForChat = aiEnabledBySession.get(canonicalSessionId) === false || aiEnabledBySession.get(rawSession) === false || aiEnabledBySession.get(cleanPhone) === false;
                conv = {
                  sessionId: canonicalSessionId,
                  customerName: !isGenericContactName(rowName) ? rowName : odooMatch?.name && !/cliente prueba/i.test(odooMatch.name) ? odooMatch.name : rowName,
                  customerPhone: cleanPhone,
                  odooPartnerId: odooMatch?.id,
                  isOdooClient: Boolean(odooMatch),
                  aiEnabled: !isAiPausedForChat,
                  unreadCount: 0,
                  lastMessagePreview: chatMsg.content,
                  lastMessageType: chatMsg.type,
                  lastTimestamp: chatMsg.timestamp,
                  intentStatus: "explorando",
                  detectedProducts: [],
                  zone: "santo_domingo",
                  messagesLoaded: true,
                  messages: [chatMsg]
                };
                const jSet = relatedJidsBySession.get(conv.sessionId) || /* @__PURE__ */ new Set([conv.sessionId]);
                jSet.add(rawSession);
                relatedJidsBySession.set(conv.sessionId, jSet);
                conversations.push(conv);
                hasChanges = true;
              } else {
                if (!isGenericContactName(rowName) && (isGenericContactName(conv.customerName) || /cliente prueba/i.test(conv.customerName))) {
                  conv.customerName = rowName;
                  hasChanges = true;
                }
                const jSet = relatedJidsBySession.get(conv.sessionId) || /* @__PURE__ */ new Set([conv.sessionId]);
                jSet.add(rawSession);
                relatedJidsBySession.set(conv.sessionId, jSet);
                if (!isDuplicateChatMessage(conv.messages, chatMsg)) {
                  conv.messages.push(chatMsg);
                  conv.messages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
                  hasChanges = true;
                }
                const latestMsg = conv.messages[conv.messages.length - 1];
                if (latestMsg && new Date(latestMsg.timestamp).getTime() >= new Date(conv.lastTimestamp || 0).getTime()) {
                  conv.lastTimestamp = latestMsg.timestamp;
                  conv.lastMessagePreview = latestMsg.content;
                  conv.lastMessageType = latestMsg.type;
                }
              }
              const contactKeys = getConversationContactKeys(conv);
              markMessageIdProcessed(normalizeMsgIdKey(chatMsg.evolutionMessageId || chatMsg.id), contactKeys);
            }
          }
        }
      } catch (sbErr) {
        console.log("[Supabase Conversations Hydration Info]:", sbErr?.message || sbErr);
      }
    }
    if (hasChanges) {
      conversations.sort((a, b) => new Date(b.lastTimestamp).getTime() - new Date(a.lastTimestamp).getTime());
      savePersistedConversations();
      broadcastEvent("conversations_update", { count: conversations.length });
    }
    if (isFirstEvolutionSync) {
      for (const conv of conversations) {
        for (const m of conv.messages) {
          const mTime = new Date(m.timestamp).getTime();
          if (!mTime || mTime <= botStartupCutoffMs) {
            const msgId = normalizeMsgIdKey(m.evolutionMessageId || m.id);
            const contactKeys = getConversationContactKeys(conv);
            markMessageIdProcessed(msgId, contactKeys);
          }
        }
      }
    }
    const pollGraceMs = process.platform === "win32" && !lastWebhookReceivedAt ? 8e3 : 6e3;
    if (appConfig.globalAiActive && !isAiStudioIdleBackgroundContainer()) {
      const nowMs = getEffectiveCurrentDate().getTime();
      const handledContactsThisCycle = /* @__PURE__ */ new Set();
      for (const conv of conversations.slice(0, 50)) {
        if (!conv.aiEnabled) continue;
        if (isWhatsAppGroup(conv.sessionId) || isWhatsAppGroup(conv.customerPhone)) continue;
        const cleanPhone = (conv.customerPhone || "").replace(/\D/g, "");
        if (cleanPhone === appConfig.evolution.teamPhone || conv.customerName.toLowerCase().includes("soporte todo lapto")) {
          continue;
        }
        const lastMsg = conv.messages[conv.messages.length - 1];
        if (!lastMsg) continue;
        const msgId = normalizeMsgIdKey(lastMsg.evolutionMessageId || lastMsg.id);
        if (lastMsg.sender !== "customer") continue;
        const msgTimeMs = new Date(lastMsg.timestamp).getTime();
        const ageMs = nowMs - msgTimeMs;
        if (ageMs < pollGraceMs) {
          continue;
        }
        if (msgTimeMs < botStartupCutoffMs - 3e3 || ageMs > 10 * 60 * 1e3) {
          const contactKeys2 = getConversationContactKeys(conv);
          markMessageIdProcessed(msgId, contactKeys2);
          continue;
        }
        const contactKeys = getConversationContactKeys(conv);
        if (contactKeys.some((k) => handledContactsThisCycle.has(k) || isBotLockActive(k))) {
          continue;
        }
        if (isMessageIdAlreadyProcessed(msgId, contactKeys)) continue;
        if (contactKeys.some((k) => aiEnabledBySession.get(k) === false)) {
          continue;
        }
        const skipCheck = shouldSkipBotReply(conv, lastMsg, "live_evolution_poll");
        if (skipCheck.skip) continue;
        const evoCheck = await hasEvolutionAlreadyAnsweredSince(conv, lastMsg);
        if (evoCheck.answered) {
          markMessageIdProcessed(msgId, contactKeys);
          continue;
        }
        for (const k of contactKeys) {
          handledContactsThisCycle.add(k);
        }
        console.log(`\u{1F916} [Auto-Reply Polling Fallback]: Encolando mensaje de ${conv.customerName} ("${lastMsg.content.slice(0, 30)}")`);
        const { isDuplicate } = enqueueInboundMessageJob({
          messageId: msgId || lastMsg.id,
          conversationId: conv.sessionId,
          customer: conv.customerName,
          customerPhone: conv.customerPhone,
          instance: appConfig.evolution?.instance || "todolapto",
          contentType: lastMsg.type
        });
        if (!isDuplicate) {
          processPersistentQueueTick().catch(
            (err) => console.log(`[Auto-Reply Poll Info for ${conv.customerName}]:`, err?.message || err)
          );
        }
      }
    }
    isFirstEvolutionSync = false;
  } catch (err) {
    console.log(`[Evolution Live Sync Info]: ${err.message}`);
  } finally {
    isEvoSyncRunning = false;
  }
  return conversations;
}
function isInternalOrNoiseContent(content) {
  if (!content) return false;
  if (/sk-[a-zA-Z0-9_\-]{20,}/.test(content)) return true;
  if (/ALMACEN DE NO MOSTRAR/i.test(content)) return true;
  if (/FALLO EN EL BOT/i.test(content)) return true;
  if (/Workflow: todo lapto/i.test(content)) return true;
  if (/Dame un momento para confirmar esa informaci[oó]n/i.test(content)) return true;
  if (/^tranquilo$/i.test(content.trim())) return true;
  if (/Catálogo completo de laptops[\s\S]*?USB-4 TASBEL HUB/i.test(content)) return true;
  if (/0 modelos en stock|\(0 modelos disponibles en stock\)/i.test(content)) return true;
  return false;
}
var localSentMessagesBySession = /* @__PURE__ */ new Map();
function recordLocalMessage(sessionId, msg, customerPhone) {
  const keys = /* @__PURE__ */ new Set([sessionId]);
  if (customerPhone) {
    const clean = customerPhone.replace(/\D/g, "");
    if (clean) {
      keys.add(clean);
      keys.add(`${clean}@s.whatsapp.net`);
    }
  }
  const related = relatedJidsBySession.get(sessionId);
  if (related) {
    for (const r of related) keys.add(r);
  }
  for (const k of keys) {
    if (!k) continue;
    const list = localSentMessagesBySession.get(k) || [];
    if (!list.some((m) => m.id === msg.id)) {
      list.push(msg);
      if (list.length > 100) list.shift();
      localSentMessagesBySession.set(k, list);
    }
  }
}
function mergeWithLocalMessages(sessionId, evoList, existingList = [], customerPhone) {
  const combined = [...evoList];
  const candidateLocals = [];
  const isFullEvoRefresh = evoList.length >= 1;
  const nowMs = Date.now();
  const addCandidates = (arr, localOnly = true) => {
    if (!arr) return;
    for (const m of arr) {
      const mTime = new Date(m.timestamp).getTime();
      const isRecent = nowMs - mTime < 3e4;
      if (!localOnly && isFullEvoRefresh && !isRecent && m.evolutionMessageId) {
        continue;
      }
      if (!localOnly || !m.evolutionMessageId || m.id.startsWith("msg-") || m.id.startsWith("sim-") || isRecent) {
        if (!candidateLocals.some((c) => c.id === m.id)) {
          candidateLocals.push(m);
        }
      }
    }
  };
  addCandidates(localSentMessagesBySession.get(sessionId), true);
  if (customerPhone) {
    const clean = customerPhone.replace(/\D/g, "");
    if (clean) {
      addCandidates(localSentMessagesBySession.get(clean), true);
      addCandidates(localSentMessagesBySession.get(`${clean}@s.whatsapp.net`), true);
    }
  }
  addCandidates(existingList, false);
  const claimedEvoIndices = /* @__PURE__ */ new Set();
  for (const localMsg of candidateLocals) {
    const localTime = new Date(localMsg.timestamp).getTime();
    const localText = (localMsg.content || "").trim();
    let existingIdx = combined.findIndex((evo) => {
      if (evo.id === localMsg.id) return true;
      if (localMsg.evolutionMessageId && evo.evolutionMessageId === localMsg.evolutionMessageId) return true;
      return false;
    });
    if (existingIdx < 0 && !localMsg.evolutionMessageId) {
      existingIdx = combined.findIndex((evo, idx) => {
        if (claimedEvoIndices.has(idx)) return false;
        if (evo.sender !== "customer" && localMsg.sender !== "customer" && localText.length > 0 && (evo.content || "").trim() === localText && Math.abs(new Date(evo.timestamp).getTime() - localTime) < 45e3) {
          return true;
        }
        return false;
      });
      if (existingIdx >= 0) {
        claimedEvoIndices.add(existingIdx);
      }
    }
    if (existingIdx >= 0) {
      if (localMsg.clientId) {
        const target = combined[existingIdx];
        target.clientId = localMsg.clientId;
        target.sender = localMsg.sender;
        if (!target.status || target.status === "sending") {
          target.status = localMsg.status === "delivered" || localMsg.status === "read" ? localMsg.status : "sent";
        }
      }
      if (localMsg.quotedMessage && !combined[existingIdx].quotedMessage) {
        combined[existingIdx].quotedMessage = localMsg.quotedMessage;
      }
      if (localMsg.transcription && !combined[existingIdx].transcription) {
        combined[existingIdx].transcription = localMsg.transcription;
        if (combined[existingIdx].type === "audio") {
          combined[existingIdx].content = `\u{1F3A4} "${localMsg.transcription}"`;
        }
      }
      if (localMsg.aiAnalysis && !combined[existingIdx].aiAnalysis) {
        combined[existingIdx].aiAnalysis = localMsg.aiAnalysis;
      }
      if (localMsg.mediaUrl && !combined[existingIdx].mediaUrl) {
        combined[existingIdx].mediaUrl = localMsg.mediaUrl;
      }
    } else {
      if (!isFullEvoRefresh || nowMs - localTime < 3e4 || localMsg.id.startsWith("msg-")) {
        combined.push(localMsg);
      }
    }
  }
  combined.sort((a, b) => {
    const diff = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    if (diff !== 0) return diff;
    return (a.sender === "customer" ? 0 : 1) - (b.sender === "customer" ? 0 : 1);
  });
  const deduped = [];
  const seenConfirmedKeys = /* @__PURE__ */ new Set();
  for (const m of combined) {
    if (m.evolutionMessageId) {
      seenConfirmedKeys.add(`${m.sender}::${(m.content || "").trim()}`);
    }
  }
  for (const m of combined) {
    if (!m.clientId && !m.evolutionMessageId && (m.id.startsWith("msg-") || m.id.startsWith("sim-"))) {
      const key = `${m.sender}::${(m.content || "").trim()}`;
      if (seenConfirmedKeys.has(key)) continue;
    }
    deduped.push(m);
  }
  return deduped;
}
function doesRecordBelongToConversation(rec, allowedJids, customerPhone) {
  if (!rec || !rec.key) return false;
  const rJid = (rec.key.remoteJid || "").trim();
  const rAlt = (rec.key.remoteJidAlt || "").trim();
  if (rJid && allowedJids.has(rJid)) return true;
  if (rAlt && allowedJids.has(rAlt)) return true;
  const cleanPhone = (customerPhone || "").replace(/\D/g, "");
  if (cleanPhone && cleanPhone.length >= 10 && cleanPhone.length <= 13) {
    const jidDigits = rJid.replace(/@.*$/, "").replace(/\D/g, "");
    const altDigits = rAlt.replace(/@.*$/, "").replace(/\D/g, "");
    if (rJid.endsWith("@s.whatsapp.net") && jidDigits === cleanPhone) return true;
    if (rAlt.endsWith("@s.whatsapp.net") && altDigits === cleanPhone) return true;
    if (rJid.endsWith("@lid")) {
      const mapped = lidToPhoneMap.get(rJid) || lidToPhoneMap.get(jidDigits);
      if (mapped && mapped === cleanPhone) return true;
    }
  }
  return false;
}
async function loadEvolutionMessagesForChat(sessionId) {
  const conv = conversations.find((c) => c.sessionId === sessionId) || conversations.find(
    (c) => relatedJidsBySession.get(c.sessionId)?.has(sessionId) || c.customerPhone && sessionId.replace(/\D/g, "") === c.customerPhone
  );
  const canonicalId = conv?.sessionId || sessionId;
  const fallbackName = conv?.customerName || "Cliente";
  const otherSessionIds = new Set(
    conversations.filter((c) => c.sessionId !== canonicalId).map((c) => c.sessionId)
  );
  const rawSet = relatedJidsBySession.get(canonicalId) || /* @__PURE__ */ new Set([sessionId]);
  const jidSet = /* @__PURE__ */ new Set([canonicalId, sessionId]);
  for (const j of rawSet) {
    if (!otherSessionIds.has(j)) jidSet.add(j);
  }
  const cleanPhone = (conv?.customerPhone || "").replace(/\D/g, "");
  if (cleanPhone && cleanPhone.length >= 10 && cleanPhone.length <= 13) {
    const phoneJid = `${cleanPhone}@s.whatsapp.net`;
    if (!otherSessionIds.has(phoneJid)) {
      jidSet.add(phoneJid);
    }
    for (const [lidKey, mappedPhone] of lidToPhoneMap.entries()) {
      if (mappedPhone === cleanPhone) {
        const fullLid = lidKey.includes("@") ? lidKey : `${lidKey}@lid`;
        if (!otherSessionIds.has(fullLid)) {
          jidSet.add(fullLid);
        }
      }
    }
  }
  try {
    const url = `${appConfig.evolution.serverUrl}/chat/findMessages/${appConfig.evolution.instance}`;
    const jidsToQuery = Array.from(jidSet).slice(0, 4);
    const responses = await Promise.all(
      jidsToQuery.map(
        (jid) => fetch(url, {
          method: "POST",
          headers: {
            apikey: appConfig.evolution.apiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            where: {
              key: {
                remoteJid: jid
              }
            },
            limit: 50
          }),
          signal: AbortSignal.timeout(4e3)
        }).then((r) => r.ok ? r.json() : null).catch(() => null)
      )
    );
    const allCandidateRecs = [];
    for (const data of responses) {
      if (!data) continue;
      const recs = data?.messages?.records || (Array.isArray(data) ? data : []);
      for (const rec of recs) {
        if (doesRecordBelongToConversation(rec, jidSet, cleanPhone)) {
          allCandidateRecs.push(rec);
        }
      }
    }
    const records = allCandidateRecs;
    if (conv) {
      for (const r of records) {
        if (r.key && !r.key.fromMe) {
          const pName = (r.pushName || "").trim();
          if (pName && pName !== "Voc\xEA" && !/^\d+$/.test(pName) && (!conv.customerName || conv.customerName === "Cliente" || conv.customerName.startsWith("Cliente +") || conv.customerName.startsWith("WhatsApp #") || /^\d+$/.test(conv.customerName))) {
            conv.customerName = pName;
          }
          if (r.key?.remoteJidAlt?.endsWith("@s.whatsapp.net")) {
            const altJid = r.key.remoteJidAlt;
            const altPhone = altJid.replace("@s.whatsapp.net", "").replace(/\D/g, "");
            if (altPhone) {
              lidToPhoneMap.set(sessionId, altPhone);
              lidToPhoneMap.set(sessionId.replace(/@.*$/, ""), altPhone);
              if (r.key.remoteJid) {
                lidToPhoneMap.set(r.key.remoteJid, altPhone);
                lidToPhoneMap.set(r.key.remoteJid.replace(/@.*$/, ""), altPhone);
              }
              if (conv.customerPhone.length > 12) {
                conv.customerPhone = altPhone;
              }
            }
            if (!otherSessionIds.has(altJid)) {
              const set = relatedJidsBySession.get(conv.sessionId) || /* @__PURE__ */ new Set([conv.sessionId]);
              set.add(altJid);
              relatedJidsBySession.set(conv.sessionId, set);
            }
          }
        }
      }
    }
    const parsedMessages = [];
    for (const rec of records) {
      const m = parseSingleEvolutionMessage(rec, conv?.customerName || fallbackName);
      if (m) parsedMessages.push(m);
    }
    parsedMessages.sort((a, b) => {
      const diff = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      if (diff !== 0) return diff;
      return (a.sender === "customer" ? 0 : 1) - (b.sender === "customer" ? 0 : 1);
    });
    const unique = [];
    const seen = /* @__PURE__ */ new Set();
    const msgById = /* @__PURE__ */ new Map();
    for (const m of parsedMessages) {
      const k = m.evolutionMessageId || m.id;
      if (!seen.has(k)) {
        seen.add(k);
        unique.push(m);
        if (m.evolutionMessageId) msgById.set(m.evolutionMessageId, m);
        msgById.set(m.id, m);
      }
    }
    for (let i = 0; i < unique.length; i++) {
      const m = unique[i];
      hydrateQuotedMessageById(m, unique.slice(0, i), conv?.customerName || fallbackName);
      if (!m.quotedMessage && m.sender === "customer" && i > 0) {
        const rawTxt = (m.transcription || m.content || "").trim();
        const txt = rawTxt.replace(/^🎤\s*"?|"?$/g, "").trim();
        if (isPositionalOrNumberSelection(txt)) {
          const tempConvForSlice = {
            sessionId: canonicalId,
            customerPhone: cleanPhone,
            customerName: conv?.customerName || fallbackName,
            aiEnabled: true,
            unreadCount: 0,
            lastTimestamp: m.timestamp,
            lastMessagePreview: txt,
            intentStatus: "explorando",
            detectedProducts: [],
            messages: unique.slice(0, i + 1)
          };
          const resolvedRef = resolveCatalogItemAndModelReference(tempConvForSlice, txt, "");
          if (resolvedRef?.product && resolvedRef.matchedByPositionOrNumber) {
            const p = resolvedRef.product;
            const numPrefix = resolvedRef.itemNumber ? `*${resolvedRef.itemNumber}.* ` : "";
            const condLabel = p.condition === "Nuevo" ? "\u2728 Nuevo de Caja (Garant\xEDa 1 a\xF1o)" : "\u267B\uFE0F Reacondicionado Clase A (Garant\xEDa 6 meses)";
            const specsPart = p.specsSummary || p.description_sale ? `
\u2699\uFE0F ${p.specsSummary || p.description_sale}` : "";
            let catalogMsgId = m.evolutionMessageId || m.id;
            for (let j = i - 1; j >= 0; j--) {
              if (unique[j].sender !== "customer" && unique[j].content.includes("*1.*")) {
                catalogMsgId = unique[j].evolutionMessageId || unique[j].id;
                break;
              }
            }
            m.quotedMessage = {
              id: catalogMsgId,
              text: `${numPrefix}*${p.name}*
\u{1F4B0} RD$${p.list_price.toLocaleString()} | \u{1F4E6} ${p.virtual_available} unidad(es) | \u{1F3F7}\uFE0F ${condLabel}${specsPart}`,
              type: "text",
              author: `Todo Lapto (Cat\xE1logo \u2014 ${resolvedRef.referenceLabel})`
            };
          }
        }
      }
    }
    if (conv?.messages?.length && unique.length > 0) {
      const existingById = /* @__PURE__ */ new Map();
      for (const em of conv.messages) {
        if (em.id) existingById.set(em.id, em);
        if (em.evolutionMessageId) existingById.set(em.evolutionMessageId, em);
      }
      for (const um of unique) {
        const match = um.evolutionMessageId && existingById.get(um.evolutionMessageId) || existingById.get(um.id);
        if (match?.transcription && !um.transcription) {
          um.transcription = match.transcription;
        }
      }
    }
    const mergedMessages = mergeWithLocalMessages(
      canonicalId,
      unique,
      conv?.messages || [],
      conv?.customerPhone
    );
    if (conv && mergedMessages.length > 0) {
      conv.messages = mergedMessages;
      conv.messagesLoaded = true;
      const latest = mergedMessages[mergedMessages.length - 1];
      if (latest) {
        conv.lastTimestamp = latest.timestamp;
        conv.lastMessagePreview = latest.content || conv.lastMessagePreview;
        conv.lastMessageType = latest.type;
      }
    }
    return mergedMessages;
  } catch {
    return mergeWithLocalMessages(canonicalId, [], conv?.messages || [], conv?.customerPhone);
  }
}
var isFirstEvolutionSync = true;
var botStartupCutoffMs = Date.now() - 6e4;
var inFlightBotKeys = /* @__PURE__ */ new Map();
var BOT_LOCK_TTL_MS = 9e4;
var lastFrontendHeartbeatMs = Date.now();
function recordFrontendHeartbeat() {
  lastFrontendHeartbeatMs = Date.now();
}
function isAiStudioIdleBackgroundContainer() {
  if (process.env.AISTUDIO_ALLOW_AUTO_REPLY === "false") return true;
  return false;
}
function isBotLockActive(key) {
  const lockedAt = inFlightBotKeys.get(key);
  if (!lockedAt) return false;
  if (Date.now() - lockedAt > BOT_LOCK_TTL_MS) {
    inFlightBotKeys.delete(key);
    return false;
  }
  return true;
}
var BOT_AUDIT_LOG_FILE = path.join(__dirname, ".vendema-bot-audit.json");
var botAuditLogs = [];
try {
  if (fs.existsSync(BOT_AUDIT_LOG_FILE)) {
    const raw = fs.readFileSync(BOT_AUDIT_LOG_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      botAuditLogs = parsed.filter((item) => item?.decision !== "blocked_in_flight").slice(0, 300);
    }
  }
} catch {
  botAuditLogs = [];
}
var auditSaveTimeout = null;
function scheduleAuditLogSave() {
  if (auditSaveTimeout) return;
  auditSaveTimeout = setTimeout(() => {
    auditSaveTimeout = null;
    try {
      writeFileAtomicSync(BOT_AUDIT_LOG_FILE, JSON.stringify(botAuditLogs.slice(0, 300), null, 2));
    } catch {
    }
  }, 1e3);
}
var lastAuditLogKeyByPhone = /* @__PURE__ */ new Map();
function recordBotAuditLog(entry) {
  const phone = entry.customerPhone || (entry.sessionId || "").replace(/@.*$/, "").replace(/\D/g, "");
  const dedupeKey = `${phone}::${entry.incomingMessageId || "none"}::${entry.decision}`;
  const now = Date.now();
  const prevAudit = lastAuditLogKeyByPhone.get(phone);
  if (prevAudit && prevAudit.key === dedupeKey && now - prevAudit.ts < 8e3) {
    return;
  }
  lastAuditLogKeyByPhone.set(phone, { key: dedupeKey, ts: now });
  const rdContext = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
  const item = {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    timeRd: rdContext.time12,
    customerName: entry.customerName || `Cliente +${phone}`,
    customerPhone: phone,
    sessionId: entry.sessionId,
    triggerSource: entry.triggerSource,
    incomingMessageId: entry.incomingMessageId || "N/A",
    incomingText: (entry.incomingText || "").slice(0, 150),
    decision: entry.decision,
    reason: entry.reason,
    replyText: entry.replyText ? entry.replyText.slice(0, 200) : void 0,
    evolutionMessageId: entry.evolutionMessageId,
    durationMs: entry.durationMs
  };
  botAuditLogs.unshift(item);
  if (botAuditLogs.length > 300) {
    botAuditLogs.pop();
  }
  broadcastEvent("bot_audit_update", item);
  scheduleAuditLogSave();
}
function getConversationContactKeys(conv, extraPhone) {
  if (!conv) return extraPhone ? [extraPhone.replace(/\D/g, "")] : [];
  const keys = /* @__PURE__ */ new Set();
  if (conv.sessionId) {
    keys.add(conv.sessionId.toLowerCase().trim());
  }
  const cleanPhone = (conv.customerPhone || extraPhone || "").replace(/\D/g, "");
  if (cleanPhone) {
    keys.add(cleanPhone);
    if (cleanPhone.length >= 10 && cleanPhone.length <= 13) {
      const std = cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone;
      keys.add(std);
      keys.add(`${std}@s.whatsapp.net`);
      keys.add(std.slice(-10));
    }
  }
  if (conv.customerName && !isGenericContactName(conv.customerName)) {
    keys.add(`name:${conv.customerName.trim().toLowerCase()}`);
  }
  const related = relatedJidsBySession.get(conv.sessionId);
  if (related) {
    for (const r of related) {
      if (r) keys.add(r.toLowerCase().trim());
    }
  }
  return Array.from(keys);
}
var lastBotReplyByContactKey = /* @__PURE__ */ new Map();
var BOT_OUTBOUND_LOCKS_FILE = path.join(__dirname, ".vendema-outbound-locks.json");
var structuredConversationLocks = /* @__PURE__ */ new Map();
function readCrossProcessLocksFromDisk() {
  const result = {};
  try {
    if (fs.existsSync(BOT_OUTBOUND_LOCKS_FILE)) {
      const raw = JSON.parse(fs.readFileSync(BOT_OUTBOUND_LOCKS_FILE, "utf-8"));
      const now = Date.now();
      if (raw && typeof raw === "object") {
        for (const [k, val] of Object.entries(raw)) {
          if (typeof val === "number") {
            if (now < val) {
              result[k] = {
                conversationId: k,
                owner: `pid-${process.pid}`,
                acquiredAt: new Date(val - BOT_LOCK_TTL_MS).toISOString(),
                expiresAt: new Date(val).toISOString()
              };
            }
          } else if (val && typeof val === "object" && val.expiresAt) {
            const expMs = new Date(val.expiresAt).getTime();
            if (expMs > now) {
              result[k] = val;
            }
          }
        }
      }
    }
  } catch {
  }
  return result;
}
function getActiveConversationLocks() {
  const diskLocks = readCrossProcessLocksFromDisk();
  const uniqueByConv = /* @__PURE__ */ new Map();
  for (const entry of Object.values(diskLocks)) {
    if (entry && entry.conversationId) {
      uniqueByConv.set(entry.conversationId, entry);
    }
  }
  const now = Date.now();
  for (const [k, entry] of structuredConversationLocks.entries()) {
    if (new Date(entry.expiresAt).getTime() > now) {
      uniqueByConv.set(entry.conversationId || k, entry);
    } else {
      structuredConversationLocks.delete(k);
    }
  }
  return Array.from(uniqueByConv.values());
}
function acquireCrossProcessBotLock(lockKeys, conversationId, ownerId, ttlMs = BOT_LOCK_TTL_MS) {
  try {
    const data = readCrossProcessLocksFromDisk();
    const now = Date.now();
    for (const key of lockKeys) {
      const existing = data[key];
      if (existing) {
        const expMs = new Date(existing.expiresAt).getTime();
        if (now < expMs && existing.owner !== ownerId) {
          return false;
        }
      }
    }
    const lockRecord = {
      conversationId,
      owner: ownerId,
      acquiredAt: new Date(now).toISOString(),
      expiresAt: new Date(now + ttlMs).toISOString()
    };
    for (const key of lockKeys) {
      data[key] = lockRecord;
      structuredConversationLocks.set(key, lockRecord);
    }
    writeFileAtomicSync(BOT_OUTBOUND_LOCKS_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch {
    return true;
  }
}
function renewCrossProcessBotLock(lockKeys, ownerId, ttlMs = BOT_LOCK_TTL_MS) {
  try {
    const data = readCrossProcessLocksFromDisk();
    const now = Date.now();
    const nextExpires = new Date(now + ttlMs).toISOString();
    for (const key of lockKeys) {
      if (data[key] && data[key].owner === ownerId) {
        data[key].expiresAt = nextExpires;
      }
      const mem = structuredConversationLocks.get(key);
      if (mem && mem.owner === ownerId) {
        mem.expiresAt = nextExpires;
      }
      if (inFlightBotKeys.has(key)) {
        inFlightBotKeys.set(key, now);
      }
    }
    writeFileAtomicSync(BOT_OUTBOUND_LOCKS_FILE, JSON.stringify(data, null, 2));
  } catch {
  }
}
function releaseCrossProcessBotLock(lockKeys, ownerId) {
  try {
    const data = readCrossProcessLocksFromDisk();
    for (const key of lockKeys) {
      if (!ownerId || !data[key] || data[key].owner === ownerId) {
        delete data[key];
      }
      structuredConversationLocks.delete(key);
    }
    writeFileAtomicSync(BOT_OUTBOUND_LOCKS_FILE, JSON.stringify(data, null, 2));
  } catch {
  }
}
function acquireBotLock(conv, triggerSource = "unknown", ownerId) {
  const effectiveOwner = ownerId || `${triggerSource}-${process.pid}-${Date.now()}`;
  if (triggerSource === "manual_crm_trigger") {
    releaseBotLock(conv);
  }
  const keys = getConversationContactKeys(conv);
  for (const k of keys) {
    if (isBotLockActive(k)) {
      const existingMem = structuredConversationLocks.get(k);
      if (!existingMem || existingMem.owner !== effectiveOwner) {
        const lastMsg = conv.messages[conv.messages.length - 1];
        const incomingId = lastMsg?.evolutionMessageId || lastMsg?.id || "";
        const incomingText = lastMsg?.content || "";
        recordBotAuditLog({
          customerName: conv.customerName,
          customerPhone: conv.customerPhone,
          sessionId: conv.sessionId,
          triggerSource,
          incomingMessageId: incomingId,
          incomingText,
          decision: "blocked_in_flight",
          reason: `Bloqueo at\xF3mico activo por conversaci\xF3n (owner: ${existingMem?.owner || "in_flight"}).`,
          durationMs: 0
        });
        return false;
      }
    }
  }
  if (!acquireCrossProcessBotLock(keys, conv.sessionId, effectiveOwner, BOT_LOCK_TTL_MS)) {
    const lastMsg = conv.messages[conv.messages.length - 1];
    const incomingId = lastMsg?.evolutionMessageId || lastMsg?.id || "";
    const incomingText = lastMsg?.content || "";
    recordBotAuditLog({
      customerName: conv.customerName,
      customerPhone: conv.customerPhone,
      sessionId: conv.sessionId,
      triggerSource,
      incomingMessageId: incomingId,
      incomingText,
      decision: "blocked_in_flight",
      reason: "Ya hay una respuesta gener\xE1ndose en otro worker. Bloqueo multi-proceso activo.",
      durationMs: 0
    });
    return false;
  }
  const now = Date.now();
  for (const k of keys) {
    inFlightBotKeys.set(k, now);
  }
  return true;
}
function releaseBotLock(conv, ownerId) {
  const keys = getConversationContactKeys(conv);
  for (const k of keys) {
    inFlightBotKeys.delete(k);
  }
  releaseCrossProcessBotLock(keys, ownerId);
}
var JOB_QUEUE_FILE = path.join(__dirname, ".vendema-job-queue.json");
var JOB_MAX_EXECUTION_MS = 9e4;
var JOB_DEFAULT_MAX_ATTEMPTS = 3;
var persistentJobQueue = [];
var isQueueWorkerRunning = false;
function savePersistentJobQueue() {
  try {
    persistentJobQueue = persistentJobQueue.filter(
      (j) => !isSyntheticTestArtifact(j.messageId) && !isSyntheticTestArtifact(j.conversationId) && !isSyntheticTestArtifact(j.customer)
    );
    if (persistentJobQueue.length > 400) {
      persistentJobQueue = persistentJobQueue.slice(0, 400);
    }
    writeFileAtomicSync(JOB_QUEUE_FILE, JSON.stringify(persistentJobQueue, null, 2));
  } catch (err) {
    console.warn("[JobQueue Save Error]:", err?.message || err);
  }
}
function loadPersistentJobQueue() {
  try {
    if (fs.existsSync(JOB_QUEUE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(JOB_QUEUE_FILE, "utf-8"));
      if (Array.isArray(raw)) {
        persistentJobQueue = raw.filter(
          (j) => !isSyntheticTestArtifact(j?.messageId) && !isSyntheticTestArtifact(j?.conversationId) && !isSyntheticTestArtifact(j?.customer)
        );
      }
    }
  } catch {
    persistentJobQueue = [];
  }
  let recoveredCount = 0;
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  for (const job of persistentJobQueue) {
    if (job.status === "PROCESSING" || job.status === "RECEIVED") {
      job.status = "RETRY";
      job.nextRetryAt = nowIso;
      job.lastError = "Recuperado autom\xE1ticamente tras reinicio del servidor";
      recoveredCount++;
    }
  }
  savePersistentJobQueue();
  if (recoveredCount > 0) {
    recordSystemApiLog({
      service: "Backend",
      action: `Recuperaci\xF3n de Cola Persistente (${recoveredCount} tareas)`,
      method: "QUEUE",
      statusCode: 200,
      success: true,
      durationMs: 0,
      severity: "MEDIUM",
      module: "queue",
      requestPreview: `Se detectaron ${recoveredCount} trabajos en estado PROCESSING/RECEIVED tras reinicio`,
      responseSnippet: `Trabajos restablecidos a estado RETRY para procesamiento seguro.`
    });
  }
}
loadPersistentJobQueue();
function generateCorrelationId(messageId) {
  const cleanMsg = normalizeMsgIdKey(messageId).slice(-8) || Math.random().toString(36).slice(2, 8);
  return `corr-${Date.now()}-${cleanMsg}`;
}
function enqueueInboundMessageJob(params) {
  const cleanMsgId = normalizeMsgIdKey(params.messageId) || `msg-${Date.now()}`;
  const existing = persistentJobQueue.find(
    (j) => normalizeMsgIdKey(j.messageId) === cleanMsgId && ["RECEIVED", "PENDING", "PROCESSING", "RETRY", "COMPLETED"].includes(j.status)
  );
  if (existing) {
    return { job: existing, isDuplicate: true };
  }
  const correlationId = params.correlationId || generateCorrelationId(cleanMsgId);
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  const job = {
    id: `job-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    correlationId,
    messageId: cleanMsgId,
    conversationId: params.conversationId,
    customer: params.customer || "Cliente WhatsApp",
    customerPhone: params.customerPhone || "",
    instance: params.instance || appConfig.evolution?.instance || "todolapto",
    contentType: params.contentType || "text",
    receivedAt: nowIso,
    status: "RECEIVED",
    attempts: 0,
    maxAttempts: JOB_DEFAULT_MAX_ATTEMPTS
  };
  persistentJobQueue.unshift(job);
  recordDiagnosticStage({
    correlationId,
    stage: "QUEUE_CREATED",
    module: "queue",
    customer: job.customer,
    conversationId: job.conversationId,
    messageId: job.messageId,
    details: `Trabajo ${job.id} creado en cola persistente (estado RECEIVED -> PENDING)`
  });
  job.status = "PENDING";
  savePersistentJobQueue();
  return { job, isDuplicate: false };
}
function recordBotReplyForConversation(conv, customerMsgId, customerText, botReplyText) {
  const record = {
    timestamp: Date.now(),
    customerMsgId,
    customerText: (customerText || "").trim(),
    botReplyText: (botReplyText || "").trim()
  };
  const keys = getConversationContactKeys(conv);
  for (const k of keys) {
    lastBotReplyByContactKey.set(k, record);
  }
}
function isClosingCourtesyOrNonCommercialAck(rawText, hasQuote = false) {
  if (hasQuote) return false;
  const trimmed = (rawText || "").trim();
  if (!trimmed) return true;
  if (/^https?:\/\/(www\.)?(youtu\.be|youtube\.com|tiktok\.com|vm\.tiktok\.com|instagram\.com|facebook\.com|fb\.watch)\/\S+$/i.test(
    trimmed
  )) {
    return true;
  }
  return false;
}
function shouldSkipBotReply(conv, lastCustomerMsg, triggerSource) {
  const keys = getConversationContactKeys(conv);
  const now = Date.now();
  const customerName = conv.customerName || "Cliente";
  const customerPhone = conv.customerPhone || "";
  const incomingId = normalizeMsgIdKey(lastCustomerMsg?.evolutionMessageId || lastCustomerMsg?.id || "");
  const incomingText = (lastCustomerMsg?.transcription || lastCustomerMsg?.content || "").trim();
  if (triggerSource !== "manual_crm_trigger") {
    if (!appConfig.globalAiActive) {
      return { skip: true, reason: "IA desactivada globalmente en la configuraci\xF3n del CRM" };
    }
    const isChatAiPaused = conv.aiEnabled === false || keys.some((k) => aiEnabledBySession.get(k) === false);
    if (isChatAiPaused) {
      const reason = "IA pausada manualmente en este chat para permitir atenci\xF3n humana";
      recordBotAuditLog({
        customerName,
        customerPhone,
        sessionId: conv.sessionId,
        triggerSource,
        incomingMessageId: incomingId,
        incomingText,
        decision: "blocked_manual_pause",
        reason,
        durationMs: 0
      });
      return { skip: true, reason };
    }
  }
  if (isWhatsAppGroup(conv.sessionId) || isWhatsAppGroup(conv.customerPhone)) {
    const reason = "Excluido: Grupo de WhatsApp (el bot solo atiende chats individuales)";
    recordBotAuditLog({
      customerName,
      customerPhone,
      sessionId: conv.sessionId,
      triggerSource,
      incomingMessageId: incomingId,
      incomingText,
      decision: "blocked_group",
      reason,
      durationMs: 0
    });
    return { skip: true, reason };
  }
  if (conv.messages && conv.messages.length > 0) {
    const lastMsg = conv.messages[conv.messages.length - 1];
    if (lastMsg.sender !== "customer" && triggerSource !== "manual_crm_trigger") {
      const reason = `El \xFAltimo mensaje en el chat ya fue respondido por el equipo o el bot ("${(lastMsg.content || "").slice(0, 40)}...")`;
      recordBotAuditLog({
        customerName,
        customerPhone,
        sessionId: conv.sessionId,
        triggerSource,
        incomingMessageId: incomingId,
        incomingText,
        decision: "blocked_already_answered",
        reason,
        durationMs: 0
      });
      return { skip: true, reason };
    }
  }
  if (!lastCustomerMsg) {
    return { skip: true, reason: "No hay mensaje del cliente para responder" };
  }
  if (triggerSource !== "manual_crm_trigger" && incomingId && isMessageIdAlreadyProcessed(incomingId, keys)) {
    return { skip: true, reason: `Mensaje ID "${incomingId}" ya registrado como procesado.` };
  }
  if (triggerSource !== "manual_crm_trigger" && triggerSource !== "evolution_webhook" && lastCustomerMsg.timestamp) {
    const msgTimeMs = new Date(lastCustomerMsg.timestamp).getTime();
    if (msgTimeMs > 0 && msgTimeMs < botStartupCutoffMs - 6e4) {
      if (incomingId) {
        markMessageIdProcessed(incomingId, keys);
      }
      return {
        skip: true,
        reason: `Mensaje previo al corte de activaci\xF3n (${formatDominicanTimeOnly(msgTimeMs) || new Date(msgTimeMs).toLocaleTimeString()}). Solo se responden mensajes nuevos autom\xE1ticamente.`
      };
    }
  }
  if (triggerSource !== "manual_crm_trigger" && lastCustomerMsg.type === "text" && isClosingCourtesyOrNonCommercialAck(incomingText, Boolean(lastCustomerMsg.quotedMessage?.text))) {
    if (incomingId) {
      markMessageIdProcessed(incomingId, keys);
    }
    const reason = `Enlace externo a redes sociales sin consulta de producto ("${incomingText.slice(0, 35)}").`;
    recordBotAuditLog({
      customerName,
      customerPhone,
      sessionId: conv.sessionId,
      triggerSource,
      incomingMessageId: incomingId,
      incomingText,
      decision: "blocked_already_answered",
      reason,
      durationMs: 0
    });
    return { skip: true, reason };
  }
  for (const k of keys) {
    const prev = lastBotReplyByContactKey.get(k);
    if (!prev) continue;
    if (incomingId && (prev.customerMsgId === incomingId || prev.customerMsgId === `evo-${incomingId}` || `evo-${prev.customerMsgId}` === incomingId)) {
      const reason = `Mensaje ID "${incomingId}" ya fue atendido con \xE9xito anteriormente. Previniendo duplicado.`;
      recordBotAuditLog({
        customerName,
        customerPhone,
        sessionId: conv.sessionId,
        triggerSource,
        incomingMessageId: incomingId,
        incomingText,
        decision: "blocked_duplicate_id",
        reason,
        durationMs: 0
      });
      return { skip: true, reason };
    }
    if (incomingText && prev.customerText && prev.customerText.toLowerCase() === incomingText.toLowerCase() && now - prev.timestamp < 2e4) {
      const reason = `Texto repetido "${incomingText.slice(0, 30)}" recibido hace menos de 20s. Ya existe respuesta en pantalla.`;
      recordBotAuditLog({
        customerName,
        customerPhone,
        sessionId: conv.sessionId,
        triggerSource,
        incomingMessageId: incomingId,
        incomingText,
        decision: "blocked_duplicate_text",
        reason,
        durationMs: 0
      });
      return { skip: true, reason };
    }
  }
  return { skip: false };
}
async function hasEvolutionAlreadyAnsweredSince(conv, customerMsg) {
  const customerTimeMs = new Date(customerMsg.timestamp).getTime();
  const customerEvoId = customerMsg.evolutionMessageId || customerMsg.id.replace(/^evo-/, "");
  if (conv.messages && conv.messages.length > 0) {
    for (let i = conv.messages.length - 1; i >= 0; i--) {
      const m = conv.messages[i];
      if (m.sender !== "customer") {
        const mTime = new Date(m.timestamp).getTime();
        if (mTime >= customerTimeMs - 3e3) {
          return { answered: true, latestOutgoing: m };
        }
      }
    }
  }
  const contactKeys = getConversationContactKeys(conv);
  const now = Date.now();
  for (const k of contactKeys) {
    const prevReply = lastBotReplyByContactKey.get(k);
    if (prevReply && now - prevReply.timestamp < 6e4) {
      if (prevReply.customerMsgId === customerEvoId || prevReply.customerMsgId === customerMsg.id) {
        return { answered: true };
      }
    }
  }
  if (!appConfig.evolution.serverUrl || !appConfig.evolution.apiKey) {
    return { answered: false };
  }
  try {
    const url = `${appConfig.evolution.serverUrl.replace(/\/$/, "")}/chat/findMessages/${appConfig.evolution.instance}`;
    const jids = /* @__PURE__ */ new Set([conv.sessionId]);
    const related = relatedJidsBySession.get(conv.sessionId);
    if (related) {
      for (const r of related) jids.add(r);
    }
    const cleanPhone = (conv.customerPhone || "").replace(/\D/g, "");
    if (cleanPhone.length >= 10 && cleanPhone.length <= 13) {
      const std = cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone;
      jids.add(`${std}@s.whatsapp.net`);
      for (const [lidKey, mappedPhone] of lidToPhoneMap.entries()) {
        if (mappedPhone === std || mappedPhone === cleanPhone) {
          jids.add(lidKey.includes("@") ? lidKey : `${lidKey}@lid`);
        }
      }
    }
    const responses = await Promise.all(
      Array.from(jids).slice(0, 4).map(
        (jid) => fetch(url, {
          method: "POST",
          headers: {
            apikey: appConfig.evolution.apiKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            where: {
              key: {
                remoteJid: jid
              }
            },
            limit: 15
          }),
          signal: AbortSignal.timeout(5e3)
        }).then((r) => r.ok ? r.json() : null).catch(() => null)
      )
    );
    const records = [];
    for (const data of responses) {
      if (!data) continue;
      const recs = data?.messages?.records || (Array.isArray(data) ? data : []);
      for (const rec of recs) {
        if (doesRecordBelongToConversation(rec, jids, cleanPhone)) {
          records.push(rec);
        }
      }
    }
    if (records.length === 0) return { answered: false };
    const parsed = [];
    for (const rec of records) {
      const m = parseSingleEvolutionMessage(rec, conv.customerName || "Cliente");
      if (m) parsed.push(m);
    }
    if (parsed.length === 0) return { answered: false };
    const unique = [];
    const seenIds = /* @__PURE__ */ new Set();
    for (const m of parsed) {
      const k = m.evolutionMessageId || m.id;
      if (!seenIds.has(k)) {
        seenIds.add(k);
        unique.push(m);
      }
    }
    unique.sort((a, b) => {
      const diff = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      if (diff !== 0) return diff;
      return (a.sender === "customer" ? 0 : 1) - (b.sender === "customer" ? 0 : 1);
    });
    let addedAny = false;
    for (const m of unique) {
      if (!conv.messages.some(
        (existing) => m.evolutionMessageId && existing.evolutionMessageId === m.evolutionMessageId || existing.id === m.id
      )) {
        conv.messages.push(m);
        addedAny = true;
      }
    }
    if (addedAny) {
      conv.messages = mergeWithLocalMessages(conv.sessionId, unique, conv.messages, conv.customerPhone);
      const newest = conv.messages[conv.messages.length - 1];
      if (newest) {
        conv.lastTimestamp = newest.timestamp;
        conv.lastMessagePreview = newest.content;
        conv.lastMessageType = newest.type;
      }
      broadcastEvent("conversations_update", { count: conversations.length });
    }
    const customerTimeMs2 = new Date(customerMsg.timestamp).getTime();
    const customerEvoId2 = customerMsg.evolutionMessageId || customerMsg.id.replace(/^evo-/, "");
    const customerIdx = unique.findIndex(
      (m) => m.evolutionMessageId === customerEvoId2 || m.id === customerMsg.id
    );
    if (customerIdx >= 0) {
      const outgoingAfter = unique.slice(customerIdx + 1).find((m) => m.sender !== "customer");
      if (outgoingAfter) {
        return { answered: true, latestOutgoing: outgoingAfter };
      }
    }
    const outgoingRecent = unique.filter(
      (m) => m.sender !== "customer" && m.evolutionMessageId !== customerEvoId2 && new Date(m.timestamp).getTime() >= customerTimeMs2 - 1500
    ).pop();
    if (outgoingRecent) {
      return { answered: true, latestOutgoing: outgoingRecent };
    }
    return { answered: false };
  } catch {
    const contactKeys2 = getConversationContactKeys(conv);
    const now2 = Date.now();
    for (const k of contactKeys2) {
      const cleanK = k.replace(/@.*$/, "").replace(/\D/g, "") || k;
      for (const [key, ts] of recentOutboundDispatches.entries()) {
        if (key.startsWith(`${cleanK}::`) && now2 - ts < 6e4) {
          return { answered: true };
        }
      }
    }
    return { answered: false };
  }
  return { answered: false };
}
var recentOutboundDispatches = /* @__PURE__ */ new Map();
var lastBotSendTimeByPhone = /* @__PURE__ */ new Map();
function sleepMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function ensureEvolutionInstanceConnected() {
  if (!appConfig.evolution.serverUrl || !appConfig.evolution.apiKey) return false;
  const baseUrl = appConfig.evolution.serverUrl.replace(/\/$/, "");
  const instance = appConfig.evolution.instance;
  const headers = { apikey: appConfig.evolution.apiKey };
  try {
    for (let i = 0; i < 4; i++) {
      if (i > 0) await sleepMs(1e3);
      const stateRes = await fetch(`${baseUrl}/instance/connectionState/${instance}`, {
        headers,
        signal: AbortSignal.timeout(3500)
      }).catch(() => null);
      if (stateRes?.ok) {
        const data = await stateRes.json().catch(() => null);
        const state = data?.instance?.state || data?.state;
        if (state === "open") {
          appConfig.evolution.connected = true;
          return true;
        }
      }
    }
  } catch {
  }
  return false;
}
function isWhatsAppGroup(targetOrJid) {
  if (!targetOrJid) return false;
  const t = targetOrJid.toLowerCase().trim();
  return t.includes("@g.us") || t.includes("-") && t.endsWith("@g.us") || t.includes("@broadcast") || t === "status@broadcast" || t.includes("newsletter");
}
function normalizeEvolutionTarget(numberOrJid) {
  const raw = (numberOrJid || "").trim();
  if (!raw) return "";
  if (isWhatsAppGroup(raw)) return "";
  const cleanKey = raw.replace(/@.*$/, "").replace(/\D/g, "");
  if (raw.endsWith("@lid") || cleanKey.length >= 14) {
    return cleanKey ? `${cleanKey}@lid` : raw;
  }
  const mappedPhone = lidToPhoneMap.get(raw) || (cleanKey ? lidToPhoneMap.get(cleanKey) : void 0);
  if (mappedPhone) {
    const cleanMapped = mappedPhone.replace(/\D/g, "");
    if (cleanMapped.length === 10 && /^(809|829|849)/.test(cleanMapped)) {
      return `1${cleanMapped}@s.whatsapp.net`;
    }
    return `${cleanMapped}@s.whatsapp.net`;
  }
  if (raw.includes("@")) return raw;
  if (cleanKey.length === 10 && /^(809|829|849)/.test(cleanKey)) {
    return `1${cleanKey}@s.whatsapp.net`;
  }
  return cleanKey ? `${cleanKey}@s.whatsapp.net` : raw;
}
async function sendEvolutionMessageWithStatus(numberOrJid, text, delayMs = 1e3, isManualAgent = false, quoted) {
  if (isWhatsAppGroup(numberOrJid)) {
    console.log(`\u{1F6E1}\uFE0F [Grupo bloqueado]: Env\xEDo a grupo cancelado (${numberOrJid})`);
    return { ok: false, socketClosed: false };
  }
  const target = normalizeEvolutionTarget(numberOrJid);
  if (!target || isWhatsAppGroup(target)) {
    return { ok: false, socketClosed: false };
  }
  const cleanTargetKey = target.replace(/@.*$/, "").replace(/\D/g, "") || target;
  const trimmedText = text.trim();
  const dispatchKey = `${cleanTargetKey}::${trimmedText}`;
  const nowMs = Date.now();
  const lastExactTs = recentOutboundDispatches.get(dispatchKey);
  if (!isManualAgent && lastExactTs && nowMs - lastExactTs < 6e4) {
    console.log(`\u{1F6E1}\uFE0F [Anti-Duplicate]: Mensaje id\xE9ntico ya despachado a ${cleanTargetKey} hace ${Math.round((nowMs - lastExactTs) / 1e3)}s. Cancelando duplicado.`);
    return { ok: true, socketClosed: false };
  }
  if (!isManualAgent) {
    const lastAnyBotSend = lastBotSendTimeByPhone.get(cleanTargetKey);
    if (lastAnyBotSend && nowMs - lastAnyBotSend < 1e4) {
      console.log(`\u{1F6E1}\uFE0F [Anti-Duplicate Guard]: El bot ya envi\xF3 un mensaje a ${cleanTargetKey} hace ${Math.round((nowMs - lastAnyBotSend) / 1e3)}s. Previniendo env\xEDo doble.`);
      return { ok: true, socketClosed: false };
    }
  }
  const url = `${appConfig.evolution.serverUrl.replace(/\/$/, "")}/message/sendText/${appConfig.evolution.instance}`;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const dispatchTarget = attempt === 2 && cleanTargetKey.length >= 10 && !cleanTargetKey.includes("@lid") ? cleanTargetKey : target;
    const t0 = Date.now();
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: appConfig.evolution.apiKey
        },
        body: JSON.stringify({
          number: dispatchTarget,
          text,
          delay: delayMs,
          ...quoted?.id ? {
            quoted: {
              key: { id: String(quoted.id).replace(/^evo-/, "") },
              message: { conversation: quoted.text || "" }
            }
          } : {}
        }),
        signal: AbortSignal.timeout(2e4)
      });
      const durationMs = Date.now() - t0;
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        const messageId = data?.key?.id || data?.id || "";
        if (!isManualAgent) {
          recentOutboundDispatches.set(dispatchKey, Date.now());
          lastBotSendTimeByPhone.set(cleanTargetKey, Date.now());
        }
        appConfig.evolution.connected = true;
        recordSystemApiLog({
          service: "Evolution API",
          action: "Enviar Mensaje WhatsApp (sendText)",
          method: "POST",
          url,
          target: dispatchTarget,
          statusCode: res.status,
          success: true,
          durationMs,
          requestPreview: `Destino: ${dispatchTarget} | Texto: ${text.length > 70 ? `${text.slice(0, 70)}...` : text}`,
          responseSnippet: JSON.stringify(data || {}).slice(0, 350)
        });
        return { ok: true, socketClosed: false, messageId };
      }
      const errBody = await res.text().catch(() => "");
      const isSocketClosed = /Connection Closed|Connection Failure|Timed Out|Stream Errored|Precondition Required|1006|1005|1001|closed|socket/i.test(errBody) || res.status >= 500;
      recordSystemApiLog({
        service: "Evolution API",
        action: "Enviar Mensaje WhatsApp (sendText)",
        method: "POST",
        url,
        target: dispatchTarget,
        statusCode: res.status,
        success: false,
        durationMs,
        requestPreview: `Destino: ${dispatchTarget} | Intento: ${attempt}/2 | Texto: ${text.length > 70 ? `${text.slice(0, 70)}...` : text}`,
        error: errBody || `HTTP ${res.status}`,
        responseSnippet: errBody.slice(0, 500)
      });
      if (isSocketClosed && attempt === 1) {
        const reconnected = await ensureEvolutionInstanceConnected();
        if (reconnected) {
          await sleepMs(800);
          continue;
        }
      }
      if (!isManualAgent) {
        recentOutboundDispatches.delete(dispatchKey);
      }
      return { ok: false, socketClosed: isSocketClosed };
    } catch (fetchErr) {
      const durationMs = Date.now() - t0;
      recordSystemApiLog({
        service: "Evolution API",
        action: "Enviar Mensaje WhatsApp (sendText)",
        method: "POST",
        url,
        target: dispatchTarget,
        statusCode: 0,
        success: false,
        durationMs,
        requestPreview: `Destino: ${dispatchTarget} | Intento: ${attempt}/2`,
        error: fetchErr?.message || "Error de red o timeout al despachar a Evolution API"
      });
      if (attempt === 1 && !isManualAgent) {
        const reconnected = await ensureEvolutionInstanceConnected();
        if (reconnected) {
          await sleepMs(800);
          continue;
        }
      }
      if (!isManualAgent) {
        recentOutboundDispatches.delete(dispatchKey);
      }
      return { ok: false, socketClosed: true };
    }
  }
  if (!isManualAgent) {
    recentOutboundDispatches.delete(dispatchKey);
  }
  return { ok: false, socketClosed: true };
}
async function sendEvolutionMessage(numberOrJid, text, delayMs = 500) {
  const res = await sendEvolutionMessageWithStatus(numberOrJid, text, delayMs);
  return res.ok;
}
async function sendEvolutionTypingPresence(conv, durationMs = 3500) {
  if (!appConfig.evolution.serverUrl || !appConfig.evolution.apiKey) return;
  if (isWhatsAppGroup(conv.sessionId) || isWhatsAppGroup(conv.customerPhone)) return;
  const baseUrl = appConfig.evolution.serverUrl.replace(/\/$/, "");
  const url = `${baseUrl}/chat/sendPresence/${appConfig.evolution.instance}`;
  const cleanPhone = (conv.customerPhone || "").replace(/\D/g, "");
  const targets = /* @__PURE__ */ new Set();
  if (cleanPhone.length >= 10 && cleanPhone.length <= 13) {
    const std = cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone;
    targets.add(`${std}@s.whatsapp.net`);
  }
  if (conv.sessionId && !isWhatsAppGroup(conv.sessionId)) {
    targets.add(conv.sessionId);
  }
  const related = relatedJidsBySession.get(conv.sessionId);
  if (related) {
    for (const r of related) {
      if (r && !isWhatsAppGroup(r)) targets.add(r);
    }
  }
  const primaryTarget = Array.from(targets)[0] || conv.sessionId;
  const t0 = Date.now();
  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: appConfig.evolution.apiKey
      },
      body: JSON.stringify({
        number: primaryTarget,
        delay: durationMs,
        presence: "composing"
      }),
      signal: AbortSignal.timeout(durationMs + 3e3)
    }).catch(() => null);
  } catch {
  }
  recordSystemApiLog({
    service: "Evolution API",
    action: `Estado Escribiendo... (${(durationMs / 1e3).toFixed(1)}s)`,
    method: "POST",
    url,
    target: primaryTarget,
    statusCode: 201,
    success: true,
    durationMs: Date.now() - t0,
    requestPreview: `Cliente: ${conv.customerName} (${primaryTarget}) | presence: composing (${durationMs}ms)`,
    responseSnippet: '{"presence":"composing"}'
  });
}
async function sendEvolutionMessageToConversation(conv, text, delayMs = 1e3, isManualAgent = false, quoted) {
  if (isWhatsAppGroup(conv.sessionId) || isWhatsAppGroup(conv.customerPhone)) {
    console.log(`\u{1F6E1}\uFE0F [Grupo bloqueado]: Env\xEDo a grupo cancelado para sesi\xF3n ${conv.sessionId}`);
    return { ok: false };
  }
  const cleanPhone = (conv.customerPhone || "").replace(/\D/g, "");
  const preferredLid = lastInboundLidBySession.get(conv.sessionId) || (conv.sessionId.endsWith("@lid") ? conv.sessionId : "");
  const relatedLid = Array.from(relatedJidsBySession.get(conv.sessionId) || []).find((j) => j.endsWith("@lid")) || "";
  const standardPhoneJid = cleanPhone.length >= 10 && cleanPhone.length <= 13 ? `${cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone}@s.whatsapp.net` : "";
  let primaryTarget = "";
  let fallbackTarget = "";
  if (preferredLid && preferredLid.endsWith("@lid")) {
    primaryTarget = preferredLid;
    fallbackTarget = standardPhoneJid;
  } else if (standardPhoneJid) {
    primaryTarget = standardPhoneJid;
    fallbackTarget = relatedLid;
  } else {
    const mappedPhone = lidToPhoneMap.get(conv.sessionId) || (cleanPhone ? lidToPhoneMap.get(cleanPhone) : void 0);
    if (mappedPhone) {
      const cleanM = mappedPhone.replace(/\D/g, "");
      const stdM = cleanM.length === 10 && /^(809|829|849)/.test(cleanM) ? `1${cleanM}` : cleanM;
      primaryTarget = `${stdM}@s.whatsapp.net`;
      fallbackTarget = relatedLid;
    } else if (conv.sessionId && !conv.sessionId.includes("@lid")) {
      primaryTarget = conv.sessionId;
    } else if (cleanPhone) {
      primaryTarget = cleanPhone;
    } else {
      primaryTarget = conv.sessionId;
    }
  }
  const contactKeys = getConversationContactKeys(conv);
  const trimmedText = text.trim();
  let result = await sendEvolutionMessageWithStatus(primaryTarget, text, delayMs, isManualAgent, quoted);
  if (!result.ok && fallbackTarget && fallbackTarget !== primaryTarget) {
    console.warn(`\u26A0\uFE0F [WhatsApp Fallback]: Fall\xF3 env\xEDo a ${primaryTarget}; reintentando con ${fallbackTarget}`);
    result = await sendEvolutionMessageWithStatus(fallbackTarget, text, delayMs, isManualAgent, quoted);
    if (result.ok) {
      primaryTarget = fallbackTarget;
    }
  }
  if (result.ok) {
    if (!isManualAgent) {
      for (const k of contactKeys) {
        const cleanK = k.replace(/@.*$/, "").replace(/\D/g, "") || k;
        recentOutboundDispatches.set(`${cleanK}::${trimmedText}`, Date.now());
      }
    }
    console.log(`\u2705 [WhatsApp Sent]: Mensaje entregado a ${conv.customerName} (${primaryTarget}) [ID: ${result.messageId || "N/A"}] (Manual: ${isManualAgent})`);
    return { ok: true, messageId: result.messageId };
  } else {
    return { ok: false };
  }
}
async function sendEvolutionMedia(numberOrJid, mediatype, mimetype, base64Data, caption, fileName) {
  const target = numberOrJid.includes("@") ? numberOrJid : numberOrJid.replace(/\D/g, "");
  const cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, "");
  const url = `${appConfig.evolution.serverUrl}/message/sendMedia/${appConfig.evolution.instance}`;
  const t0 = Date.now();
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: appConfig.evolution.apiKey
      },
      body: JSON.stringify({
        number: target,
        mediatype,
        mimetype,
        caption: caption || "",
        media: cleanBase64,
        fileName: fileName || `archivo.${mediatype === "image" ? "jpg" : mediatype === "video" ? "mp4" : "pdf"}`
      })
    });
    const durationMs = Date.now() - t0;
    const resBody = await res.text().catch(() => "");
    recordSystemApiLog({
      service: "Evolution API",
      action: `Enviar Multimedia (${mediatype})`,
      method: "POST",
      url,
      target,
      statusCode: res.status,
      success: res.ok,
      durationMs,
      requestPreview: `Destino: ${target} | Archivo: ${fileName || mediatype} | Caption: ${caption || "(sin texto)"}`,
      responseSnippet: resBody.slice(0, 400),
      error: res.ok ? void 0 : `HTTP ${res.status}: ${resBody.slice(0, 300)}`
    });
    return res.ok;
  } catch (err) {
    recordSystemApiLog({
      service: "Evolution API",
      action: `Enviar Multimedia (${mediatype})`,
      method: "POST",
      url,
      target,
      statusCode: 0,
      success: false,
      durationMs: Date.now() - t0,
      error: err.message
    });
    console.log(`[Evolution API Send Media Info]: ${err.message}`);
    return false;
  }
}
async function sendOdooProductPhotoWithCaptionToConversation(conv, product, caption) {
  if (isWhatsAppGroup(conv.sessionId) || isWhatsAppGroup(conv.customerPhone)) {
    return { ok: false, sentAsImage: false };
  }
  const cleanPhone = (conv.customerPhone || "").replace(/\D/g, "");
  const preferredLid = lastInboundLidBySession.get(conv.sessionId) || (conv.sessionId.endsWith("@lid") ? conv.sessionId : "");
  const relatedLid = Array.from(relatedJidsBySession.get(conv.sessionId) || []).find((j) => j.endsWith("@lid")) || "";
  const standardPhoneJid = cleanPhone.length >= 10 && cleanPhone.length <= 13 ? `${cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone}@s.whatsapp.net` : "";
  let primaryTarget = "";
  let fallbackTarget = "";
  if (preferredLid && preferredLid.endsWith("@lid")) {
    primaryTarget = preferredLid;
    fallbackTarget = standardPhoneJid;
  } else if (standardPhoneJid) {
    primaryTarget = standardPhoneJid;
    fallbackTarget = relatedLid;
  } else {
    primaryTarget = conv.sessionId || cleanPhone;
  }
  try {
    const imgUrl = `https://todolapto.com.do/web/image/product.template/${product.id}/image_512`;
    const imgRes = await fetch(imgUrl, { signal: AbortSignal.timeout(5500) });
    if (imgRes.ok) {
      const contentType = imgRes.headers.get("content-type") || "image/jpeg";
      const arrBuf = await imgRes.arrayBuffer();
      if (contentType.startsWith("image/") && arrBuf.byteLength >= 1500) {
        const base64 = Buffer.from(arrBuf).toString("base64");
        const imgDataUri = `data:${contentType};base64,${base64}`;
        const fileName = `${product.name.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 48)}.jpg`;
        const trySendMedia = async (targetJid) => {
          const endpoint = `${appConfig.evolution.serverUrl}/message/sendMedia/${appConfig.evolution.instance}`;
          const res = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: appConfig.evolution.apiKey
            },
            body: JSON.stringify({
              number: targetJid.includes("@") ? targetJid : targetJid.replace(/\D/g, ""),
              mediatype: "image",
              mimetype: contentType,
              caption,
              media: base64,
              fileName
            })
          });
          const bodyText = await res.text().catch(() => "");
          let msgId;
          try {
            const parsed = JSON.parse(bodyText);
            msgId = parsed?.key?.id || parsed?.data?.key?.id;
          } catch {
          }
          return { ok: res.ok, messageId: msgId };
        };
        let mediaResult = await trySendMedia(primaryTarget);
        if (!mediaResult.ok && fallbackTarget && fallbackTarget !== primaryTarget) {
          mediaResult = await trySendMedia(fallbackTarget);
        }
        if (mediaResult.ok) {
          const contactKeys = getConversationContactKeys(conv);
          const trimmedText = caption.trim();
          for (const k of contactKeys) {
            const cleanK = k.replace(/@.*$/, "").replace(/\D/g, "") || k;
            recentOutboundDispatches.set(`${cleanK}::${trimmedText}`, Date.now());
          }
          console.log(`\u{1F4F8} [WhatsApp Product Photo Sent]: Foto de "${product.name}" entregada a ${conv.customerName}`);
          return { ok: true, sentAsImage: true, imgDataUri, messageId: mediaResult.messageId };
        }
      }
    }
  } catch (err) {
    console.warn(`[Odoo Product Photo Fallback to Text]: ${err?.message || err}`);
  }
  const textRes = await sendEvolutionMessageToConversation(conv, caption, 900, false);
  return { ok: textRes.ok, sentAsImage: false, messageId: textRes.messageId };
}
async function sendEvolutionAudio(numberOrJid, base64Audio) {
  const target = numberOrJid.includes("@") ? numberOrJid : numberOrJid.replace(/\D/g, "");
  const cleanBase64 = base64Audio.replace(/^data:[^;]+;base64,/, "");
  const url = `${appConfig.evolution.serverUrl}/message/sendWhatsAppAudio/${appConfig.evolution.instance}`;
  const t0 = Date.now();
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: appConfig.evolution.apiKey
      },
      body: JSON.stringify({
        number: target,
        audio: cleanBase64,
        delay: 500
      })
    });
    const durationMs = Date.now() - t0;
    const resBody = await res.text().catch(() => "");
    recordSystemApiLog({
      service: "Evolution API",
      action: "Enviar Nota de Voz PTT (sendWhatsAppAudio)",
      method: "POST",
      url,
      target,
      statusCode: res.status,
      success: res.ok,
      durationMs,
      requestPreview: `Destino: ${target} | Nota de voz PTT`,
      responseSnippet: resBody.slice(0, 400),
      error: res.ok ? void 0 : `HTTP ${res.status}: ${resBody.slice(0, 300)}`
    });
    return res.ok;
  } catch (err) {
    recordSystemApiLog({
      service: "Evolution API",
      action: "Enviar Nota de Voz PTT (sendWhatsAppAudio)",
      method: "POST",
      url,
      target,
      statusCode: 0,
      success: false,
      durationMs: Date.now() - t0,
      error: err.message
    });
    console.log(`[Evolution API Send Audio Info]: ${err.message}`);
    return false;
  }
}
async function fetchMediaBase64FromEvolution(messageId, convertToMp4 = false, remoteJid) {
  const cleanId = String(messageId || "").replace(/^evo-/, "").trim();
  if (!cleanId) return null;
  const cacheKey = `${cleanId}_${convertToMp4}`;
  if (mediaCache.has(cacheKey)) {
    const cached = mediaCache.get(cacheKey);
    return { ...cached, base64: cached.buffer.toString("base64") };
  }
  const rawRecord = rawEvolutionRecordsByMsgId.get(cleanId) || rawEvolutionRecordsByMsgId.get(messageId);
  const embeddedBase64 = rawRecord?.base64 || rawRecord?.message?.imageMessage?.base64 || rawRecord?.message?.audioMessage?.base64;
  if (embeddedBase64) {
    const rawMime = rawRecord?.message?.imageMessage?.mimetype || rawRecord?.message?.audioMessage?.mimetype || "image/jpeg";
    const buffer = Buffer.from(embeddedBase64, "base64");
    mediaCache.set(cacheKey, { buffer, mimetype: rawMime });
    return { buffer, mimetype: rawMime, base64: embeddedBase64 };
  }
  const url = `${appConfig.evolution.serverUrl}/chat/getBase64FromMediaMessage/${appConfig.evolution.instance}`;
  const candidateJids = /* @__PURE__ */ new Set();
  if (remoteJid) candidateJids.add(remoteJid);
  if (rawRecord?.key?.remoteJid) candidateJids.add(rawRecord.key.remoteJid);
  if (remoteJid) {
    const mapped = lidToPhoneMap.get(remoteJid) || lidToPhoneMap.get(remoteJid.replace(/@.*$/, ""));
    if (mapped) candidateJids.add(`${mapped}@s.whatsapp.net`);
    const rel = relatedJidsBySession.get(remoteJid);
    if (rel) {
      for (const r of rel) candidateJids.add(r);
    }
  }
  for (const conv of conversations) {
    if (conv.messages?.some((m) => m.evolutionMessageId === cleanId || m.id === cleanId)) {
      candidateJids.add(conv.sessionId);
      if (conv.customerPhone) candidateJids.add(`${conv.customerPhone}@s.whatsapp.net`);
      const rel = relatedJidsBySession.get(conv.sessionId);
      if (rel) {
        for (const r of rel) candidateJids.add(r);
      }
      break;
    }
  }
  const payloads = [
    { "message.key.id": cleanId, convertToMp4 },
    { message: { key: { id: cleanId } }, convertToMp4 },
    rawRecord?.key ? { message: { key: rawRecord.key, message: rawRecord.message }, convertToMp4 } : null
  ];
  for (const j of candidateJids) {
    payloads.push({ message: { key: { id: cleanId, remoteJid: j, fromMe: false } }, convertToMp4 });
    payloads.push({ message: { key: { id: cleanId, remoteJid: j, fromMe: true } }, convertToMp4 });
    payloads.push({ message: { key: { id: cleanId, remoteJid: j } }, convertToMp4 });
    payloads.push({ "message.key.id": cleanId, "message.key.remoteJid": j, convertToMp4 });
  }
  const validPayloads = payloads.filter(Boolean);
  for (const payload of validPayloads) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: appConfig.evolution.apiKey
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12e3)
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (!data?.base64) continue;
      const buffer = Buffer.from(data.base64, "base64");
      const mimetype = data.mimetype || (convertToMp4 ? "video/mp4" : "application/octet-stream");
      if (mediaCache.size > 50) {
        const firstKey = mediaCache.keys().next().value;
        if (firstKey) mediaCache.delete(firstKey);
      }
      mediaCache.set(cacheKey, { buffer, mimetype });
      return { buffer, mimetype, base64: data.base64 };
    } catch {
    }
  }
  console.log(`[Evolution Media Notice for ${cleanId}]: No se pudo descargar el medio de Evolution API`);
  return null;
}
function buildHumanBenefitPitch(p) {
  const hay = `${p.name || ""} ${p.specsSummary || ""} ${p.description_sale || ""}`.toLowerCase();
  const touchNote = /\b(x360|touch|t[aá]ctil)\b/i.test(hay) ? " con pantalla t\xE1ctil" : "";
  if (p.category === "laptop") {
    if (/\b(chromebook|chrobook)\b/i.test(hay)) {
      return `Ligera y pr\xE1ctica${touchNote} para clases virtuales, Google Classroom, tareas, YouTube y uso diario`;
    }
    const hasHighCpu = /\b(i7|i9|ryzen\s*[579])\b/i.test(hay);
    const has16Ram = /\b(16\s*gb|32\s*gb)\b/i.test(hay);
    const hasI5 = /\b(i5|ryzen\s*3)\b/i.test(hay);
    const hasI3 = /\bi3\b/i.test(hay);
    const hasSsd = /\b(ssd|nvme|m\.2)\b/i.test(hay);
    if (hasHighCpu && has16Ram) {
      return `Alto rendimiento${touchNote}: enciende en segundos y mueve dise\xF1o, programaci\xF3n, Excel pesado y multitarea intensa sin frizarse`;
    }
    if (hasHighCpu || has16Ram) {
      return `Potencia ejecutiva${touchNote}: ideal para multitarea exigente, sistemas contables, universidad avanzada y decenas de pesta\xF1as fluidas`;
    }
    if (hasI5) {
      return hasSsd ? `R\xE1pida con disco SSD${touchNote}: trabaja fluida con Excel, facturaci\xF3n, videollamadas y estudios universitarios` : `Fluida y resistente${touchNote} para oficina, facturaci\xF3n, universidad y trabajo diario continuo`;
    }
    if (hasI3) {
      return `Confiable y \xE1gil${touchNote} para oficina, facturaci\xF3n, clases universitarias y documentos sin lentitud`;
    }
    return `Econ\xF3mica y funcional${touchNote}, lista para estudios, navegaci\xF3n, documentos y tareas del d\xEDa a d\xEDa`;
  }
  if (p.category === "monitor") {
    return "Ampl\xEDa tu comodidad visual para trabajar a doble pantalla en oficina, dise\xF1o o contabilidad";
  }
  if (p.category === "impresora") {
    if (/\b(termica|t[eé]rmica|recibo|etiqueta|58mm|80mm|pos)\b/i.test(hay)) {
      return "Impresi\xF3n directa sin tinta, ideal para facturaci\xF3n r\xE1pida en negocios y puntos de venta";
    }
    return "Ideal para impresiones n\xEDtidas en oficina, negocio o tareas de estudio";
  }
  return "";
}
function formatWhatsAppProductBlock(p, idx) {
  const condBadge = p.condition === "Nuevo" ? "\u2728 Nuevo de Caja (Garant\xEDa 1 a\xF1o)" : "\u267B\uFE0F Reacondicionado Clase A (Garant\xEDa 6 meses)";
  const specsLine = p.specsSummary || p.description_sale ? `
\u2699\uFE0F ${p.specsSummary || p.description_sale}` : "";
  const benefitText = buildHumanBenefitPitch(p);
  const benefitLine = benefitText ? `
\u{1F4A1} *Rendimiento:* ${benefitText}` : "";
  const useLine = !benefitLine && p.useCases && p.useCases.length > 0 ? `
\u{1F3AF} Ideal para: ${p.useCases.join(" \xB7 ")}` : "";
  const url = p.website_url ? `
\u{1F517} https://todolapto.com.do${p.website_url}` : "";
  const stockBadge = p.virtual_available === 1 && p.category !== "accesorio" ? `\u{1F4E6} 1 unidad *(\xA1\xFAltima disponible!)*` : p.virtual_available > 0 ? `\u{1F4E6} ${p.virtual_available} unidad(es)` : "\u{1F310} Publicado en web (confirmar stock en tienda)";
  return `*${idx + 1}.* *${p.name}*
\u{1F4B0} RD$${p.list_price.toLocaleString()} | ${stockBadge} | \u{1F3F7}\uFE0F ${condBadge}${specsLine}${benefitLine}${useLine}${url}`;
}
function extractBudgetQuery(text) {
  if (!text) return null;
  const s = text.toLowerCase().replace(/\bcuatro\s+mil\b/g, "4000").replace(/\bcinco\s+mil\b/g, "5000").replace(/\bseis\s+mil\b/g, "6000").replace(/\bsiete\s+mil\b/g, "7000").replace(/\bocho\s+mil\b/g, "8000").replace(/\bnueve\s+mil\b/g, "9000").replace(/\bdiez\s+mil\b/g, "10000").replace(/\bonce\s+mil\b/g, "11000").replace(/\bdoce\s+mil\b/g, "12000").replace(/\btrece\s+mil\b/g, "13000").replace(/\bcatorce\s+mil\b/g, "14000").replace(/\bquince\s+mil\b/g, "15000").replace(/\bdieciseis\s+mil\b/g, "16000").replace(/\bdiecisiete\s+mil\b/g, "17000").replace(/\bdieciocho\s+mil\b/g, "18000").replace(/\bdiecinueve\s+mil\b/g, "19000").replace(/\bveinte\s+mil\b/g, "20000").replace(/\bveinticinco\s+mil\b/g, "25000").replace(/\btreinta\s+mil\b/g, "30000");
  if (/\b(m[aá]s\s+econ[oó]mica|m[aá]s\s+barata|algo\s+econ[oó]mico|laptop\s+econ[oó]mica|laptops\s+econ[oó]micas|baratas|econ[oó]micas)\b/i.test(s)) {
    return {
      min: 3500,
      max: 9e3,
      target: 6e3,
      label: "Gama Econ\xF3mica (RD$4,000 a RD$9,000)"
    };
  }
  const parseAmount = (rawNum, hasMilSuffix) => {
    const cleaned = rawNum.replace(/[,.\s]/g, "");
    let val = parseFloat(cleaned);
    if (isNaN(val)) return 0;
    if (hasMilSuffix && val < 1e3) val *= 1e3;
    return val;
  };
  const rangeMatch = s.match(
    /(?:entre|de)\s*(?:rd\$|\$)?\s*(\d{1,3}(?:[.,]\d{3})+|\d{1,6})\s*(mil|k)?\s*(?:y|a|-|hasta)\s*(?:rd\$|\$)?\s*(\d{1,3}(?:[.,]\d{3})+|\d{1,6})\s*(mil|k)?/i
  );
  if (rangeMatch) {
    const hasMil2 = Boolean(rangeMatch[4]);
    const hasMil1 = Boolean(rangeMatch[2]) || hasMil2 && Number(rangeMatch[1]) < 100;
    const v1 = parseAmount(rangeMatch[1], hasMil1);
    const v2 = parseAmount(rangeMatch[3], hasMil2);
    if (v1 >= 500 && v2 >= 1e3 && v2 >= v1) {
      return {
        min: v1,
        max: v2 + 1e3,
        target: Math.round((v1 + v2) / 2),
        label: `Rango solicitado: RD$${v1.toLocaleString()} a RD$${v2.toLocaleString()}`
      };
    }
  }
  const maxMatch = s.match(
    /(?:menos de|hasta|m[aá]ximo|no pase de|por debajo de|tope de)\s*(?:rd\$|\$)?\s*(\d{1,3}(?:[.,]\d{3})+|\d{1,6})\s*(mil|k)?/i
  );
  if (maxMatch) {
    const v = parseAmount(maxMatch[1], Boolean(maxMatch[2]));
    if (v >= 1e3 && v <= 15e4) {
      return {
        min: 1e3,
        max: v + 500,
        target: v,
        label: `Presupuesto m\xE1ximo hasta RD$${v.toLocaleString()}`
      };
    }
  }
  const targetMatch = s.match(
    /(?:tengo|presupuesto(?: de)?|busco(?: algo| una| un)? de|laptop de|computadora de|equipo de|como de|alrededor de|por|con|de|en)\s*(?:rd\$|\$)?\s*(\d{1,3}(?:[.,]\d{3})+|\d{1,6})\s*(mil|k|pesos|dop)?/i
  ) || s.match(/(?:rd\$|\$)\s*(\d{1,3}(?:[.,]\d{3})+|\d{4,6})\s*(mil|k|pesos)?/i) || s.match(/\b(\d{1,2})\s*(mil|k)\s*(?:pesos|dop)?\b/i) || s.match(/\b(\d{1,3}(?:[.,]\d{3})+|\d{4,6})\s*(?:pesos|dop)\b/i);
  if (targetMatch) {
    const suffix = (targetMatch[2] || "").toLowerCase();
    const isMil = suffix === "mil" || suffix === "k";
    const v = parseAmount(targetMatch[1], isMil);
    if (v >= 2500 && v <= 15e4) {
      const min = Math.max(2e3, Math.round(v * 0.72));
      const max = v + 2200;
      return {
        min,
        max,
        target: v,
        label: `Presupuesto de RD$${v.toLocaleString()} (mostrando opciones desde RD$${min.toLocaleString()} hasta RD$${max.toLocaleString()})`
      };
    }
  }
  return null;
}
function detectRequestedBrandOrLine(text) {
  if (!text) return null;
  const s = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const matched = [];
  if (/\bthinkpad\b/i.test(s)) {
    matched.push({
      key: "thinkpad",
      parentBrand: "lenovo",
      label: "Lenovo ThinkPad",
      matcher: (p) => /thinkpad/i.test(p.name)
    });
  }
  if (/\blatitude\b/i.test(s)) {
    matched.push({
      key: "latitude",
      parentBrand: "dell",
      label: "Dell Latitude",
      matcher: (p) => /latitude/i.test(p.name)
    });
  }
  if (/\binspiron\b/i.test(s)) {
    matched.push({
      key: "inspiron",
      parentBrand: "dell",
      label: "Dell Inspiron",
      matcher: (p) => /inspiron/i.test(p.name)
    });
  }
  if (/\bprobook\b/i.test(s)) {
    matched.push({
      key: "probook",
      parentBrand: "hp",
      label: "HP ProBook",
      matcher: (p) => /probook/i.test(p.name)
    });
  }
  if (/\belitebook\b/i.test(s)) {
    matched.push({
      key: "elitebook",
      parentBrand: "hp",
      label: "HP EliteBook",
      matcher: (p) => /elitebook/i.test(p.name)
    });
  }
  if (/\benvy\b/i.test(s)) {
    matched.push({
      key: "envy",
      parentBrand: "hp",
      label: "HP Envy",
      matcher: (p) => /envy/i.test(p.name)
    });
  }
  if (/\bzbook\b/i.test(s)) {
    matched.push({
      key: "zbook",
      parentBrand: "hp",
      label: "HP ZBook",
      matcher: (p) => /zbook/i.test(p.name)
    });
  }
  if (/\bideapad\b/i.test(s)) {
    matched.push({
      key: "ideapad",
      parentBrand: "lenovo",
      label: "Lenovo IdeaPad",
      matcher: (p) => /ideapad/i.test(p.name)
    });
  }
  if (/\byoga\b/i.test(s)) {
    matched.push({
      key: "yoga",
      parentBrand: "lenovo",
      label: "Lenovo Yoga",
      matcher: (p) => /yoga/i.test(p.name)
    });
  }
  if (/\bchromebook\b|\bchrobook\b/i.test(s) && !/\b(sin|no|ni|menos|excepto)\s+(?:las\s+|los\s+)?(?:chromebooks?|chrobooks?)\b/i.test(s)) {
    matched.push({
      key: "chromebook",
      label: "Chromebooks",
      matcher: (p) => /chromebook|chrobook|c203x|c771/i.test(`${p.name} ${p.description_sale || ""}`)
    });
  }
  const hasSublineFor = (brandKey) => matched.some((m) => m.parentBrand === brandKey);
  if (/\bdell\b/i.test(s) && !hasSublineFor("dell")) {
    matched.push({
      key: "dell",
      label: "Dell",
      matcher: (p) => (p.brand || "").toLowerCase() === "dell" || /\bdell\b|\blatitude\b|\binspiron\b/i.test(p.name)
    });
  }
  if (/\blenovo\b/i.test(s) && !hasSublineFor("lenovo")) {
    matched.push({
      key: "lenovo",
      label: "Lenovo",
      matcher: (p) => ((p.brand || "").toLowerCase() === "lenovo" || /\blenovo\b|\bthinkpad\b|\bideapad\b|\byoga\b|\bthinkcentro\b/i.test(p.name)) && !/\bedu\s*gear\b/i.test(p.name)
    });
  }
  if (/\b(hp|hewlett)\b/i.test(s) && !hasSublineFor("hp")) {
    matched.push({
      key: "hp",
      label: "HP",
      matcher: (p) => (p.brand || "").toLowerCase() === "hp" || /\bhp\b|\bprobook\b|\belitebook\b|\benvy\b|\bzbook\b|\bstream\b|\bpavilion\b|\bvictus\b/i.test(p.name)
    });
  }
  if (/\basus\b/i.test(s)) {
    matched.push({
      key: "asus",
      label: "Asus",
      matcher: (p) => (p.brand || "").toLowerCase() === "asus" || /\basus\b|\bc203x\b|\bvivobook\b|\bzenbook\b|\btuf\b|\brog\b/i.test(p.name)
    });
  }
  if (/\bacer\b/i.test(s)) {
    matched.push({
      key: "acer",
      label: "Acer",
      matcher: (p) => (p.brand || "").toLowerCase() === "acer" || /\bacer\b|\bc771\b|\bc730\b|\baspire\b|\bnitro\b|\bpredator\b/i.test(p.name)
    });
  }
  if (/\bmacbook\b/i.test(s) || /\bmac\b/i.test(s) && !/\b(cargador|cable|funda|adaptador)\b/i.test(s)) {
    matched.push({
      key: "macbook",
      parentBrand: "apple",
      label: "Apple / MacBook",
      matcher: (p) => p.category === "laptop" && /\b(macbook|apple)\b/i.test(p.name)
    });
  }
  if (/\bapple\b/i.test(s) && !hasSublineFor("apple")) {
    matched.push({
      key: "apple",
      label: "Apple",
      matcher: (p) => (p.brand || "").toLowerCase() === "apple" || /\bapple\b|\bmacbook\b|\bipad\b|\biphone\b/i.test(p.name)
    });
  }
  if (/\bsamsung\b/i.test(s)) {
    matched.push({
      key: "samsung",
      label: "Samsung",
      matcher: (p) => (p.brand || "").toLowerCase() === "samsung" || /\bsamsung\b/i.test(p.name)
    });
  }
  if (/\bmsi\b/i.test(s)) {
    matched.push({
      key: "msi",
      label: "MSI",
      matcher: (p) => (p.brand || "").toLowerCase() === "msi" || /\bmsi\b/i.test(p.name)
    });
  }
  if (/\btoshiba\b|\bdynabook\b/i.test(s)) {
    matched.push({
      key: "toshiba",
      label: "Toshiba",
      matcher: (p) => (p.brand || "").toLowerCase() === "toshiba" || /\btoshiba\b|\bdynabook\b/i.test(p.name)
    });
  }
  if (/\bsurface\b/i.test(s)) {
    matched.push({
      key: "surface",
      label: "Microsoft Surface",
      matcher: (p) => /\bsurface\b/i.test(p.name)
    });
  }
  if (/\bedu\s*gear\b/i.test(s)) {
    matched.push({
      key: "edugear",
      label: "EDU GEAR",
      matcher: (p) => /\bedu\s*gear\b/i.test(p.name)
    });
  }
  if (matched.length === 0) return null;
  if (matched.length === 1) {
    return {
      label: matched[0].label,
      matcher: matched[0].matcher
    };
  }
  return {
    label: matched.map((m) => m.label).join(" / "),
    matcher: (p) => matched.some((m) => m.matcher(p))
  };
}
function detectRequestedUseCase(text) {
  if (!text) return null;
  const s = text.toLowerCase();
  if (/\b(gamer|gamers|gaming|juego|juegos|jugar|free\s*fire|roblox|fortnite|gta|valorant|stream|streaming)\b/i.test(s)) {
    return {
      id: "gaming",
      label: "Gaming / Juegos y Alto Rendimiento",
      pitch: "Equipos con procesadores potentes (Intel Core i5 Serie H / Core i7 de 10ma Gen, 8GB a 16GB de RAM y discos SSD ultrarr\xE1pidos) capaces de mover juegos y tareas exigentes con fluidez.",
      matcher: (p) => p.category === "laptop" && Boolean(
        p.useCases?.some((u) => u.toLowerCase().includes("gaming")) || /\b10300h\b|\benvy\b|\bi7\b|\b5420\b|\b5510\b|\b5511\b|\b5310\b|\b850\s*g4\b/i.test(
          `${p.name} ${p.specsSummary || ""}`
        )
      )
    };
  }
  if (/\b(programar|programaci[oó]n|programador|desarrollo|software|ingenier[ií]a|arquitectura|autocad|dise[ñn]o|edici[oó]n|editar|render|multitarea\s*pesada|contenidos?|creador(?:a|es)?|tiktoker|youtuber|influencer|photoshop|illustrator|premiere|capcut|after\s*effects|davinci|lightroom)\b/i.test(s)) {
    return {
      id: "programacion",
      label: "Programaci\xF3n, Ingenier\xEDa, Dise\xF1o, Edici\xF3n y Creaci\xF3n de Contenido",
      pitch: "Laptops empresariales de alto desempe\xF1o con procesadores Intel Core i5 (8va/10ma/11va Gen) e Intel Core i7, 8GB a 16GB de RAM y almacenamiento SSD NVMe.",
      matcher: (p) => p.category === "laptop" && Boolean(
        p.useCases?.some((u) => u.toLowerCase().includes("programaci\xF3n")) || p.list_price >= 15e3
      )
    };
  }
  if (/\b(oficina|trabajo|trabajar|negocio|negocios|contabilidad|facturar|facturaci[oó]n|empresa|empresarial|administrativo|secretaria|excel|word|office|universidad|universitario|tesis)\b/i.test(s)) {
    return {
      id: "oficina",
      label: "Oficina, Trabajo, Negocios, Contabilidad y Universidad",
      pitch: "L\xEDneas empresariales (Dell Latitude, Lenovo ThinkPad, HP ProBook/EliteBook e IdeaPad) con procesadores Intel Core i3/i5/i7, 8GB+ RAM y SSD, dise\xF1adas para trabajar largas jornadas con Excel, sistemas de facturaci\xF3n, oficina y universidad.",
      matcher: (p) => p.category === "laptop" && Boolean(p.useCases?.some((u) => u.toLowerCase().includes("oficina"))) && !/chromebook|chrobook|edu\s*gear|c203x|c771/i.test(p.name)
    };
  }
  if (/\b(estudio|estudiar|estudios|escuela|escolar|colegio|ni[ñn]o|ni[ñn]a|hijo|hija|tareas|clases\s*virtuales|b[aá]sico|basico|navegar|youtube)\b/i.test(s)) {
    return {
      id: "estudios",
      label: "Estudios, Escuela, Clases Virtuales y Uso Diario",
      pitch: "Equipos resistentes, ligeros y econ\xF3micos ideales para clases virtuales, tareas escolares, investigaci\xF3n web y uso estudiantil desde RD$4,000.",
      matcher: (p) => p.category === "laptop" && Boolean(p.useCases?.some((u) => u.toLowerCase().includes("estudios"))) && p.list_price <= 15e3
    };
  }
  return null;
}
function isCableOrWiringItem(name, odooCateg = "") {
  const combined = `${name} ${odooCateg}`.toLowerCase();
  return /\b(cable\b|cables\b|cord[oó]n|cordones\b|patch\s*cord|cable\s*hdmi|hdmi\s*cable|cable\s*de\s*poder|cable\s*poder|power\s*cable|cable\s*vga|vga\s*cable|cable\s*usb|usb\s*cable|cable\s*tipo\s*c|type\s*c\s*cable|cable\s*lightning|cable\s*red|cable\s*rj45|cable\s*utp|adaptador\s*cable|extensi[oó]n\s*usb|extensi[oó]n\s*el[eé]ctrica|conector\s*cable)\b/i.test(
    combined
  );
}
function isRepairOrWorkshopMessage(raw) {
  if (!raw) return false;
  const norm = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\b(arregl\w*|repar\w*|taller|servicio\s*tecnico|chequea\w*|chequeo|revisar|revisando|revision|diagnostic\w*|mantenimiento|formatear|formateando|calibrar)\b/i.test(
    norm
  )) {
    return true;
  }
  if (/\b(seguimiento\s*(?:a|al|de|del)|que\s*me\s*dicen\s*de\s*(?:la|mi|el)|ya\s*esta\s*list[oa]|list[oa]\s*para\s*(?:retirar|recoger|buscar)|pasar\s*a\s*(?:retirar|recoger|buscar)|ir\s*a\s*(?:retirar\w*|recoger\w*|buscar\w*)|(?:pc|laptop|lapto|computadora|equipo|maquina|disco|impresora)\s+que\s+(?:deje|lleve|traje|mande|tengo\s+alla|esta\s+alla)|(?:deje|lleve|traje)\s+(?:una|la|mi|el|un)\s+(?:pc|laptop|lapto|computadora|equipo|maquina|disco|impresora))\b/i.test(
    norm
  )) {
    return true;
  }
  if (/\b(puerto\s*danado|no\s*lee\s*la[s]?\s*ram|memoria\s*ram\s*nueva\s*o\s*no|se\s*le\s*puso\s*una|que\s*sera\s*lo\s*que\s*tiene|no\s*enciende|no\s*prende|no\s*da\s*video|no\s*carga|no\s*arranca|no\s*sube|pantalla\s*rota|pantalla\s*danada|pantalla\s*partida|cambiar\s*(?:la\s*|el\s*)?(?:pantalla|teclado|bateria|bisagra|puerto|pin)|bisagra\s*(?:rota|partida|danada)|se\s*apaga|se\s*calienta|esto\s*no\s*me\s*abre|no\s*me\s*abre)\b/i.test(
    norm
  )) {
    return true;
  }
  return false;
}
function isQuotationOrPurchaseIntent(raw) {
  if (!raw) return false;
  const norm = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return /\b(cotiz\w*|proforma|factura\s*cotizacion|comprar\w*|apartar\w*|apartamela|apartamelo|reservar\w*|reservamela|reservamelo|mandamela|mandamelo|enviamela|enviamelo|hacer\s*(?:el\s*|un\s*)?pedido|confirm\w*\s*(?:el\s*|mi\s*)?pedido|la\s*quiero|lo\s*quiero|me\s*la\s*llevo|me\s*lo\s*llevo|pago\s*contra\s*entrega|por\s*transferencia|paso\s*a\s*(?:buscarla|retirarla|comprarla))\b/i.test(
    norm
  );
}
function detectGenericProductFamily(query, allowAdvisory = false) {
  if (!query) return null;
  if (isRepairOrWorkshopMessage(query) || isQuotationOrPurchaseIntent(query) || !allowAdvisory && isAdvisoryOrComparisonQuestion(query) || isWarrantyOrPolicyOrFeatureQuestion(query)) {
    return null;
  }
  const s = query.toLowerCase().replace(/https?:\/\/\S+/gi, " ").replace(/\btodo\s*lapto\b/gi, " ");
  if (/\b(mouse|mouses|rat[oó]n|ratones)\b/i.test(s) && !/\b(pad|alfombrilla)\b/i.test(s)) {
    return {
      id: "mouse",
      label: "Mouse y Ratones",
      matcher: (p) => {
        const combined = `${p.name} ${p.odooCategory || ""}`.toLowerCase();
        const hasMouse = /\b(mouse|mouses|rat[oó]n|ratones)\b/i.test(combined);
        const isPadOnly = /\b(mouse\s*pad|pad\s*mouse|alfombrilla)\b/i.test(combined) && !/\b(con\s*mouse|combo\s*mouse|\+\s*mouse|mouse\s*optico|mouse\s*inalambrico|mouse\s*gamer)\b/i.test(combined);
        return hasMouse && !isPadOnly;
      }
    };
  }
  if (/\b(cartucho|cartuchos|tinta|tintas|toner|t[oó]ner|botella\s*de\s*tinta)\b/i.test(s)) {
    return {
      id: "tinta_cartucho",
      label: "Cartuchos, Tintas y T\xF3ner para Impresora",
      matcher: (p) => isPrinterSupplyOrConsumable(p.name, p.odooCategory)
    };
  }
  if (/\b(impresora|impresoras|printer|printers|multifuncional|multifuncionales|imprimir|fotocopiadora|fotocopiadoras)\b/i.test(s)) {
    return {
      id: "impresora",
      label: "Impresoras y Equipos de Impresi\xF3n",
      matcher: (p) => isActualPrinterMachine(p.name, p.odooCategory)
    };
  }
  if (/\b(teclado|teclados|keyboard|keyboards)\b/i.test(s)) {
    return {
      id: "teclado",
      label: "Teclados y Combos de Teclado",
      matcher: (p) => {
        const combined = `${p.name} ${p.odooCategory || ""}`.toLowerCase();
        const isTeclado = /\b(teclado|teclados|keyboard|keyboards)\b/i.test(combined);
        const isInternalPart = /\b(repuesto|interno|cinta\s*teclado|para\s*(?:dell|hp|lenovo|latitude|thinkpad)\s*(?:e\d{4}|\d{4}|g\d))\b/i.test(
          p.name
        );
        return isTeclado && !isInternalPart;
      }
    };
  }
  if (/\b(monitor|monitores|pantalla|pantallas|pantalla\s*de\s*pc|pantalla\s*para\s*pc|pantallas\s*pc)\b/i.test(s) && !/\b(tactil|táctil|partida|rota|pequeña)\b/i.test(s)) {
    return {
      id: "monitor",
      label: "Monitores y Pantallas",
      matcher: (p) => p.category === "monitor" || /\b(monitor|monitores)\b/i.test(`${p.name} ${p.odooCategory || ""}`)
    };
  }
  if (/\b(bocina|bocinas|speaker|speakers|parlante|parlantes)\b/i.test(s)) {
    return {
      id: "bocina",
      label: "Bocinas y Speakers",
      matcher: (p) => /\b(bocina|bocinas|speaker|speakers|parlante|parlantes|soundbar)\b/i.test(`${p.name} ${p.odooCategory || ""}`)
    };
  }
  if (/\b(audifonos|audífonos|headset|headsets|auricular|auriculares)\b/i.test(s)) {
    return {
      id: "audifonos",
      label: "Aud\xEDfonos y Headsets",
      matcher: (p) => /\b(audifono|audifonos|audífono|audífonos|headset|headsets|auricular|auriculares)\b/i.test(
        `${p.name} ${p.odooCategory || ""}`
      )
    };
  }
  if (/\b(cargador|cargadores|charger|fuente\s*de\s*poder\s*laptop)\b/i.test(s)) {
    return {
      id: "cargador",
      label: "Cargadores y Fuentes de Laptop",
      matcher: (p) => /\b(cargador|cargadores|charger|power\s*adapter)\b/i.test(`${p.name} ${p.odooCategory || ""}`)
    };
  }
  if (/\b(mochila|mochilas|bulto|bultos|malet[ií]n|maletines|funda\s*laptop)\b/i.test(s)) {
    return {
      id: "mochila",
      label: "Mochilas, Bultos y Maletines",
      matcher: (p) => /\b(mochila|mochilas|bulto|bultos|malet[ií]n|maletines|backpack|funda)\b/i.test(`${p.name} ${p.odooCategory || ""}`)
    };
  }
  if (/\b(disco\s*solido|disco\s*sólido|disco\s*duro|ssd|nvme|m\.2|disco\s*externo)\b/i.test(s) && !/\b(laptop|laptops|lapto|computadora|computadoras|pc|notebook)\b/i.test(s)) {
    return {
      id: "disco",
      label: "Discos SSD, NVMe y Discos Duros",
      matcher: (p) => /\b(ssd|disco\s*solido|disco\s*sólido|disco\s*duro|nvme|m\.2)\b/i.test(`${p.name} ${p.odooCategory || ""}`)
    };
  }
  if (/\b(memoria\s*ram|memorias\s*ram|ram|ddr3|ddr4|ddr5)\b/i.test(s) && !/\b(disco|ssd|laptop|laptops|lapto|computadora|computadoras|pc|notebook)\b/i.test(s)) {
    return {
      id: "ram",
      label: "Memorias RAM (Laptop y PC)",
      matcher: (p) => /\b(ram|memoria\s*ram|ddr3|ddr4|ddr5|pc3|pc4)\b/i.test(`${p.name} ${p.odooCategory || ""}`)
    };
  }
  if (/\b(tablet|tablets|ipad|ipads)\b/i.test(s) && !/\b(forro|cover|funda|estuche|soporte|cargador|cable|lapiz|mica|protector)\b/i.test(s)) {
    return {
      id: "tablet",
      label: "Tablets e iPads",
      matcher: (p) => /tablet|ipad|galaxy tab|fire 8|tab 910|alcatel 1t/i.test(`${p.name} ${p.odooCategory || ""}`) && !/\b(forro|cover|funda|estuche|soporte|bracket|stand|lapiz|mica|cristal|protector|cargador|cable|bateria)\b/i.test(p.name)
    };
  }
  if (/\b(iphone|iphones|celular|celulares|smartphone|smartphones|telefono\s*movil|telefonos\s*moviles)\b/i.test(s) && !/\b(forro|cover|funda|estuche|soporte|cargador|cargado|fuente|cable|audifono|audifonos|auricular|adaptador|mica|protector|bateria)\b/i.test(s)) {
    return {
      id: "celular",
      label: "Celulares e iPhones",
      matcher: (p) => p.list_price >= 2500 && /\b(iphone|smartphone|celular|galaxy\s*[sa]\d+|redmi|xiaomi)\b/i.test(p.name) && !/\b(forro|cover|funda|estuche|soporte|bracket|stand|cargador|cargado|charger|fuente|cable|lightning|audifono|audifonos|auricular|adaptador|mica|cristal|protector|bateria|magsafe|power\s*adapter)\b/i.test(
        p.name
      )
    };
  }
  if (/\b(repetidor|repetidores|router|routers|antena\s*wifi|switch\s*de\s*red|access\s*point)\b/i.test(s)) {
    return {
      id: "red",
      label: "Repetidores, Routers y Equipos de Red",
      matcher: (p) => p.category === "red" || /\b(repetidor|repetidores|router|routers|wifi|antena|access\s*point|switch)\b/i.test(
        `${p.name} ${p.odooCategory || ""}`
      )
    };
  }
  if (/\b(cable|cables|cord[oó]n|cordones|patch\s*cord|cable\s*hdmi|cable\s*vga|cable\s*de\s*poder|cable\s*usb|adaptador\s*hdmi)\b/i.test(s)) {
    return {
      id: "cable",
      label: "Cables, Cordones y Adaptadores",
      isCable: true,
      matcher: (p) => isCableOrWiringItem(p.name, p.odooCategory)
    };
  }
  if (/\b(laptop|laptops|lapto|laptos|computadora|computadoras|computador|computadores|pc|pcs|portatil|portatiles|portátil|portátiles|notebook|notebooks|chromebook|chromebooks|maquina|maquinas|máquina|máquinas)\b/i.test(
    s
  ) && !/\b(pad|mouse|alfombrilla|pantalla\s*de\s*pc|pantalla\s*para\s*pc|monitor)\b/i.test(s)) {
    return {
      id: "laptop",
      label: "Laptops y Equipos Port\xE1tiles",
      matcher: (p) => p.category === "laptop"
    };
  }
  if (/\b(desktop|mini\s*pc|thinkcentre|thinkcentro|all\s*in\s*one|computadora\s*de\s*mesa|pc\s*de\s*escritorio)\b/i.test(s)) {
    return {
      id: "desktop",
      label: "Computadoras Desktop / Mini PC",
      matcher: (p) => /\b(desktop|thinkcentre|thinkcentro|all\s*in\s*one|optiplex|prodesk|elitedesk)\b/i.test(`${p.name} ${p.odooCategory || ""}`)
    };
  }
  return null;
}
function normalizePhoneticProductText(raw) {
  if (!raw) return "";
  return raw.replace(/\b(team\s*pack|tin\s*pad|tink\s*pad|thin\s*pad|think\s*pack|tim\s*pad|zin\s*pad)\b/gi, "thinkpad").replace(/\b(lati\s*tud|lati\s*tu)\b/gi, "latitude").replace(/\b(pro\s*buk|pro\s*book)\b/gi, "probook").replace(/\b(eli\s*te\s*book|elite\s*buk|elit\s*book)\b/gi, "elitebook").replace(/\b(idea\s*pad|idea\s*pack)\b/gi, "ideapad").replace(/\b(ins\s*piron)\b/gi, "inspiron").replace(/\b(crome\s*book|crom\s*book|chro\s*book)\b/gi, "chromebook").replace(/\b([exltpgc])\s+(\d{2,4})\b/gi, "$1$2");
}
function isDiscountInquiry(raw) {
  if (!raw) return false;
  return /\b(descuento|descuentos|rebaja|rebajas|rebajar|me\s*la\s*dejas?\s*en|en\s*cu[aá]nto\s*me\s*la\s*deja[sn]?|cu[aá]l\s*es\s*el\s*precio\s*m[ií]nimo|precio\s*m[ií]nimo|lo\s*menos\s*que\s*la\s*deja[sn]?|en\s*cu[aá]nto\s*es\s*lo\s*m[ií]nimo|hacerme\s*un\s*especial|precio\s*especial|me\s*haces?\s*(?:un\s*)?descuento|le\s*haces?\s*(?:un\s*)?descuento|le\s*hacen\s*(?:alg[uú]n\s*)?descuento|tiene\s*descuento|tienen\s*descuento|dejarla\s*en\s*menos|algo\s*menos)\b/i.test(
    raw
  );
}
function hasSpecificModelCodeInText(raw) {
  if (!raw) return false;
  const norm = normalizePhoneticProductText(raw).toLowerCase();
  return /\b(e460|e570|e5570|e5470|e5270|e7270|l490|x131e|x360|c730|c771|p22t|3100|3300|3400|3541|5400|5420|5480|5510|t480|t470|15iil05|ba009dx|850\s*g4|450\s*g3|450\s*g5|430\s*g7|640\s*g2|2874|2875|720|530|617|n23|100e|11e|m4|c203x)\b/i.test(
    norm
  );
}
function isPositionalOrNumberSelection(raw) {
  if (!raw) return false;
  const s = raw.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\b(no\s+veo\s+ningun[oa]|solo\s+(?:quiero|kiero)\s+ver|los\s+modelos\s+que\s+tienes|las\s+opciones\s+que\s+tienes|entre\s+las\s+primeras?|las\s+primeras?\s+opciones|primera\s+vez|primera\s+mano|segunda\s+mano|ultima\s+generacion|primero\s+dime|primero\s+quiero)\b/i.test(
    s
  ) || detectRequestedSpecs(s).length > 0 || Boolean(detectRequestedBrandOrLine(s))) {
    return false;
  }
  if (/\b(la\s*ultima|el\s*ultimo|la\s*penultima|el\s*penultimo|la\s*primera|el\s*primero|la\s*segunda|el\s*segundo|la\s*tercera|el\s*tercero|la\s*cuarta|el\s*cuarto|la\s*quinta|el\s*quinto|la\s*sexta|el\s*sexto|la\s*septima|el\s*septimo|la\s*octava|el\s*octavo|la\s*novena|el\s*noveno|la\s*decima|el\s*decimo|ultima\s*opcion|primera\s*opcion|segunda\s*opcion|tercera\s*opcion)\b/i.test(
    s
  )) {
    return true;
  }
  if (/^\s*(?:la|el|opcion|modelo|numero|item|#)?\s*#?(\d{1,2})\s*[.!?]?\s*$/i.test(s)) {
    return true;
  }
  if (/\b(?:la|el|opcion|modelo|numero|#)\s*#?(\d{1,2})\b(?!\s*(?:gb|tb|ram|ssd|hdd|pulgadas|mil|k|pesos|dop|generacion|gen|nucleos|meses|anos|unidades|horas|am|pm))/i.test(
    s
  )) {
    return true;
  }
  return false;
}
function isBasicOrLowEndLaptop(p) {
  const hay = `${p.name} ${p.description_sale || ""} ${p.specsSummary || ""} ${p.odooCategory || ""}`.toLowerCase();
  if (/\b(chromebook|chrobook|celeron|pentium|armv7|mediatek|mediatk|atom|edu\s*gear|hp\s*stream|c203x|c771|c730|p22t|3100|100e|n23|11e|x131e|a4-\d)\b/i.test(
    hay
  )) {
    return true;
  }
  const hasCoreOrRyzen = /\b(?:core\s*|c)?i[3579]\b|\bi[3579][-\s]?\d|\bryzen\s*[3579]?\b|\bapple\s*m[1234]\b/i.test(hay);
  return !hasCoreOrRyzen && p.list_price < 11e3;
}
function computeLaptopPerformanceScore(p) {
  const hay = `${p.name} ${p.description_sale || ""} ${p.specsSummary || ""}`.toLowerCase();
  let score = 0;
  if (isBasicOrLowEndLaptop(p)) score -= 500;
  if (/\b(?:core\s*|c)?i9\b|\bi9[-\s]?\d|\bryzen\s*9\b/i.test(hay)) score += 900;
  else if (/\b(?:core\s*|c)?i7\b|\bi7[-\s]?\d|\bryzen\s*7\b/i.test(hay)) score += 700;
  else if (/\b(?:core\s*|c)?i5\b|\bi5[-\s]?\d|\bryzen\s*5\b/i.test(hay)) score += 500;
  else if (/\b(?:core\s*|c)?i3\b|\bi3[-\s]?\d|\bryzen\s*3\b/i.test(hay)) score += 300;
  const genModelMatch = hay.match(/\bi[3579][-\s]?(1[0-4]|[4-9])\d{2,3}/i);
  if (genModelMatch) {
    score += parseInt(genModelMatch[1], 10) * 15;
  }
  if (/\b32\s*gb(?:\s*(?:de\s*)?ram)?\b(?!\s*(?:ssd|emmc|hdd))/i.test(hay)) score += 90;
  else if (/\b16\s*gb(?:\s*(?:de\s*)?ram)?\b(?!\s*(?:ssd|emmc|hdd))/i.test(hay)) score += 60;
  else if (/\b8\s*gb(?:\s*(?:de\s*)?ram)?\b(?!\s*(?:ssd|emmc|hdd))/i.test(hay)) score += 25;
  if (/\b(rtx|gtx|nvidia|quadro|radeon)\b/i.test(hay)) score += 120;
  if (/\b(1\s*tb|512\s*gb)\b/i.test(hay)) score += 25;
  else if (/\b256\s*gb\b/i.test(hay)) score += 15;
  score += Math.min(200, Math.floor((p.list_price || 0) / 250));
  return score;
}
function detectRequestedSpecs(text) {
  const norm = (text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const specs = [];
  const haystack = (p) => `${p.name} ${p.description_sale || ""} ${p.specsSummary || ""} ${p.odooCategory || ""}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\b(?:intel\s*)?(?:core\s*)?i9\b|\bci9\b/i.test(norm)) {
    specs.push({
      group: "cpu",
      label: "Intel Core i9",
      matcher: (p) => /\b(?:core\s*|c)?i9\b|\bi9[-\s]?\d/i.test(haystack(p)),
      sortBestFirst: true
    });
  }
  if (/\b(?:intel\s*)?(?:core\s*)?i7\b|\bci7\b/i.test(norm)) {
    specs.push({
      group: "cpu",
      label: "Intel Core i7",
      matcher: (p) => /\b(?:core\s*|c)?i7\b|\bi7[-\s]?\d/i.test(haystack(p)),
      sortBestFirst: true
    });
  }
  if (/\b(?:intel\s*)?(?:core\s*)?i5\b|\bci5\b/i.test(norm)) {
    specs.push({
      group: "cpu",
      label: "Intel Core i5",
      matcher: (p) => /\b(?:core\s*|c)?i5\b|\bi5[-\s]?\d/i.test(haystack(p))
    });
  }
  if (/\b(?:intel\s*)?(?:core\s*)?i3\b|\bci3\b/i.test(norm)) {
    specs.push({
      group: "cpu",
      label: "Intel Core i3",
      matcher: (p) => /\b(?:core\s*|c)?i3\b|\bi3[-\s]?\d/i.test(haystack(p))
    });
  }
  let matchedSpecificRyzen = false;
  for (const rTier of ["9", "7", "5", "3"]) {
    if (new RegExp(`\\bryzen\\s*${rTier}\\b`, "i").test(norm)) {
      matchedSpecificRyzen = true;
      specs.push({
        group: "cpu",
        label: `AMD Ryzen ${rTier}`,
        matcher: (p) => new RegExp(`\\bryzen\\s*${rTier}\\b`, "i").test(haystack(p)),
        sortBestFirst: rTier === "7" || rTier === "9"
      });
    }
  }
  if (!matchedSpecificRyzen && /\bryzen\b/i.test(norm)) {
    specs.push({
      group: "cpu",
      label: "AMD Ryzen",
      matcher: (p) => /\bryzen\b/i.test(haystack(p)),
      sortBestFirst: true
    });
  }
  if (/\bceleron\b/i.test(norm) && !/\b(sin|no|ni|menos)\s+celeron\b/i.test(norm)) {
    specs.push({
      group: "cpu",
      label: "Intel Celeron",
      matcher: (p) => /\bceleron\b/i.test(haystack(p))
    });
  }
  if (/\bpentium\b/i.test(norm) && !/\b(sin|no|ni|menos)\s+pentium\b/i.test(norm)) {
    specs.push({
      group: "cpu",
      label: "Intel Pentium",
      matcher: (p) => /\bpentium|pentioum\b/i.test(haystack(p))
    });
  }
  if (/\b(?:chip\s*|apple\s*)?m[1234]\b/i.test(norm)) {
    const mVer = norm.match(/\b(?:chip\s*|apple\s*)?(m[1234])\b/i)?.[1]?.toUpperCase() || "M1";
    specs.push({
      group: "cpu",
      label: `Apple ${mVer}`,
      matcher: (p) => new RegExp(`\\b${mVer.toLowerCase()}\\b`, "i").test(haystack(p)),
      sortBestFirst: true
    });
  }
  const genPatterns = [
    { gen: 6, regex: /\b(6ta|sexta)\s*(?:gen|generacion)?\b/i, label: "6ta Gen" },
    { gen: 7, regex: /\b(7ma|septima)\s*(?:gen|generacion)?\b/i, label: "7ma Gen" },
    { gen: 8, regex: /\b(8va|octava)\s*(?:gen|generacion)?\b/i, label: "8va Gen" },
    { gen: 9, regex: /\b(9na|novena)\s*(?:gen|generacion)?\b/i, label: "9na Gen" },
    { gen: 10, regex: /\b(10ma|decima)\s*(?:gen|generacion)?\b/i, label: "10ma Gen" },
    { gen: 11, regex: /\b(11va|11ma|onceava|undecima)\s*(?:gen|generacion)?\b/i, label: "11va Gen" },
    { gen: 12, regex: /\b(12va|doceava|duodecima)\s*(?:gen|generacion)?\b/i, label: "12va Gen" },
    { gen: 13, regex: /\b(13va|treceava)\s*(?:gen|generacion)?\b/i, label: "13va Gen" }
  ];
  for (const gp of genPatterns) {
    if (gp.regex.test(norm) && /\b(gen|generacion|i[3579]|core|laptop|lapto|computadora|procesador)\b/i.test(norm)) {
      specs.push({
        group: "cpuGen",
        label: gp.label,
        matcher: (p) => {
          const h = haystack(p);
          return new RegExp(`\\bi[3579][-\\s]?${gp.gen}\\d{2,3}\\b`, "i").test(h) || new RegExp(`\\b${gp.gen}(?:ta|ma|va|na)\\s*\\.?\\s*gen`, "i").test(h);
        },
        sortBestFirst: gp.gen >= 8
      });
    }
  }
  if (/\b16\s*gb\b(?!\s*(?:ssd|emmc|hdd|disco|almacenamiento))/i.test(norm)) {
    specs.push({
      group: "ram",
      label: "16GB RAM",
      matcher: (p) => /\b16\s*gb(?:\s*(?:de\s*)?ram)?\b(?!\s*(?:ssd|emmc|hdd|disco|almacenamiento))/i.test(haystack(p)) && !isBasicOrLowEndLaptop(p),
      sortBestFirst: true
    });
  }
  if (/\b32\s*gb\b(?!\s*(?:ssd|emmc|hdd|disco|almacenamiento))/i.test(norm)) {
    specs.push({
      group: "ram",
      label: "32GB RAM",
      matcher: (p) => /\b32\s*gb(?:\s*(?:de\s*)?ram)?\b(?!\s*(?:ssd|emmc|hdd|disco|almacenamiento))/i.test(haystack(p)) && !isBasicOrLowEndLaptop(p),
      sortBestFirst: true
    });
  }
  if (/\b512\s*gb\b/i.test(norm)) {
    specs.push({
      group: "storage",
      label: "512GB SSD",
      matcher: (p) => /\b512\s*gb\b/i.test(haystack(p))
    });
  }
  if (/\b1\s*tb\b/i.test(norm)) {
    specs.push({
      group: "storage",
      label: "1TB",
      matcher: (p) => /\b1\s*tb\b/i.test(haystack(p))
    });
  }
  if (/\b(?:touch|tactil|2\s*en\s*1|x360|yoga)\b/i.test(norm)) {
    specs.push({
      group: "formFactor",
      label: "Touch / 2 en 1",
      matcher: (p) => /\b(?:touch|tactil|2\s*en\s*1|x360|yoga|convertible)\b/i.test(haystack(p))
    });
  }
  if (/\b(?:nvidia|gtx|rtx|dedicada|tarjeta\s+de\s+video|tarjeta\s+grafica)\b/i.test(norm)) {
    specs.push({
      group: "gpu",
      label: "Gr\xE1ficos NVIDIA / Dedicada",
      matcher: (p) => /\b(?:nvidia|gtx|rtx|quadro|radeon)\b/i.test(haystack(p)),
      sortBestFirst: true
    });
  }
  const asksHighOrGoodTier = /\b(gama\s*alta|alta\s*gama|gama\s*media|media\s*alta|baja\s*gama|laptops?\s+buenas?|laptos?\s+buenas?|computadoras?\s+buenas?|buenas?\s+laptops?|buena\s+laptop|las\s+mejores|mejores\s+laptops?|mas\s+buenas?|mas\s+potentes?|potente|potentes|rapida|rapidas|profesional|profesionales|alto\s+rendimiento|sin\s+chromebooks?|no\s+chromebooks?|que\s+no\s+sean\s+basicas)\b/i.test(
    norm
  );
  const hasExplicitCpuAlready = specs.some((sf) => sf.group === "cpu");
  if (asksHighOrGoodTier && !hasExplicitCpuAlready) {
    const strictlyHighTier = /\b(gama\s*alta|alta\s*gama|muy\s+baja\s+gama|las\s+mejores|mas\s+potentes?|alto\s+rendimiento|profesional|profesionales)\b/i.test(
      norm
    );
    specs.push({
      group: "tier",
      label: strictlyHighTier ? "Gama Media-Alta / Alto Rendimiento (Core i5 / i7)" : "Gama Media y Alta (Core i5 / i7 / Empresariales)",
      matcher: (p) => {
        if (p.category !== "laptop") return false;
        if (isBasicOrLowEndLaptop(p)) return false;
        const h = haystack(p);
        if (strictlyHighTier) {
          return /\b(?:core\s*|c)?i[579]\b|\bi[579][-\s]?\d|\bryzen\s*[579]\b/i.test(h) && p.list_price >= 14500;
        }
        return /\b(?:core\s*|c)?i[3579]\b|\bi[3579][-\s]?\d|\bryzen\s*[3579]\b/i.test(h) && p.list_price >= 12e3;
      },
      sortBestFirst: true
    });
  }
  return specs;
}
function isRecommendationRequest(text) {
  if (!text) return false;
  const norm = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\bpara\s+que\s+sirve/i.test(norm)) return false;
  return (
    // Reasons, doubts and quality: "¿por qué es más cara?", "¿no es muy vieja?", "¿vale la pena?"
    /\b(por\s*que\s+(?:la|el|las|los|es|son|cuesta\w*|vale\w*|tan)|vale\s+la\s+pena|muy\s+viej[oa]s?|me\s+va\s+a\s+(?:durar|servir|aguantar)|(?:es|son|sale|salen)\s+(?:muy\s+)?(?:buen[oa]s?|mal[oa]s?|rapid[oa]s?|lent[oa]s?))\b/i.test(
      norm
    ) || // Facts about an item: upgrades, software, battery
    /\b((?:le|se\s+le)\s+(?:puedo|puede|pueden|podria)\s+(?:poner|agregar|ampliar|subir|cambiar|instalar|aumentar)|(?:trae|traen|tiene|tienen|incluye|viene)\s+(?:con\s+)?(?:windows|office|word|excel|camara|bluetooth|wifi|hdmi|huella|teclado|pantalla|licencia)|cuanto\s+(?:tiempo\s+)?(?:le\s+)?dura)\b/i.test(
      norm
    ) || // Needs described in the customer's words, several units, financing
    /\b(que\s+(?:necesito|me\s+hace\s+falta)|cuanto\s+(?:me\s+)?(?:sale|saldria|seria|costaria)\s+(?:todo|en\s+total|por\s+tod[oa]s)|(?:necesito|quiero|busco)\s+(?:[2-9]|dos|tres|cuatro|cinco|varias)\s+(?:laptops?|computadoras?|equipos?|pcs?)|cuotas|a\s+credito|financ\w*|a\s+plazos)\b/i.test(
      norm
    ) || /\b(recom[ie]+nd\w*|recomendacion\w*|aconsej\w*|sugier\w*|sugerencia\w*|me\s+conviene\w*)\b/i.test(norm) || /\bcual(?:es)?\b[\s\S]{0,40}\b(mejor|sirven?|funcionan?|conviene\w*|compro|elijo|escojo|cojo|llevo|aguantan?|corren?|potentes?|rapidas?|puedo\s+(?:jugar|usar|trabajar))\b/i.test(
      norm
    ) || /\b(sirven?|serviria|funcionan?|funcionaria|da|dan)\s+(?:bien\s+)?para\b/i.test(norm) || /\b(aguantan?|aguantaria|soportan?|corren?|mueven?|puedo\s+(?:jugar|editar|instalar|programar))\b/i.test(norm)
  );
}
function isBatteryLifeQuestion(text) {
  const norm = (text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return /\b(duran?|duracion|horas)\b[\s\S]{0,40}\bbateria|\bbateria\b[\s\S]{0,40}\b(duran?|duracion|horas)\b/i.test(norm);
}
function isAdvisorModeQuery(text) {
  if (isBatteryLifeQuestion(text) && !isRepairOrWorkshopMessage(text)) return true;
  return (isRecommendationRequest(text) || isAdvisoryOrComparisonQuestion(text)) && !isRepairOrWorkshopMessage(text) && !isQuotationOrPurchaseIntent(text) && !isWarrantyOrPolicyOrFeatureQuestion(text) && !detectSalesObjectionType(text);
}
function buildAdvisorDirectives(userText, recentConversationText = "") {
  const { items, isGaming } = getAdvisoryCandidates(userText, recentConversationText);
  const lacksGpu = !items.some((p) => /\b(rtx|gtx|nvidia|quadro|radeon)\b/i.test(`${p.name} ${p.specsSummary || ""}`));
  return `

\u{1F9E0} [MODO ASESOR \u2014 ESTAS REGLAS MANDAN SOBRE CUALQUIER OTRA REGLA DE CAT\xC1LOGOS]
El cliente pide tu criterio, NO un cat\xE1logo. Piensa como un vendedor t\xE9cnico y decide t\xFA con el INVENTARIO REAL del Apartado 3.2.
1. Deduce del historial para qu\xE9 usar\xE1 el equipo y su presupuesto. No preguntes lo que ya dijo.
2. Si pide recomendaci\xF3n: elige de 1 a 3 modelos (NUNCA m\xE1s de 3), di cu\xE1l es tu preferido y por qu\xE9 sus specs sirven para ESE uso. Por cada uno: nombre, precio, specs y enlace copiados tal cual del inventario.
   - Contenido, video, dise\xF1o, ingenier\xEDa, programaci\xF3n o juegos: procesador m\xE1s potente y reciente, idealmente 16GB de RAM. Nunca gama B\xC1SICA (Celeron, Pentium, Chromebook, AMD A4/A6).
   - Tareas escolares, ni\xF1os o navegar: gama B\xC1SICA, es lo correcto y econ\xF3mico.
   - Si dio presupuesto, no lo superes; como mucho una opci\xF3n apenas por encima, avis\xE1ndolo.
3. Si pregunta si un equipo concreto le sirve o aguanta algo: empieza con un s\xED o un no honesto seg\xFAn sus specs. Si no le sirve, dilo claro y ofrece 1 o 2 del inventario que s\xED.
4. Si es una duda general (ej. diferencia entre i5 e i7): expl\xEDcala en 3 a 5 l\xEDneas, sin listar productos, y cierra preguntando para qu\xE9 lo usar\xEDa.
5. Si no se sabe el uso ni el presupuesto, solo pregunta ambas cosas en una frase corta, sin listar equipos.
6. Si compara equipos concretos (ej. "la 1 o la \xFAltima"), decide entre ESOS dos y no agregues otros.
7. Si las specs dicen "de base (ampliable...)", el precio incluye solo la configuraci\xF3n base: di la base y que ampliar tiene costo adicional.
8. Contesta EXACTAMENTE lo que pregunt\xF3. Si no pide un equipo (ej. cuotas, ampliar RAM, por qu\xE9 uno cuesta m\xE1s, si trae Windows, cu\xE1nto dura la bater\xEDa), responde solo eso en 2 a 4 l\xEDneas, sin listar otros equipos.
   - Si el dato no est\xE1 en tus instrucciones ni en el inventario (horas de bater\xEDa, licencias, programas incluidos, financiamiento), NO lo inventes ni des cifras: di que lo confirmas con el t\xE9cnico.
   - Si pide equipos para varias personas, elige uno para cada una seg\xFAn su uso, respeta las unidades en stock y suma el total en RD$.
9. Solo existen los equipos del INVENTARIO REAL. Los modelos nombrados en otras partes de tus instrucciones son ejemplos viejos: no los ofrezcas. No digas que no tenemos equipos si alguno del inventario sirve.${isGaming && lacksGpu ? "\n10. OBLIGATORIO EN ESTA RESPUESTA: avisa con claridad que ninguno trae tarjeta gr\xE1fica dedicada, as\xED que juegos como ese ir\xEDan solo en calidad baja, y los m\xE1s nuevos o pesados no correr\xEDan bien." : ""}${isBatteryLifeQuestion(userText) ? "\n11. OBLIGATORIO EN ESTA RESPUESTA: PROHIBIDO escribir una cantidad de horas de bater\xEDa. Son equipos reacondicionados y no tenemos ese dato medido: di que depende del uso y del estado de la bater\xEDa, que se revisa antes de entregar, y ofrece que el t\xE9cnico le confirme la de ese equipo." : ""}${/\b(cuotas|a\s+cr[eé]dito|financ\w*|a\s+plazos)(?![a-zé])/i.test(userText) ? "\n12. OBLIGATORIO EN ESTA RESPUESTA: salvo que tus instrucciones digan expresamente algo sobre cuotas o financiamiento, no afirmes que s\xED ni que no: menciona los m\xE9todos de pago que s\xED conoces y di que un asesor le confirma si hay opci\xF3n de cuotas." : ""}`;
}
function extractCustomerOwnWords(text) {
  const m = (text || "").match(/Consulta del cliente:\s*"([\s\S]*)"\s*$/);
  return (m ? m[1] : text || "").trim();
}
function getAdvisoryCandidates(latestText, recentConversationText = "") {
  const inStock = products.filter((p) => p.virtual_available > 0 && p.list_price > 1);
  let family = null;
  for (const line of [latestText, ...recentConversationText.split("\n")]) {
    family = detectGenericProductFamily(line, true);
    if (family || detectRequestedUseCase(line)) break;
  }
  if (family && family.id !== "laptop") {
    const items2 = inStock.filter(family.matcher).filter((p) => family.isCable || !isCableOrWiringItem(p.name, p.odooCategory)).sort((a, b) => a.list_price - b.list_price).slice(0, 40);
    if (items2.length > 0) return { label: family.label, items: items2, omittedBasic: [], isGaming: false };
  }
  let useCase = null;
  let budget = null;
  for (const line of [latestText, ...recentConversationText.split("\n")]) {
    useCase = useCase || detectRequestedUseCase(line);
    budget = budget || extractBudgetQuery(line);
  }
  let items = inStock.filter((p) => p.category === "laptop").sort((a, b) => computeLaptopPerformanceScore(b) - computeLaptopPerformanceScore(a));
  if (budget) {
    const affordable = items.filter((p) => p.list_price <= budget.max);
    if (affordable.length > 0) items = affordable;
  }
  let omittedBasic = [];
  if (useCase?.id === "programacion" || useCase?.id === "gaming") {
    const capable = items.filter((p) => !isBasicOrLowEndLaptop(p));
    if (capable.length > 0) {
      omittedBasic = items.filter(isBasicOrLowEndLaptop);
      items = capable;
    }
  }
  return { label: "Laptops", items, omittedBasic, isGaming: useCase?.id === "gaming" };
}
function describeConfigurableSpecs(specs) {
  const toGb = (v) => parseInt(v, 10) * (/tb/i.test(v) ? 1024 : 1);
  return specs.replace(/\b(RAM|Disco):\s*([^|·]*\/[^|·]*)/gi, (full, label, options) => {
    const sizes = Array.from(new Set((options.match(/\d+\s*[GT]B/gi) || []).map((v) => v.replace(/\s+/g, "").toUpperCase())));
    if (sizes.length < 2) return full;
    sizes.sort((a, b) => toGb(a) - toGb(b));
    return `${label === "RAM" ? "RAM" : "SSD"} ${sizes[0]} de base (ampliable a ${sizes.slice(1).join(" o ")} con costo adicional) `;
  });
}
function formatAdvisoryInventory(items) {
  return items.map((p) => {
    const tier = p.category !== "laptop" ? "" : isBasicOrLowEndLaptop(p) ? " | Gama B\xC1SICA" : " | Gama media/alta";
    const specs = describeConfigurableSpecs(p.specsSummary || p.description_sale || "sin especificaciones publicadas").replace(/\s+/g, " ").slice(0, 260);
    const link = p.website_url ? ` | https://todolapto.com.do${p.website_url}` : "";
    return `- ${p.name} | RD$${p.list_price.toLocaleString()} | ${p.virtual_available} en stock | ${p.condition || "Usado / Reacondicionado"}${tier} | ${specs}${link}`;
  }).join("\n");
}
function buildInventoryRecommendation(userText, recentConversationText = "") {
  const { label, items } = getAdvisoryCandidates(userText, recentConversationText);
  const budget = extractBudgetQuery(userText);
  const useCase = detectRequestedUseCase(userText);
  const affordable = budget ? items.filter((p) => p.list_price <= budget.max) : items;
  let pool = affordable.length > 0 ? affordable : items;
  if (useCase) {
    const matching = pool.filter(useCase.matcher);
    if (matching.length > 0) pool = matching;
  }
  const picks = pool.slice(0, 3);
  if (picks.length === 0) {
    return "Cu\xE9ntame un poco m\xE1s para recomendarte bien: \xBFpara qu\xE9 lo vas a usar y qu\xE9 presupuesto aproximado tienes? \u{1F60A}";
  }
  return `De lo que tenemos en stock ahora mismo en ${label}, estas son las que te recomiendo${useCase ? " para ese uso" : ""}:

${picks.map((p, idx) => formatWhatsAppProductBlock(p, idx)).join("\n\n")}

\xBFQu\xE9 presupuesto tienes en mente, para decirte cu\xE1l de estas te conviene m\xE1s? \u{1F60A}`;
}
function isAdvisoryOrComparisonQuestion(text) {
  if (!text) return false;
  const norm = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return /\b(que\s+diferencia|diferencia\s+entre|en\s+que\s+se\s+diferencian|cual\s+es\s+mejor|cual\s+me\s+conviene|que\s+significa|para\s+que\s+sirve|ventajas?\s+de|desventajas?\s+de|comparar|comparacion|versus|\bvs\.?)\b/i.test(
    norm
  );
}
function isWarrantyOrPolicyOrFeatureQuestion(text) {
  if (!text) return false;
  const norm = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\b(garantia|garantias|devolucion|devoluciones|reembolso|reembolsos|cubre\s+la\s+garantia|entra\s+en\s+garantia|cubren)\b/i.test(
    norm
  )) {
    return true;
  }
  if (/\b(lo\s+cambian|la\s+cambian|los\s+cambian|las\s+cambian|me\s+l[oa]s?\s+cambian|hacen\s+cambio|tiene\s+cambio|tienen\s+cambio|hay\s+cambio|reemplazan|me\s+responden)\b/i.test(
    norm
  ) || /\b(?:que\s+pasa\s+si|y\s+si|en\s+caso\s+de\s+que)\b[\s\S]{0,45}\b(se\s+dana|se\s+rompe|se\s+quema|falla|sale\s+mal[oa]|deja\s+de\s+funcionar|no\s+sirve|no\s+carga|no\s+enciende|no\s+prende|defecto|defectuos[oa])\b/i.test(
    norm
  ) || /\bsi\b[\s\S]{0,35}\b(se\s+dana|sale\s+mal[oa]|falla|viene\s+mal[oa]|viene\s+danad[oa]|tiene\s+defecto|deja\s+de\s+funcionar)\b/i.test(
    norm
  )) {
    return true;
  }
  if (/\b(viene[n]?\s+con\s+(?:su\s+)?cargador|trae[n]?\s+(?:su\s+)?cargador|incluye[n]?\s+(?:el\s+|su\s+)?cargador|entregan\s+con\s+cargador)\b/i.test(
    norm
  ) || /\b(cuanto\s+(?:tiempo\s+)?le\s+dura\s+la\s+bateria|cuanto\s+(?:tiempo\s+)?dura\s+la\s+bateria|que\s+tal\s+la\s+bateria|estado\s+de\s+la\s+bateria)\b/i.test(
    norm
  )) {
    return true;
  }
  return false;
}
function detectSalesObjectionType(text) {
  if (!text) return null;
  const norm = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\b(esta\s+(?:muy\s+|un\s+poco\s+)?car[oa]s?|son\s+(?:muy\s+)?car[oa]s?|muy\s+car[oa]s?|demasiado\s+car[oa]s?|se\s+(?:me\s+)?(?:pasa|sale)\s+de(?:l)?\s+presupuesto|no\s+me\s+alcanza|tengo\s+poco\s+presupuesto|algo\s+mas\s+(?:barat[oa]|economic[oa]|accesible)|mas\s+barat[oa]s?\s+que\s+es[oa]s?)\b/i.test(
    norm
  )) {
    return "price";
  }
  if (/\b(son\s+reparad[oa]s?|han\s+sido\s+reparad[oa]s?|salen\s+buen[oa]s?\s*(?:usad[oa]s?|reacondicionad[oa]s?)?|no\s+dan\s+problema[s]?\s*(?:usad[oa]s?|reacondicionad[oa]s?)?|(?:miedo|temor|desconfianza|duda)\s+(?:de\s+|a\s+)?(?:comprar\s+)?(?:usad[oa]|reacondicionad[oa]|segunda\s+mano))\b/i.test(
    norm
  )) {
    return "condition_trust";
  }
  if (/\b((?:miedo|temor|desconfianza|desconfio)\s+(?:de\s+|a\s+)?(?:transferir|depositar|pagar\s+antes|enviar\s+dinero)|como\s+se\s+que\s+(?:es\s+seguro|no\s+es\s+enga[nñ]o|no\s+es\s+estafa|llega)|es\s+seguro\s+(?:transferir|comprarles|el\s+envio))\b/i.test(
    norm
  )) {
    return "shipping_trust";
  }
  if (/\b(lo\s+voy\s+a\s+pensar|voy\s+a\s+pensarlo|dejame\s+(?:pensarlo|pensar|ver|consultar\w*|chequear)|despues\s+te\s+(?:aviso|escribo|hablo)|luego\s+te\s+(?:aviso|escribo)|cualquier\s+cosa\s+te\s+(?:aviso|escribo)|mas\s+adelante\s+te\s+escribo)\b/i.test(
    norm
  )) {
    return "hesitation";
  }
  return null;
}
function isTruncatedCatalogIntro(reply) {
  const t = (reply || "").trim();
  if (!t) return true;
  if (t.length >= 240) return false;
  return /[:\-]\s*[*_]*$/.test(t);
}
function getRelevantProductsHighlight(latestQueryText, fullContextText = "", recentConversationText = "") {
  if (!latestQueryText && !fullContextText && !recentConversationText || products.length === 0) return "";
  const userOnlyLatest = normalizePhoneticProductText(
    latestQueryText.replace(/📌 \[ATENCIÓN MÁXIMA[\s\S]*?Mensaje actual del cliente sobre esta cita anterior:\s*"?/gi, "").replace(/📌 \[ATENCIÓN MÁXIMA[\s\S]*?Consulta del cliente:\s*"?/gi, "").replace(/\[nota de voz[^\]]*\]/gi, " ").replace(/\[audio[^\]]*\]/gi, " ").replace(/\[foto[^\]]*\]/gi, " ").replace(/\[detalles[^\]]*\]/gi, " ").replace(/\[contenido visual[^\]]*\]/gi, " ").replace(/[🎤📷🔍]/g, " ").trim()
  );
  const cleanLatest = userOnlyLatest.toLowerCase();
  if (isSimpleConversationalMessage(cleanLatest)) {
    return "";
  }
  const salesObj = detectSalesObjectionType(cleanLatest);
  if (isAdvisoryOrComparisonQuestion(cleanLatest) || isWarrantyOrPolicyOrFeatureQuestion(cleanLatest) || salesObj && salesObj !== "price") {
    return "";
  }
  if (isRepairOrWorkshopMessage(cleanLatest)) {
    return "";
  }
  const isSingleModelOrSelection = isDiscountInquiry(cleanLatest) || isQuotationOrPurchaseIntent(cleanLatest) || isPositionalOrNumberSelection(cleanLatest) || hasSpecificModelCodeInText(cleanLatest);
  const isOperationalQuestion = /\b(laborando|laboran|laborar|trabajando|trabajan|abierto|abiertos|abierta|abiertas|cerrado|cerrados|abren|cierran|horario|horarios|ubicacion|ubicación|ubicados|donde estan|direccion|dirección|hacen envios|delivery|garantia|garantía)\b/i.test(`${cleanLatest} ${fullContextText}`);
  const hasExplicitProductWord = /\b(laptop|laptops|lapto|laptos|computadora|computadoras|impresora|impresoras|monitor|monitores|disco|ssd|ram|cargador|bateria|pantalla|teclado|mouse|probook|thinkpad|latitude|elitebook|ideapad|optiplex|(?:core\s*)?i[3579]|celeron|ryzen|dell|hp|lenovo|asus|acer|macbook)\b/i.test(`${cleanLatest} ${fullContextText}`);
  if (isOperationalQuestion && !hasExplicitProductWord) {
    return "";
  }
  const inStock = products.filter((p) => p.virtual_available > 0 && p.list_price > 1);
  const laptopsInStock = [...inStock.filter((p) => p.category === "laptop")].sort(
    (a, b) => a.list_price - b.list_price
  );
  const sections = [];
  let brandFilter = detectRequestedBrandOrLine(userOnlyLatest);
  let budgetFilter = extractBudgetQuery(userOnlyLatest);
  let useCaseFilter = detectRequestedUseCase(userOnlyLatest);
  let specFilters = detectRequestedSpecs(userOnlyLatest);
  let genericFamily = detectGenericProductFamily(cleanLatest);
  const isCatalogFollowUpRequest = /\b(cu[aá]les|cuales|qu[eé]\s+tienes|que\s+tienes|qu[eé]\s+tienen|que\s+tienen|tienes|tienen|hay|cu[aá]les\s+tienes|cu[aá]les\s+tienen|no\s+tengo\s+algo\s+en\s+mente|mu[eé]strame|mu[eé]stramel[oa]s|muestras|no\s+me\s+l[oa]s\s+muestras|mostrar|m[aá]ndame|m[aá]ndamel[oa]s|env[ií]ame|env[ií]amel[oa]s|cat[aá]logo|catalogo|lista|todas|todos|opciones|modelos|disponibles|verlas|verlos|dime\s+cu[aá]les|ense[ñn]ame|ense[ñn]amel[oa]s)\b/i.test(
    cleanLatest
  );
  const isBareFollowUp = isCatalogFollowUpRequest && !genericFamily && !brandFilter && !budgetFilter && !useCaseFilter && specFilters.length === 0;
  if (recentConversationText) {
    const recentLines = recentConversationText.split("\n");
    for (const line of recentLines) {
      if (!genericFamily && !brandFilter && specFilters.length === 0) {
        const inheritedFamily = detectGenericProductFamily(line);
        if (inheritedFamily && (isBareFollowUp || budgetFilter || useCaseFilter)) {
          genericFamily = inheritedFamily;
        }
      }
      if (isBareFollowUp) {
        let matchedAnyInLine = false;
        if (specFilters.length === 0) {
          const inheritedSpecs = detectRequestedSpecs(line);
          if (inheritedSpecs.length > 0) {
            specFilters = inheritedSpecs;
            matchedAnyInLine = true;
          }
        }
        if (!brandFilter) {
          const inheritedBrand = detectRequestedBrandOrLine(line);
          if (inheritedBrand) {
            brandFilter = inheritedBrand;
            matchedAnyInLine = true;
          }
        }
        if (!budgetFilter) {
          const inheritedBudget = extractBudgetQuery(line);
          if (inheritedBudget) {
            budgetFilter = inheritedBudget;
            matchedAnyInLine = true;
          }
        }
        if (!useCaseFilter) {
          const inheritedUse = detectRequestedUseCase(line);
          if (inheritedUse) {
            useCaseFilter = inheritedUse;
            matchedAnyInLine = true;
          }
        }
        if (matchedAnyInLine || genericFamily) break;
      }
    }
  }
  if (isBareFollowUp && !genericFamily && !brandFilter && !budgetFilter && !useCaseFilter && specFilters.length === 0 && /\b(modelos|muestras|no\s+me\s+l[oa]s\s+muestras|mu[eé]strame|mu[eé]stramel[oa]s|cat[aá]logo|catalogo|todas|todos|opciones)\b/i.test(
    cleanLatest
  ) && !/\b(gracias|est[aá]\s*bien|ok|okay|pens[eé]|pence|si\s+no\s+tienes)\b/i.test(cleanLatest)) {
    genericFamily = {
      id: "laptop",
      label: "Laptops y Equipos Port\xE1tiles",
      matcher: (p) => p.category === "laptop"
    };
  }
  const asksCondition = /\b(nuevo|nueva|nuevos|nuevas|usado|usada|usados|usadas|reacondicionado|reacondicionada|refurbished|de\s*caja|segunda\s*mano|condici[oó]n|estado\s*del\s*equipo)\b/i.test(
    cleanLatest
  );
  const wantsOnlyNew = /\b(solo\s*nuev[oa]s?|tienen\s*nuev[oa]s?|quiero\s*una?\s*nuev[oa]|busco\s*nuev[oa]|nuev[oa]\s*de\s*caja)\b/i.test(
    cleanLatest
  ) && !/\b(o\s*usad[oa]|usad[oa]\s*o\s*nuev[oa])\b/i.test(cleanLatest);
  if (asksCondition) {
    const newProducts = inStock.filter((p) => p.condition === "Nuevo");
    const usedLaptops = laptopsInStock.filter((p) => p.condition === "Usado / Reacondicionado");
    const newLaptops = laptopsInStock.filter((p) => p.condition === "Nuevo");
    sections.push(
      `=== \u{1F3AF} CONTEXTO OFICIAL DE CONDICI\xD3N DE PRODUCTOS EN ODOO (NUEVO VS USADO / REACONDICIONADO) ===
- En Todo Lapto manejamos la condici\xF3n real marcada en Odoo para cada producto:
  1. **Laptops Corporativas Importadas (Usadas / Reacondicionadas Clase A \u2014 ${usedLaptops.length} modelos en stock):** Todas pasan por una prueba t\xE9cnica rigurosa de 25 puntos (bater\xEDa, pantalla, teclado, disco SSD, memoria RAM), est\xE1n en excelente estado f\xEDsico y funcional, e incluyen **6 meses de garant\xEDa directa** en nuestra tienda f\xEDsica de la Av. Charles de Gaulle No. 133.
  2. **Equipos Nuevos de Caja (${newLaptops.length} laptops nuevas y ${newProducts.length} accesorios nuevos en stock):** Incluyen **1 a\xF1o de garant\xEDa**.
- Si el cliente pregunta si un modelo espec\xEDfico o nuestro cat\xE1logo es nuevo o usado, resp\xF3ndele con total honestidad y claridad indicando su condici\xF3n exacta en Odoo (${newLaptops.length > 0 ? `Laptops marcadas como Nuevas: ${newLaptops.map((p) => `${p.name} (RD$${p.list_price.toLocaleString()})`).join(", ")}` : "Todas las laptops actuales en cat\xE1logo son Importadas Reacondicionadas Clase A con 6 meses de garant\xEDa"}).`
    );
  }
  let hasPrimaryFilterSection = false;
  if (!isSingleModelOrSelection && genericFamily && (genericFamily.id !== "laptop" || !brandFilter && !budgetFilter && !useCaseFilter && !wantsOnlyNew && specFilters.length === 0)) {
    let familyProducts = inStock.filter(genericFamily.matcher);
    if (!genericFamily.isCable) {
      familyProducts = familyProducts.filter((p) => !isCableOrWiringItem(p.name, p.odooCategory));
    }
    let brandMissingInFamily = false;
    if (brandFilter) {
      const brandMatches = familyProducts.filter(brandFilter.matcher);
      if (brandMatches.length > 0) {
        familyProducts = brandMatches;
      } else {
        brandMissingInFamily = true;
      }
    }
    if (budgetFilter) {
      const budgetMatches = familyProducts.filter(
        (p) => p.list_price >= budgetFilter.min && p.list_price <= budgetFilter.max
      );
      if (budgetMatches.length > 0) {
        familyProducts = budgetMatches;
      }
    }
    if (wantsOnlyNew) {
      const newMatches = familyProducts.filter((p) => p.condition === "Nuevo");
      if (newMatches.length > 0) {
        familyProducts = newMatches;
      }
    }
    familyProducts.sort((a, b) => a.list_price - b.list_price);
    hasPrimaryFilterSection = true;
    const explicitlyAsksAlternatives = /\b(alternativa|alternativas|otra|otras|otro|otros|que\s+mas\s+tienes|cuales\s+si\s+tienes|muestrame\s+las\s+otras)\b/i.test(
      cleanLatest
    );
    if (familyProducts.length > 0 && brandMissingInFamily && brandFilter) {
      if (explicitlyAsksAlternatives) {
        const altListFormatted = familyProducts.slice(0, 10).map((p, idx) => formatWhatsAppProductBlock(p, idx)).join("\n\n");
        sections.push(
          `=== \u{1F3AF} ALTERNATIVAS REALES EN STOCK DE ${genericFamily.label.toUpperCase()} ===
Aqu\xED tienes las opciones reales de ${genericFamily.label} disponibles en stock hoy:

${altListFormatted}`
        );
      } else {
        sections.push(
          `=== \u26A0\uFE0F PRODUCTO / MARCA NO DISPONIBLE (${genericFamily.label.toUpperCase()} \u2014 ${brandFilter.label.toUpperCase()}) \u2014 PASO 1 OBLIGATORIO ===
\u{1F6A8} INSTRUCCI\xD3N ESTRICTA PARA ESTE PRIMER MENSAJE (NO ENV\xCDES CAT\xC1LOGO DE OTROS PRODUCTOS A\xDAN):
1. Expl\xEDcale amablemente que en este momento **no tenemos ${genericFamily.label} de ${brandFilter.label}** disponibles en nuestro inventario actual.
2. Dile que **si gusta nos indique el modelo o las especificaciones exactas** que busca y preg\xFAntale **si quiere que le contacte con un t\xE9cnico para que verifique si se lo consigue**.
3. En una sola frase corta al final puedes mencionar que, si prefiere, tambi\xE9n podemos mostrarle otras marcas de ${genericFamily.label} que s\xED tenemos en tienda, pero **PROHIBIDO enviar la lista de otros productos en este primer mensaje**.`
        );
      }
    } else if (familyProducts.length > 0) {
      const useConsultativeTop5 = false;
      let displayProducts = familyProducts;
      if (useConsultativeTop5) {
        const n = familyProducts.length;
        const pickedIndices = Array.from(
          /* @__PURE__ */ new Set([
            0,
            Math.floor((n - 1) * 0.25),
            Math.floor((n - 1) * 0.5),
            Math.floor((n - 1) * 0.75),
            n - 1
          ])
        );
        displayProducts = pickedIndices.map((i) => familyProducts[i]).filter(Boolean);
      }
      const minPrice = familyProducts[0].list_price.toLocaleString();
      const maxPrice = familyProducts[familyProducts.length - 1].list_price.toLocaleString();
      const brandNote = brandFilter ? ` DE MARCA ${brandFilter.label.toUpperCase()}` : "";
      let itemsListFormatted = "";
      let laptopTierSummary = "";
      if (genericFamily.id === "laptop" && displayProducts.length >= 6) {
        const basicTier = [];
        const midTier = [];
        const highTier = [];
        for (const p of displayProducts) {
          const hay = `${p.name} ${p.specsSummary || ""} ${p.description_sale || ""}`.toLowerCase();
          const isHigh = !isBasicOrLowEndLaptop(p) && (/\b(?:core\s*|c)?i[79]\b|\bi[79][-\s]?\d|\bryzen\s*[79]\b|\bi5[-\s]?(?:8|9|10|11|12|13)\d{2}/i.test(hay) || p.list_price >= 17e3);
          if (isBasicOrLowEndLaptop(p)) {
            basicTier.push(p);
          } else if (isHigh) {
            highTier.push(p);
          } else {
            midTier.push(p);
          }
        }
        const ordered = [...basicTier, ...midTier, ...highTier];
        let runningIdx = 0;
        const formattedGroups = [];
        if (basicTier.length > 0) {
          formattedGroups.push(
            `\u{1F4DA} *GAMA ESTUDIOS / USO B\xC1SICO (${basicTier.length} modelos desde RD$${basicTier[0].list_price.toLocaleString()})*

` + basicTier.map((p) => formatWhatsAppProductBlock(p, runningIdx++)).join("\n\n")
          );
        }
        if (midTier.length > 0) {
          formattedGroups.push(
            `\u{1F4BC} *GAMA OFICINA / UNIVERSIDAD \u2014 Core i3 / i5 (${midTier.length} modelos desde RD$${midTier[0].list_price.toLocaleString()})*

` + midTier.map((p) => formatWhatsAppProductBlock(p, runningIdx++)).join("\n\n")
          );
        }
        if (highTier.length > 0) {
          formattedGroups.push(
            `\u{1F680} *GAMA ALTA / ALTO RENDIMIENTO \u2014 Core i5 8va\u201311va / Core i7 (${highTier.length} modelos hasta RD$${highTier[highTier.length - 1].list_price.toLocaleString()})*

` + highTier.map((p) => formatWhatsAppProductBlock(p, runningIdx++)).join("\n\n")
          );
        }
        itemsListFormatted = formattedGroups.join("\n\n\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\n\n");
        const summaryParts = [];
        if (basicTier.length > 0) summaryParts.push(`\u{1F4DA} ${basicTier.length} Estudios (desde RD$${basicTier[0].list_price.toLocaleString()})`);
        if (midTier.length > 0) summaryParts.push(`\u{1F4BC} ${midTier.length} Oficina/i3-i5 (desde RD$${midTier[0].list_price.toLocaleString()})`);
        if (highTier.length > 0) summaryParts.push(`\u{1F680} ${highTier.length} Alto Rendimiento i5/i7 (hasta RD$${highTier[highTier.length - 1].list_price.toLocaleString()})`);
        laptopTierSummary = `
\u{1F4CC} *Resumen r\xE1pido:* ${summaryParts.join(" \xB7 ")}
\u{1F4A1} _Tip: si buscas algo puntual (ej. \xABsolo i5 o i7\xBB, \xABDell o HP\xBB o \xABmenos de 15 mil\xBB), d\xEDmelo y te lo filtro al instante._`;
        displayProducts = ordered;
      } else {
        itemsListFormatted = displayProducts.map((p, idx) => formatWhatsAppProductBlock(p, idx)).join("\n\n");
      }
      const catalogHeader = genericFamily.id === "laptop" ? `\u{1F5A5}\uFE0F *Cat\xE1logo completo de laptops \u2014 Todo Lapto*

*(${familyProducts.length} modelos disponibles en stock real desde RD$${minPrice} hasta RD$${maxPrice})*${laptopTierSummary}` : `\u{1F4E6} *Cat\xE1logo completo de ${genericFamily.label} \u2014 Todo Lapto*

*(${familyProducts.length} opciones disponibles en stock real desde RD$${minPrice} hasta RD$${maxPrice})*`;
      const rdNowForFooter = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
      const valuePropsLine = genericFamily.id === "laptop" ? `

\u2705 *Incluye:* 6 meses de garant\xEDa por escrito (1 a\xF1o en equipos nuevos) \xB7 \u{1F527} RAM y SSD ampliables en tienda (16GB/32GB/512GB) \xB7 \u{1F4B3} Efectivo, transferencia o tarjeta.` : `

\u2705 *Respaldo Todo Lapto:* Garant\xEDa por escrito \xB7 \u{1F4B3} Efectivo, transferencia o tarjeta.`;
      const scheduleNoticeInFooter = rdNowForFooter.isOpen ? `
\u{1F3EA} *Abiertos ahora mismo en la Av. Charles de Gaulle No. 133 hasta las 6:00 PM* \u2014 retiro en tienda o *env\xEDo el mismo d\xEDa con pago contra entrega en Santo Domingo* \u{1F69A}.` : `
\u{1F552} *Horario Todo Lapto:* Fuera de jornada (${rdNowForFooter.statusDetail}). Puedes apartar tu equipo ahora mismo y se despacha a primera hora ${rdNowForFooter.nextOpeningStr} con pago contra entrega \u{1F69A}.`;
      const catalogFooter = genericFamily.id === "laptop" ? `${valuePropsLine}${scheduleNoticeInFooter}

*\xBFCu\xE1l n\xFAmero te llam\xF3 m\xE1s la atenci\xF3n, o prefieres que te recomiende el ideal seg\xFAn tu uso y presupuesto?* \u{1F6D2}` : `${valuePropsLine}${scheduleNoticeInFooter}

*\xBFCu\xE1l de estas opciones te aparto ahora mismo para retiro en tienda o env\xEDo a domicilio?* \u{1F6D2}`;
      sections.push(
        `=== \u{1F3AF} ${useConsultativeTop5 ? `SELECCI\xD3N CONSULTIVA TOP ${displayProducts.length}` : "CAT\xC1LOGO COMPLETO OBLIGATORIO"} DE ${genericFamily.label.toUpperCase()}${brandNote} (${displayProducts.length} DE ${familyProducts.length} EN STOCK) ===
\u{1F6A8} INSTRUCCI\xD3N DE VENTA CONSULTIVA PARA OPENAI:
1. Muestra las ${displayProducts.length} opciones reales listadas abajo con sus precios, beneficios y enlaces exactos (sin inventar modelos ni omitir ninguna de estas ${displayProducts.length}).
2. PUREZA CATEG\xD3RICA ESTRICTA: ${genericFamily.id === "laptop" ? "Son 100% LAPTOPS REALES. JAM\xC1S mezcles accesorios." : "Env\xEDa exclusivamente los productos de esta categor\xEDa listados a continuaci\xF3n."}
3. Cierra como un vendedor consultivo preguntando por su presupuesto/uso para afinar la recomendaci\xF3n (o invit\xE1ndolo a pedir la lista completa de ${familyProducts.length} opciones si desea verlas todas).

<!-- [CATALOG_BLOCK_START] -->
${catalogHeader}

${itemsListFormatted}${catalogFooter}
<!-- [CATALOG_BLOCK_END] -->`
      );
    } else {
      sections.push(
        `=== \u26A0\uFE0F SIN STOCK ACTUAL PARA ${genericFamily.label.toUpperCase()}${brandFilter ? ` (${brandFilter.label})` : ""} \u2014 PASO 1 OBLIGATORIO ===
\u{1F6A8} INSTRUCCI\xD3N ESTRICTA (NO ENV\xCDES LISTAS DE OTROS PRODUCTOS A\xDAN):
1. Expl\xEDcale cordialmente al cliente que en este momento **no tenemos ${genericFamily.label}${brandFilter ? ` de ${brandFilter.label}` : ""}** disponibles en stock f\xEDsico.
2. Dile que **si gusta nos indique el modelo o las especificaciones exactas** que busca y preg\xFAntale **si quiere que le contacte con un t\xE9cnico para que verifique si se lo consigue**.`
      );
    }
  } else if (!isSingleModelOrSelection && (brandFilter || budgetFilter || useCaseFilter || wantsOnlyNew || specFilters.length > 0)) {
    hasPrimaryFilterSection = true;
    let filtered = [...laptopsInStock];
    const activeFilterLabels = [];
    const specGroups = /* @__PURE__ */ new Map();
    for (const sf of specFilters) {
      const arr = specGroups.get(sf.group) || [];
      arr.push(sf);
      specGroups.set(sf.group, arr);
    }
    const hasCpuFilter = specGroups.has("cpu");
    const shouldSortBestFirst = specFilters.some((sf) => sf.sortBestFirst) || useCaseFilter?.id === "gaming" || useCaseFilter?.id === "programacion";
    for (const [, groupItems] of specGroups.entries()) {
      filtered = filtered.filter((p) => groupItems.some((sf) => sf.matcher(p)));
      activeFilterLabels.push(groupItems.map((sf) => sf.label).join(" / "));
    }
    if (brandFilter) {
      filtered = filtered.filter(brandFilter.matcher);
      activeFilterLabels.push(`Marca/L\xEDnea: ${brandFilter.label}`);
    }
    if (budgetFilter) {
      filtered = filtered.filter((p) => p.list_price >= budgetFilter.min && p.list_price <= budgetFilter.max);
      activeFilterLabels.push(budgetFilter.label);
    }
    if (useCaseFilter) {
      filtered = filtered.filter(useCaseFilter.matcher);
      activeFilterLabels.push(`Uso: ${useCaseFilter.label}`);
    }
    if (wantsOnlyNew) {
      const onlyNewMatches = filtered.filter((p) => p.condition === "Nuevo");
      if (onlyNewMatches.length > 0) {
        filtered = onlyNewMatches;
        activeFilterLabels.push("Condici\xF3n: Nuevo");
      }
    }
    const asksUpgradeableRamOrSsd = specFilters.some((sf) => sf.group === "ram" || sf.group === "storage");
    let partialAlternativeNote = "";
    if (filtered.length === 0 && asksUpgradeableRamOrSsd) {
      let baseUpgradable = laptopsInStock.filter((p) => !isBasicOrLowEndLaptop(p) && p.list_price >= 11e3);
      if (specGroups.has("cpu")) {
        const cpuItems = specGroups.get("cpu");
        const cpuMatch = baseUpgradable.filter((p) => cpuItems.some((sf) => sf.matcher(p)));
        if (cpuMatch.length > 0) baseUpgradable = cpuMatch;
      }
      if (brandFilter) {
        const bMatch = baseUpgradable.filter(brandFilter.matcher);
        if (bMatch.length > 0) baseUpgradable = bMatch;
      }
      filtered = baseUpgradable.slice(0, 8);
      if (filtered.length > 0) {
        activeFilterLabels.push("Ampliables en tienda/taller a 16GB/32GB RAM y SSD");
      }
    } else if (filtered.length === 0 && hasCpuFilter && brandFilter) {
      const cpuItems = specGroups.get("cpu");
      const otherBrandSameCpu = laptopsInStock.filter((p) => cpuItems.some((sf) => sf.matcher(p)));
      if (otherBrandSameCpu.length > 0) {
        otherBrandSameCpu.sort((a, b) => computeLaptopPerformanceScore(b) - computeLaptopPerformanceScore(a));
        partialAlternativeNote = `
\u{1F4A1} ALTERNATIVA REAL EN OTRA MARCA CON ESE PROCESADOR (${cpuItems.map((c) => c.label).join(" / ")}):
${otherBrandSameCpu.slice(0, 4).map((p, idx) => formatWhatsAppProductBlock(p, idx)).join("\n\n")}`;
      }
    } else if (filtered.length === 0 && !hasCpuFilter) {
      if (brandFilter) {
        filtered = laptopsInStock.filter(brandFilter.matcher);
        if (filtered.length === 0 && !/macbook/i.test(brandFilter.label) && genericFamily?.id !== "laptop" && !useCaseFilter) {
          filtered = inStock.filter(brandFilter.matcher);
        }
      } else if (budgetFilter) {
        filtered = laptopsInStock.filter(
          (p) => p.list_price >= Math.max(2e3, budgetFilter.min - 2e3) && p.list_price <= budgetFilter.max + 3e3
        );
      } else if (useCaseFilter) {
        filtered = laptopsInStock.filter(useCaseFilter.matcher);
      }
    }
    if (shouldSortBestFirst) {
      filtered.sort((a, b) => computeLaptopPerformanceScore(b) - computeLaptopPerformanceScore(a) || b.list_price - a.list_price);
    } else {
      filtered.sort((a, b) => a.list_price - b.list_price);
    }
    if (filtered.length > 0) {
      const filterTitle = activeFilterLabels.join(" + ");
      const readyFilteredList = filtered.map((p, idx) => formatWhatsAppProductBlock(p, idx)).join("\n\n") + `

*\xBFCu\xE1l de estas ${filtered.length} opciones va mejor con lo que buscas, o prefieres pasar por nuestra tienda en la Av. Charles de Gaulle #133 para probarlas en persona?* \u{1F6D2}`;
      sections.push(
        `=== \u{1F3AF} FILTRO ESTRICTO ACTIVO (${filterTitle}) \u2014 MOSTRAR TODOS ESTOS ${filtered.length} MODELOS ===
\u{1F6A8} INSTRUCCI\xD3N OBLIGATORIA PARA OPENAI:
El cliente solicit\xF3 un filtro espec\xEDfico (${filterTitle}).
${useCaseFilter ? `\u{1F4A1} Argumento de venta para este uso: ${useCaseFilter.pitch}
` : ""}1. Debes enviar TODOS estos ${filtered.length} productos filtrados completos (del *1.* al *${filtered.length}.* sin omitir ninguno).
2. Incluye en cada opci\xF3n su precio en RD$, stock, condici\xF3n, especificaciones clave y su link directo sin corchetes Markdown.
3. PROHIBIDO agregar Chromebooks o equipos de gama baja que NO est\xE9n en esta lista filtrada.

LISTA FILTRADA COMPLETA PARA ENVIAR AL CLIENTE (${filtered.length} opciones):

<!-- [CATALOG_BLOCK_START] -->
\xA1Claro! Aqu\xED tienes las opciones disponibles en stock para *${filterTitle}* (${filtered.length} ${filtered.length === 1 ? "modelo" : "modelos"}):

${readyFilteredList}
<!-- [CATALOG_BLOCK_END] -->`
      );
    } else {
      sections.push(
        `=== \u26A0\uFE0F SIN COINCIDENCIAS EXACTAS PARA EL FILTRO (${activeFilterLabels.join(" + ")}) \u2014 PASO 1 OBLIGATORIO ===
\u{1F6A8} INSTRUCCI\xD3N ESTRICTA (PROHIBIDO ENVIAR EL CAT\xC1LOGO COMPLETO DE 30 LAPTOPS O CHROMEBOOKS):
1. Expl\xEDcale cordialmente al cliente que en este momento **no tenemos disponible un equipo con esa combinaci\xF3n exacta (${activeFilterLabels.join(" + ")})** en nuestro inventario actual.
2. ${partialAlternativeNote ? "Si abajo aparece una alternativa real con el procesador que pidi\xF3 en otra marca, puedes mencion\xE1rsela brevemente con su precio y enlace." : "Dile que **si gusta nos indique el modelo o las especificaciones exactas** que busca y preg\xFAntale **si quiere que le contacte con un t\xE9cnico para que verifique si se lo consigue** (o si prefiere ver otras alternativas que s\xED tenemos en stock)."}${partialAlternativeNote}`
      );
    }
  }
  if (!hasPrimaryFilterSection) {
    const stopWords = /* @__PURE__ */ new Set([
      "hola",
      "buenos",
      "dias",
      "tardes",
      "noches",
      "quiero",
      "tienen",
      "tiene",
      "tienes",
      "busco",
      "buscando",
      "para",
      "como",
      "cual",
      "cuales",
      "precio",
      "precios",
      "cuanto",
      "cuesta",
      "vale",
      "disponible",
      "disponibles",
      "todo",
      "todos",
      "todas",
      "una",
      "uno",
      "unos",
      "unas",
      "por",
      "favor",
      "gracias",
      "saludos",
      "saludo",
      "buenas",
      "info",
      "informacion",
      "pesos",
      "mil",
      "tengo",
      "presupuesto",
      "esta",
      "este",
      "esto",
      "bien",
      "listo",
      "dale",
      "claro",
      "bueno",
      "saber",
      "hacer",
      "donde",
      "cuando",
      "quien",
      "porque",
      "pero",
      "solo",
      "aqui",
      "alla",
      "algo",
      "alguna",
      "alguno",
      "algunos",
      "algunas",
      "nada",
      "mucho",
      "poco",
      "otro",
      "otra",
      "esos",
      "esas",
      "mente",
      "opciones",
      "opcion",
      "modelo",
      "modelos",
      "especifico",
      "especifica",
      "catalogo",
      "lista",
      "mostrar",
      "muestrame",
      "muestras",
      "muestramelos",
      "muestramelas",
      "mandame",
      "enviame",
      "dime",
      "dices",
      "ense\xF1ame",
      "pence",
      "pense",
      "pens\xE9",
      "tenian",
      "ten\xEDan",
      "crei",
      "cre\xED",
      "entiendo",
      "entendido",
      "disculpa",
      "disculpe",
      "tarde",
      "noche",
      "complemento",
      "general",
      "unidad",
      "unidades",
      "condicion",
      "nuevo",
      "usado",
      // Media, audio and voice terms (never match sound products like S8 Stereo on voice notes)
      "audio",
      "audios",
      "nota",
      "notas",
      "voz",
      "voces",
      "microfono",
      "micr\xF3fono",
      "grabacion",
      "grabaci\xF3n",
      "transcribir",
      "transcripcion",
      "transcripci\xF3n",
      "claridad",
      "escuchar",
      "mensaje",
      "mensajes",
      "texto",
      // Image terms
      "foto",
      "fotos",
      "fotografia",
      "imagen",
      "imagenes",
      "im\xE1genes",
      "captura",
      "capturas",
      "pantalla",
      "pantallas",
      "adjunto",
      "adjuntos",
      "archivo",
      "archivos",
      "documento",
      "sticker",
      // Operational store terms
      "laborando",
      "laboran",
      "laborar",
      "trabajando",
      "trabajan",
      "abierto",
      "abiertos",
      "abierta",
      "abiertas",
      "cerrado",
      "cerrados",
      "cerrada",
      "cerradas",
      "abren",
      "cierran",
      "horario",
      "horarios",
      "hora",
      "horas",
      "dia",
      "dias",
      "d\xEDas",
      "hoy",
      "manana",
      "ma\xF1ana",
      "feriado",
      "feriados",
      "domingo",
      "domingos",
      "sabado",
      "sabados",
      "s\xE1bados",
      "lunes",
      "direccion",
      "direcci\xF3n",
      "ubicacion",
      "ubicaci\xF3n",
      "ubicados",
      "quedan",
      "tienda",
      "local",
      "sucursal",
      "envio",
      "env\xEDos",
      "envios",
      "delivery",
      "despacho",
      "domicilio",
      "garantia",
      "garant\xEDa",
      "garantias",
      "garant\xEDas",
      // Conversational metadata & generic offer words (never match random watch batteries on "Cuales productos tienes?")
      "enviada",
      "enviado",
      "cliente",
      "pudo",
      "anterior",
      "anteriormente",
      "citado",
      "citada",
      "pregunta",
      "preguntando",
      "respuesta",
      "duda",
      "consulta",
      "producto",
      "productos",
      "servicio",
      "servicios",
      "articulo",
      "articulos",
      "art\xEDculo",
      "art\xEDculos",
      "equipo",
      "equipos",
      "ofrece",
      "ofrecen",
      "ofreceme",
      "ofr\xE9ceme",
      "vende",
      "venden",
      "muestra"
    ]);
    const validShortTechTokens = /* @__PURE__ */ new Set([
      "hp",
      "pc",
      "i3",
      "i5",
      "i7",
      "i9",
      "m1",
      "m2",
      "m3",
      "g3",
      "g4",
      "g5",
      "g6",
      "g7",
      "g8",
      "ram",
      "ssd",
      "hdd",
      "usb",
      "vga",
      "ups",
      "led",
      "ips",
      "rgb",
      "jbl",
      "msi",
      "mac"
    ]);
    const searchSource = `${userOnlyLatest} ${fullContextText}`.toLowerCase().replace(/https?:\/\/\S+/gi, " ");
    const tokens = searchSource.replace(/[^\wáéíóúñ0-9\s]/g, " ").split(/\s+/).filter((w) => (w.length >= 4 || validShortTechTokens.has(w)) && !stopWords.has(w));
    if (tokens.length > 0) {
      const asksForCableOrAdapter = /\b(cable|cables|cordon|cord[oó]n|hdmi|vga|usb|lightning|adaptador|adaptadores|tipo\s*c|type\s*c|patch|hub|conector)\b/i.test(
        searchSource
      );
      const scored = [];
      for (const p of inStock) {
        if (!asksForCableOrAdapter && isCableOrWiringItem(p.name, p.odooCategory)) {
          continue;
        }
        const hay = `${p.name} ${p.brand || ""} ${p.specsSummary || ""} ${p.description_sale || ""} ${p.category} ${p.odooCategory || ""}`.toLowerCase();
        let score = 0;
        for (const tk of tokens) {
          const escapedTk = tk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const wordBoundaryRegex = new RegExp(`\\b${escapedTk}\\b`, "i");
          if (wordBoundaryRegex.test(hay)) {
            score += tk.length >= 4 ? 4 : 3;
          }
          if ((tk === "lapto" || tk === "laptop" || tk === "laptops" || tk === "computadora") && p.category === "laptop") {
            score += 6;
          }
        }
        if (score >= 4) {
          scored.push({ product: p, score });
        }
      }
      scored.sort((a, b) => b.score - a.score || a.product.list_price - b.product.list_price);
      const bestScore = scored[0]?.score || 0;
      const topMatches = isSingleModelOrSelection ? scored.filter((s) => s.score === bestScore).slice(0, 2).map((s) => s.product) : scored.map((s) => s.product);
      if (topMatches.length > 0) {
        if (isSingleModelOrSelection) {
          sections.push(
            `=== \u{1F3AF} PRODUCTO ESPEC\xCDFICO IDENTIFICADO EN INVENTARIO ODOO ===
` + topMatches.map((p, idx) => formatWhatsAppProductBlock(p, idx)).join("\n\n")
          );
        } else {
          sections.push(
            `=== COINCIDENCIAS DIRECTAS EN INVENTARIO ODOO PARA LA CONSULTA ACTUAL (${topMatches.length} encontrados) ===
<!-- [CATALOG_BLOCK_START] -->
\xA1Claro! Aqu\xED tienes las opciones disponibles en nuestro inventario actual:

` + topMatches.map((p, idx) => formatWhatsAppProductBlock(p, idx)).join("\n\n") + `

*\xBFCu\xE1l de estas opciones te interesa apartar?* \u{1F6D2}
<!-- [CATALOG_BLOCK_END] -->`
          );
        }
      }
    }
  }
  return sections.length > 0 ? "\n" + sections.join("\n\n") : "";
}
function getLearnedInsightsPromptContext() {
  return learnedInsights.map(
    (ins) => `[Aprendizaje - ${ins.category}]: Cuando el cliente exprese "${ins.triggerPhrase}", responde aplicando esta t\xE1ctica comprobada (${ins.successRate}% \xE9xito): "${ins.winningPitch}". Contexto: ${ins.counterObjection}`
  ).join("\n\n");
}
function buildFiveServiceHealthSnapshot() {
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  const backendProbe = {
    service: "Backend",
    status: isServerShuttingDown ? "DISCONNECTED" : "CONNECTED",
    latencyMs: 1,
    lastCheckedAt: nowIso,
    failureType: "NONE",
    details: `PID ${process.pid} \xB7 Uptime ${Math.floor(process.uptime())}s`
  };
  const lastSupaLog = systemApiLogs.find((l) => l.service === "Supabase");
  const hasSupaCfg = Boolean(appConfig.supabase?.url && appConfig.supabase?.anonKey);
  const pendingSyncCount = pendingSupabaseSyncMap.size;
  const supabaseProbe = {
    service: "Supabase",
    status: !hasSupaCfg ? "DISCONNECTED" : pendingSyncCount > 5 ? "DEGRADED" : appConfig.supabase?.connected !== false ? "CONNECTED" : "DEGRADED",
    latencyMs: lastSupaLog?.durationMs || 0,
    lastCheckedAt: lastSupaLog?.timestamp || appConfig.supabase?.lastSync || nowIso,
    failureType: !hasSupaCfg ? "INVALID_CONFIG" : pendingSyncCount > 0 ? "CONNECTION_ERROR" : "NONE",
    details: !hasSupaCfg ? "Sin credenciales configuradas" : pendingSyncCount > 0 ? `${pendingSyncCount} sincronizaciones en cola local` : "Sincronizaci\xF3n activa"
  };
  const lastEvoLog = systemApiLogs.find((l) => l.service === "Evolution API");
  const hasEvoCfg = Boolean(appConfig.evolution?.serverUrl && appConfig.evolution?.instance && appConfig.evolution?.apiKey);
  const evoErrText = (lastEvoLog?.error || "").toLowerCase();
  const evolutionProbe = {
    service: "Evolution API",
    status: !hasEvoCfg ? "DISCONNECTED" : lastEvoLog ? lastEvoLog.success ? "CONNECTED" : evoErrText.includes("connection closed") ? "DISCONNECTED" : "DEGRADED" : appConfig.evolution?.connected ? "CONNECTED" : "UNKNOWN",
    latencyMs: lastEvoLog?.durationMs || 0,
    lastCheckedAt: lastEvoLog?.timestamp || nowIso,
    failureType: !hasEvoCfg ? "INVALID_CONFIG" : lastEvoLog && !lastEvoLog.success ? lastEvoLog.statusCode === 401 || lastEvoLog.statusCode === 403 ? "AUTH_ERROR" : evoErrText.includes("connection closed") ? "CONNECTION_ERROR" : "UPSTREAM_ERROR" : "NONE",
    details: lastEvoLog ? lastEvoLog.success ? `Instancia ${appConfig.evolution.instance} conectada` : lastEvoLog.error || `HTTP ${lastEvoLog.statusCode || 500}` : `Instancia ${appConfig.evolution.instance}`
  };
  const lastAiLog = systemApiLogs.find((l) => l.service === "AI Engine");
  const hasOpenAiKey = Boolean(appConfig.aiProvider?.openaiApiKey && !isMaskedSecret2(appConfig.aiProvider.openaiApiKey));
  const aiErrText = (lastAiLog?.error || "").toLowerCase();
  const openaiProbe = {
    service: "OpenAI",
    status: !hasOpenAiKey ? "DISCONNECTED" : lastAiLog ? lastAiLog.success ? "CONNECTED" : "DISCONNECTED" : "UNKNOWN",
    latencyMs: lastAiLog?.durationMs || 0,
    lastCheckedAt: lastAiLog?.timestamp || nowIso,
    failureType: !hasOpenAiKey ? "INVALID_CONFIG" : lastAiLog && !lastAiLog.success ? lastAiLog.statusCode === 401 || aiErrText.includes("401") || aiErrText.includes("incorrect api key") ? "AUTH_ERROR" : lastAiLog.statusCode === 429 || aiErrText.includes("429") ? "RATE_LIMIT" : "UPSTREAM_ERROR" : "NONE",
    details: !hasOpenAiKey ? "Falta API Key sk-..." : lastAiLog ? lastAiLog.success ? `Motor ${appConfig.aiProvider?.model || DEFAULT_OPENAI_MODEL} operativo` : lastAiLog.error || `HTTP ${lastAiLog.statusCode || 401}` : `Modelo ${appConfig.aiProvider?.model || DEFAULT_OPENAI_MODEL}`
  };
  const lastOdooLog = systemApiLogs.find((l) => l.service === "Odoo ERP");
  const hasOdooCfg = Boolean(appConfig.odoo?.url && appConfig.odoo?.db && appConfig.odoo?.apiKey);
  const odooProbe = {
    service: "Odoo",
    status: !hasOdooCfg ? "DISCONNECTED" : lastOdooLog ? lastOdooLog.success ? "CONNECTED" : "DEGRADED" : products.length > 0 ? "CONNECTED" : "UNKNOWN",
    latencyMs: lastOdooLog?.durationMs || 0,
    lastCheckedAt: lastOdooLog?.timestamp || appConfig.odoo?.lastSync || nowIso,
    failureType: !hasOdooCfg ? "INVALID_CONFIG" : lastOdooLog && !lastOdooLog.success ? "UPSTREAM_ERROR" : "NONE",
    details: `${products.length} productos en stock \xB7 DB: ${appConfig.odoo.db}`
  };
  return [backendProbe, supabaseProbe, evolutionProbe, openaiProbe, odooProbe];
}
app.get("/api/system/logs", requireSessionRole(["super_admin"], true), (req, res) => {
  const service = req.query.service;
  const status = req.query.status;
  const severity = req.query.severity;
  const correlationId = req.query.correlationId;
  const customer = req.query.customer;
  const moduleFilter = req.query.module;
  const stageFilter = req.query.stage;
  let filtered = [...systemApiLogs];
  if (service && service !== "all") {
    filtered = filtered.filter((l) => l.service.toLowerCase().includes(service.toLowerCase()));
  }
  if (status === "error") {
    filtered = filtered.filter((l) => !l.success || l.statusCode && l.statusCode >= 400);
  } else if (status === "success") {
    filtered = filtered.filter((l) => l.success && (!l.statusCode || l.statusCode < 400));
  }
  if (severity && severity !== "all") {
    filtered = filtered.filter((l) => (l.severity || "INFO").toUpperCase() === severity.toUpperCase());
  }
  if (correlationId && correlationId.trim()) {
    const q = correlationId.trim().toLowerCase();
    filtered = filtered.filter((l) => (l.correlationId || "").toLowerCase().includes(q));
  }
  if (customer && customer.trim()) {
    const q = customer.trim().toLowerCase();
    filtered = filtered.filter(
      (l) => (l.customer || "").toLowerCase().includes(q) || (l.target || "").toLowerCase().includes(q) || (l.conversationId || "").toLowerCase().includes(q)
    );
  }
  if (moduleFilter && moduleFilter !== "all") {
    filtered = filtered.filter((l) => (l.module || "").toLowerCase() === moduleFilter.toLowerCase());
  }
  if (stageFilter && stageFilter !== "all") {
    filtered = filtered.filter((l) => l.stage === stageFilter);
  }
  const activeLocks = getActiveConversationLocks();
  const fiveServices = buildFiveServiceHealthSnapshot();
  const mapProbe = (svcName) => {
    const found = fiveServices.find((s) => s.service === svcName);
    return {
      name: svcName,
      status: found?.status || "UNKNOWN",
      lastChecked: found?.lastCheckedAt || (/* @__PURE__ */ new Date()).toISOString(),
      responseTimeMs: found?.latencyMs,
      details: found?.details,
      error: found?.failureType && found.failureType !== "NONE" ? found.details : void 0
    };
  };
  const queueSummary = {
    total: persistentJobQueue.length,
    pending: persistentJobQueue.filter((j) => j.status === "PENDING" || j.status === "RECEIVED").length,
    processing: persistentJobQueue.filter((j) => j.status === "PROCESSING").length,
    retry: persistentJobQueue.filter((j) => j.status === "RETRY").length,
    deadLetter: persistentJobQueue.filter((j) => j.status === "DEAD_LETTER" || j.status === "FAILED").length,
    failed: persistentJobQueue.filter((j) => j.status === "DEAD_LETTER" || j.status === "FAILED").length,
    completed: persistentJobQueue.filter((j) => j.status === "COMPLETED").length
  };
  const diagnosticsPayload = {
    services: {
      backend: mapProbe("Backend"),
      supabase: mapProbe("Supabase"),
      evolution: mapProbe("Evolution API"),
      openai: mapProbe("OpenAI"),
      odoo: mapProbe("Odoo")
    },
    queueStats: queueSummary,
    queueJobs: persistentJobQueue.slice(0, 80),
    activeLocks,
    pendingSyncCount: pendingSupabaseSyncMap.size,
    lastWebhookAt: lastWebhookReceivedAt
  };
  res.json({
    success: true,
    logs: filtered,
    totalCount: systemApiLogs.length,
    errorCount: systemApiLogs.filter((l) => !l.success || l.statusCode && l.statusCode >= 400).length,
    servicesHealth: fiveServices,
    queueSummary,
    recentJobs: persistentJobQueue.slice(0, 60),
    activeLocks,
    pendingSupabaseSyncs: Array.from(pendingSupabaseSyncMap.values()),
    lastWebhookReceivedAt,
    diagnostics: diagnosticsPayload
  });
});
app.get("/api/system/diagnostics", requireSessionRole(["super_admin"], true), (_req, res) => {
  const activeLocks = getActiveConversationLocks();
  const fiveServices = buildFiveServiceHealthSnapshot();
  const mapProbe = (svcName) => {
    const found = fiveServices.find((s) => s.service === svcName);
    return {
      name: svcName,
      status: found?.status || "UNKNOWN",
      lastChecked: found?.lastCheckedAt || (/* @__PURE__ */ new Date()).toISOString(),
      responseTimeMs: found?.latencyMs,
      details: found?.details,
      error: found?.failureType && found.failureType !== "NONE" ? found.details : void 0
    };
  };
  const queueSummary = {
    total: persistentJobQueue.length,
    pending: persistentJobQueue.filter((j) => j.status === "PENDING" || j.status === "RECEIVED").length,
    processing: persistentJobQueue.filter((j) => j.status === "PROCESSING").length,
    retry: persistentJobQueue.filter((j) => j.status === "RETRY").length,
    deadLetter: persistentJobQueue.filter((j) => j.status === "DEAD_LETTER" || j.status === "FAILED").length,
    failed: persistentJobQueue.filter((j) => j.status === "DEAD_LETTER" || j.status === "FAILED").length,
    completed: persistentJobQueue.filter((j) => j.status === "COMPLETED").length
  };
  res.json({
    success: true,
    services: fiveServices,
    queue: {
      summary: queueSummary,
      jobs: persistentJobQueue.slice(0, 100)
    },
    activeLocks,
    pendingSupabaseSyncs: Array.from(pendingSupabaseSyncMap.values()),
    lastWebhookReceivedAt,
    diagnostics: {
      services: {
        backend: mapProbe("Backend"),
        supabase: mapProbe("Supabase"),
        evolution: mapProbe("Evolution API"),
        openai: mapProbe("OpenAI"),
        odoo: mapProbe("Odoo")
      },
      queueStats: queueSummary,
      queueJobs: persistentJobQueue.slice(0, 100),
      activeLocks,
      pendingSyncCount: pendingSupabaseSyncMap.size,
      lastWebhookAt: lastWebhookReceivedAt
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.post("/api/system/queue/retry/:jobId", (req, res) => {
  const { jobId } = req.params;
  const job = persistentJobQueue.find((j) => j.id === jobId);
  if (!job) {
    return res.status(404).json({ success: false, message: "Trabajo no encontrado en la cola." });
  }
  job.status = "RETRY";
  job.attempts = 0;
  job.nextRetryAt = (/* @__PURE__ */ new Date()).toISOString();
  job.lastError = void 0;
  unmarkMessageIdProcessedForRetry(job.messageId, [job.conversationId, job.customerPhone]);
  savePersistentJobQueue();
  processPersistentQueueTick().catch(() => {
  });
  res.json({ success: true, job, message: "Trabajo reencolado para procesamiento inmediato." });
});
app.post("/api/system/locks/release", (req, res) => {
  const { conversationId } = req.body || {};
  if (conversationId) {
    const conv = conversations.find((c) => c.sessionId === conversationId);
    if (conv) {
      releaseBotLock(conv);
    } else {
      releaseCrossProcessBotLock([conversationId]);
    }
  } else {
    inFlightBotKeys.clear();
    structuredConversationLocks.clear();
    writeFileAtomicSync(BOT_OUTBOUND_LOCKS_FILE, JSON.stringify({}, null, 2));
  }
  res.json({ success: true, activeLocks: getActiveConversationLocks() });
});
app.post("/api/system/queue/clear", (_req, res) => {
  persistentJobQueue = persistentJobQueue.filter(
    (j) => j.status === "PROCESSING" || j.status === "PENDING" || j.status === "RECEIVED"
  );
  savePersistentJobQueue();
  res.json({
    success: true,
    jobs: persistentJobQueue,
    message: "Historial de trabajos fallidos y completados limpiado."
  });
});
app.post("/api/system/logs/clear", requireSessionRole(["super_admin"], true), (_req, res) => {
  systemApiLogs.length = 0;
  persistentJobQueue = persistentJobQueue.filter(
    (j) => j.status === "PROCESSING" || j.status === "PENDING" || j.status === "RECEIVED"
  );
  savePersistentJobQueue();
  recordSystemApiLog({
    service: "Backend",
    action: "Registros del Sistema Vaciados",
    method: "SYS",
    statusCode: 200,
    success: true,
    durationMs: 0,
    severity: "INFO",
    module: "diagnostics",
    requestPreview: "Limpieza manual solicitada desde la interfaz",
    responseSnippet: "Buffer de diagn\xF3stico y tareas fallidas reiniciados a 0."
  });
  res.json({ success: true, message: "Registros del sistema vaciados con \xE9xito" });
});
app.post("/api/system/logs/test-ping", requireSessionRole(["super_admin"], true), async (_req, res) => {
  const results = { backend: { ok: true, status: 200, durationMs: 1 }, supabase: null, evolution: null, odoo: null, openai: null };
  try {
    const t0 = Date.now();
    const supaRes = await testSupabaseConnection(
      appConfig.supabase?.url || DEFAULT_SUPABASE_URL,
      appConfig.supabase?.anonKey || DEFAULT_SUPABASE_ANON_KEY
    );
    const supaDuration = Date.now() - t0;
    recordSystemApiLog({
      service: "Supabase",
      action: "Diagn\xF3stico en Vivo (Supabase Probe)",
      method: "GET",
      url: appConfig.supabase?.url || DEFAULT_SUPABASE_URL,
      statusCode: supaRes.success ? 200 : 500,
      success: supaRes.success,
      durationMs: supaDuration,
      responseSnippet: supaRes.message,
      error: supaRes.success ? void 0 : supaRes.message
    });
    results.supabase = {
      ok: supaRes.success,
      status: supaRes.success ? 200 : 500,
      durationMs: supaDuration,
      details: supaRes.message
    };
  } catch (err) {
    results.supabase = { ok: false, status: 500, error: err.message };
  }
  try {
    const t0 = Date.now();
    const evoUrl = `${appConfig.evolution.serverUrl.replace(/\/$/, "")}/instance/connectionState/${appConfig.evolution.instance}`;
    const evoRes = await fetch(evoUrl, {
      headers: { apikey: appConfig.evolution.apiKey },
      signal: AbortSignal.timeout(6e3)
    });
    const evoText = await evoRes.text();
    const evoDuration = Date.now() - t0;
    let parsedEvo = {};
    try {
      parsedEvo = JSON.parse(evoText);
    } catch {
    }
    const isEvoOk = evoRes.ok && (parsedEvo?.instance?.state === "open" || parsedEvo?.state === "open");
    const effectiveState = parsedEvo?.instance?.state || parsedEvo?.state || "unknown";
    const effectiveDetails = evoText.slice(0, 300);
    recordSystemApiLog({
      service: "Evolution API",
      action: "Diagn\xF3stico en Vivo (connectionState)",
      method: "GET",
      url: evoUrl,
      statusCode: evoRes.status,
      success: isEvoOk,
      durationMs: evoDuration,
      requestPreview: `Instancia: ${appConfig.evolution.instance} | Server: ${appConfig.evolution.serverUrl}`,
      responseSnippet: effectiveDetails.slice(0, 400),
      error: isEvoOk ? void 0 : parsedEvo?.response?.message || evoText || `HTTP ${evoRes.status}`
    });
    results.evolution = {
      ok: isEvoOk,
      status: evoRes.status,
      durationMs: evoDuration,
      state: effectiveState,
      details: effectiveDetails
    };
  } catch (err) {
    recordSystemApiLog({
      service: "Evolution API",
      action: "Diagn\xF3stico en Vivo (connectionState)",
      method: "GET",
      statusCode: 0,
      success: false,
      durationMs: 0,
      error: err.message
    });
    results.evolution = { ok: false, status: 0, error: err.message };
  }
  try {
    const t0 = Date.now();
    const odooRes = await callOdoo("common", "version", [], 1);
    const odooDuration = Date.now() - t0;
    results.odoo = {
      ok: true,
      status: 200,
      durationMs: odooDuration,
      serverVersion: odooRes?.server_version || "Conectado"
    };
  } catch (err) {
    results.odoo = { ok: false, status: 500, error: err.message };
  }
  try {
    const t0 = Date.now();
    const aiRes = await generateTextWithConfiguredAI({
      prompt: "Responde \xFAnicamente: OK",
      systemInstruction: "Eres un asistente de verificaci\xF3n r\xE1pida.",
      allowFallback: false
    });
    const aiDuration = Date.now() - t0;
    results.openai = {
      ok: true,
      status: 200,
      durationMs: aiDuration,
      model: aiRes.modelUsed,
      reply: aiRes.text.slice(0, 60)
    };
  } catch (err) {
    results.openai = {
      ok: false,
      status: String(err.message || "").includes("401") ? 401 : String(err.message || "").includes("429") ? 429 : 500,
      error: sanitizeSecretsInText(err.message)
    };
  }
  res.json({ success: true, results, servicesHealth: buildFiveServiceHealthSnapshot() });
});
app.get("/api/config", async (_req, res) => {
  if (!appConfig.evolution.serverUrl || /\.supabase\.co/i.test(appConfig.evolution.serverUrl)) {
    appConfig.evolution.serverUrl = process.env.EVOLUTION_SERVER_URL || "https://evolution-evolution-api.blrfh6.easypanel.host";
    appConfig.evolution.instance = appConfig.evolution.instance || process.env.EVOLUTION_INSTANCE || "todolapto";
    appConfig.evolution.apiKey = appConfig.evolution.apiKey || process.env.EVOLUTION_API_KEY || "";
  }
  if ((!appConfig.aiProvider?.openaiApiKey || isMaskedSecret2(appConfig.aiProvider.openaiApiKey)) && appConfig.supabase?.url) {
    await hydrateAndSyncFullConfigWithSupabase().catch(() => {
    });
  }
  res.json({
    success: true,
    config: getPublicMaskedConfig(appConfig),
    businessSchedule: getDominicanTimeContext(),
    stats: {
      totalProducts: products.length,
      inStockProducts: products.filter((p) => p.virtual_available > 0).length,
      vitrinaProducts: products.filter((p) => (p.vitrinaStock || 0) > 0).length,
      totalConversations: conversations.length,
      activeLeads: customers.length,
      totalOrders: salesOrders.length,
      learnedInsightsCount: learnedInsights.length,
      pendingReminders: followUps.filter((f) => f.status === "pendiente").length
    }
  });
});
app.get("/api/business-schedule", (req, res) => {
  const ctx = getDominicanTimeContext(/* @__PURE__ */ new Date(), appConfig.holidayOverrides || []);
  const year = req.query.year ? parseInt(String(req.query.year), 10) : ctx.year;
  res.json({
    success: true,
    schedule: ctx,
    holidayOverrides: appConfig.holidayOverrides || [],
    availableYears: getAvailableHolidayYears(ctx.year, ctx.month, appConfig.holidayOverrides || [], year),
    holidays: getHolidaysWithOverridesForYear(year, appConfig.holidayOverrides || [])
  });
});
app.get("/api/holidays/sql", (_req, res) => {
  res.json({
    success: true,
    tableName: "calendario_feriados",
    sql: getHolidaysTableSql()
  });
});
app.post("/api/holidays/sync-supabase", async (_req, res) => {
  try {
    const syncRes = await syncHolidaysToSupabase(
      appConfig.holidayOverrides || [],
      appConfig.supabase?.url,
      appConfig.supabase?.anonKey
    );
    recordSupabaseSyncState("holiday", "all", syncRes.synced);
    res.json({
      success: syncRes.synced,
      ...syncRes
    });
  } catch (err) {
    recordSupabaseSyncState("holiday", "all", false, err.message);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});
app.post("/api/holidays/overrides", async (req, res) => {
  const { holidayOverrides } = req.body;
  let dbSynced = false;
  let tableExists = false;
  let tableRowsSynced = 0;
  let storage = "local";
  if (Array.isArray(holidayOverrides)) {
    appConfig.holidayOverrides = holidayOverrides;
    setGlobalHolidayOverrides(appConfig.holidayOverrides);
    savePersistedConfig();
    try {
      const syncRes = await syncHolidaysToSupabase(
        appConfig.holidayOverrides,
        appConfig.supabase?.url,
        appConfig.supabase?.anonKey
      );
      dbSynced = syncRes.synced;
      tableExists = syncRes.tableExists;
      tableRowsSynced = syncRes.tableRowsSynced;
      storage = syncRes.storage;
      recordSupabaseSyncState("holiday", "overrides", dbSynced);
      if (appConfig.supabase?.autoSync !== false) {
        autoSyncConfigToSupabase(appConfig).then(() => recordSupabaseSyncState("config", "global", true)).catch((e) => recordSupabaseSyncState("config", "global", false, e?.message));
      }
    } catch (e) {
      recordSupabaseSyncState("holiday", "overrides", false, e?.message);
    }
    broadcastEvent("config_updated", appConfig);
  }
  const ctx = getDominicanTimeContext(/* @__PURE__ */ new Date(), appConfig.holidayOverrides || []);
  res.json({
    success: true,
    dbSynced,
    tableExists,
    tableRowsSynced,
    storage,
    config: getPublicMaskedConfig(appConfig),
    schedule: ctx,
    holidayOverrides: appConfig.holidayOverrides || [],
    availableYears: getAvailableHolidayYears(ctx.year, ctx.month, appConfig.holidayOverrides || []),
    holidays: getHolidaysWithOverridesForYear(ctx.year, appConfig.holidayOverrides || [])
  });
});
app.post("/api/config", requireSessionRole(["super_admin", "dueno", "empleado"], true), async (req, res) => {
  if (req.currentUser?.role === "empleado" && Object.keys(req.body || {}).some((k) => k !== "globalAiActive")) {
    return res.status(403).json({ success: false, message: "Solo un administrador puede cambiar la configuraci\xF3n." });
  }
  const { globalAiActive, aiProvider, odoo, evolution, supabase, holidayOverrides } = req.body;
  if (globalAiActive !== void 0) {
    appConfig.globalAiActive = Boolean(globalAiActive);
    if (!appConfig.globalAiActive) {
      const beforeLen = persistentJobQueue.length;
      persistentJobQueue = persistentJobQueue.filter((j) => j.status === "COMPLETED" || j.status === "DEAD_LETTER");
      if (persistentJobQueue.length !== beforeLen) {
        savePersistentJobQueue();
      }
      inFlightBotKeys.clear();
      console.log("\u23F8\uFE0F [Global AI Toggle]: IA Global PAUSADA \u2014 cola de respuestas autom\xE1ticas limpiada.");
    } else {
      console.log("\u25B6\uFE0F [Global AI Toggle]: IA Global ACTIVADA.");
    }
  }
  if (aiProvider) {
    const existingOpenAiKey = appConfig.aiProvider?.openaiApiKey || "";
    const incomingOpenAiKey = typeof aiProvider.openaiApiKey === "string" ? aiProvider.openaiApiKey.trim() : "";
    let resolvedOpenAiKey = !isMaskedSecret2(incomingOpenAiKey) ? incomingOpenAiKey : existingOpenAiKey;
    const existingGeminiKey = appConfig.aiProvider?.geminiApiKey || "";
    const incomingGeminiKey = typeof aiProvider.geminiApiKey === "string" ? aiProvider.geminiApiKey.trim() : "";
    let resolvedGeminiKey = !isMaskedSecret2(incomingGeminiKey) ? incomingGeminiKey : existingGeminiKey;
    const existingDeepseekKey = appConfig.aiProvider?.deepseekApiKey || "";
    const incomingDeepseekKey = typeof aiProvider.deepseekApiKey === "string" ? aiProvider.deepseekApiKey.trim() : "";
    let resolvedDeepseekKey = !isMaskedSecret2(incomingDeepseekKey) ? incomingDeepseekKey : existingDeepseekKey;
    if ((!resolvedOpenAiKey || isMaskedSecret2(resolvedOpenAiKey)) && appConfig.supabase?.url) {
      const remote = await loadFullSystemConfigFromSupabase(appConfig.supabase.url, appConfig.supabase.anonKey);
      if (remote?.ai_provider?.openaiApiKey && !isMaskedSecret2(remote.ai_provider.openaiApiKey)) {
        resolvedOpenAiKey = remote.ai_provider.openaiApiKey;
      }
      if ((!resolvedGeminiKey || isMaskedSecret2(resolvedGeminiKey)) && remote?.ai_provider?.geminiApiKey && !isMaskedSecret2(remote.ai_provider.geminiApiKey)) {
        resolvedGeminiKey = remote.ai_provider.geminiApiKey;
      }
      if ((!resolvedDeepseekKey || isMaskedSecret2(resolvedDeepseekKey)) && remote?.ai_provider?.deepseekApiKey && !isMaskedSecret2(remote.ai_provider.deepseekApiKey)) {
        resolvedDeepseekKey = remote.ai_provider.deepseekApiKey;
      }
    }
    const targetProvider = aiProvider.provider || appConfig.aiProvider?.provider || "gemini";
    let targetModel = aiProvider.model ? normalizeAiModel(aiProvider.model) : appConfig.aiProvider?.model;
    if (!targetModel) {
      targetModel = targetProvider === "gemini" ? "gemini-3.5-flash-lite" : DEFAULT_OPENAI_MODEL;
    }
    const nextAi = {
      ...appConfig.aiProvider,
      ...aiProvider,
      provider: targetProvider,
      model: targetModel,
      openaiApiKey: resolvedOpenAiKey,
      geminiApiKey: resolvedGeminiKey,
      deepseekApiKey: resolvedDeepseekKey
    };
    if (typeof aiProvider.openaiBaseUrl === "string" && aiProvider.openaiBaseUrl.trim()) {
      nextAi.openaiBaseUrl = aiProvider.openaiBaseUrl.trim();
    }
    if (typeof aiProvider.deepseekBaseUrl === "string" && aiProvider.deepseekBaseUrl.trim()) {
      nextAi.deepseekBaseUrl = aiProvider.deepseekBaseUrl.trim();
    }
    appConfig.aiProvider = nextAi;
  }
  if (odoo) {
    const existingOdooKey = appConfig.odoo?.apiKey || "";
    const incomingOdooKey = typeof odoo.apiKey === "string" ? odoo.apiKey.trim() : "";
    appConfig.odoo = {
      ...appConfig.odoo,
      ...odoo,
      apiKey: !isMaskedSecret2(incomingOdooKey) ? incomingOdooKey : existingOdooKey
    };
  }
  if (evolution) {
    const existingEvoKey = appConfig.evolution?.apiKey || "";
    const incomingEvoKey = typeof evolution.apiKey === "string" ? evolution.apiKey.trim() : "";
    appConfig.evolution = {
      ...appConfig.evolution,
      ...evolution,
      apiKey: !isMaskedSecret2(incomingEvoKey) ? incomingEvoKey : existingEvoKey
    };
  }
  if (supabase) {
    const existingSupaKey = appConfig.supabase?.anonKey || "";
    const incomingSupaKey = typeof supabase.anonKey === "string" ? supabase.anonKey.trim() : "";
    appConfig.supabase = {
      ...appConfig.supabase || { url: "", anonKey: "" },
      ...supabase,
      anonKey: !isMaskedSecret2(incomingSupaKey) ? incomingSupaKey : existingSupaKey
    };
    if (appConfig.supabase?.url && appConfig.supabase?.anonKey) {
      getSupabaseClient(appConfig.supabase.url, appConfig.supabase.anonKey);
    }
  }
  if (Array.isArray(holidayOverrides)) {
    appConfig.holidayOverrides = holidayOverrides;
    setGlobalHolidayOverrides(appConfig.holidayOverrides);
  }
  if (Array.isArray(req.body.activeWhatsAppStatuses)) {
    appConfig.activeWhatsAppStatuses = req.body.activeWhatsAppStatuses;
  }
  savePersistedConfig();
  if (appConfig.supabase?.autoSync !== false) {
    if (globalAiActive !== void 0) {
      try {
        await autoSyncConfigToSupabase(appConfig);
        recordSupabaseSyncState("config", "global", true);
      } catch (e) {
        recordSupabaseSyncState("config", "global", false, e?.message);
      }
    } else {
      autoSyncConfigToSupabase(appConfig).then(() => recordSupabaseSyncState("config", "global", true)).catch((e) => recordSupabaseSyncState("config", "global", false, e?.message));
    }
  }
  broadcastEvent("config_updated", appConfig);
  res.json({ success: true, config: getPublicMaskedConfig(appConfig) });
});
app.get("/api/whatsapp-statuses", (_req, res) => {
  res.json({
    success: true,
    statuses: appConfig.activeWhatsAppStatuses || []
  });
});
app.post("/api/whatsapp-statuses", (req, res) => {
  const { statuses, status } = req.body;
  if (Array.isArray(statuses)) {
    appConfig.activeWhatsAppStatuses = statuses;
  } else if (status && typeof status === "object") {
    const existing = appConfig.activeWhatsAppStatuses || [];
    const idx = existing.findIndex((s) => s.id === status.id);
    if (idx >= 0) {
      existing[idx] = { ...existing[idx], ...status };
    } else {
      existing.unshift({
        id: status.id || `status-${Date.now()}`,
        title: status.title || status.productName || "Oferta de Estado",
        productName: status.productName || "",
        price: status.price || "",
        description: status.description || "",
        imageUrl: status.imageUrl || "",
        active: status.active !== false,
        createdAt: status.createdAt || (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    appConfig.activeWhatsAppStatuses = existing;
  }
  savePersistedConfig();
  broadcastEvent("whatsapp_statuses_updated", appConfig.activeWhatsAppStatuses);
  res.json({
    success: true,
    statuses: appConfig.activeWhatsAppStatuses
  });
});
app.post("/api/whatsapp-statuses/toggle", (req, res) => {
  const { id, active } = req.body;
  const list = appConfig.activeWhatsAppStatuses || [];
  const item = list.find((s) => s.id === id);
  if (item) {
    item.active = active !== void 0 ? Boolean(active) : !item.active;
    savePersistedConfig();
    broadcastEvent("whatsapp_statuses_updated", appConfig.activeWhatsAppStatuses);
  }
  res.json({ success: true, statuses: list });
});
app.delete("/api/whatsapp-statuses/:id", (req, res) => {
  const { id } = req.params;
  appConfig.activeWhatsAppStatuses = (appConfig.activeWhatsAppStatuses || []).filter((s) => s.id !== id);
  savePersistedConfig();
  broadcastEvent("whatsapp_statuses_updated", appConfig.activeWhatsAppStatuses);
  res.json({ success: true, statuses: appConfig.activeWhatsAppStatuses });
});
app.post("/api/ai/save-credentials", async (req, res) => {
  const {
    provider,
    model,
    temperature,
    customInstructions,
    openaiApiKey,
    openaiBaseUrl,
    geminiApiKey,
    deepseekApiKey,
    deepseekBaseUrl
  } = req.body;
  const targetProvider = provider || appConfig.aiProvider?.provider || "gemini";
  const cleanModel = model && String(model).trim() ? normalizeAiModel(model) : targetProvider === "gemini" ? "gemini-3.5-flash-lite" : DEFAULT_OPENAI_MODEL;
  const existingOpenAiKey = appConfig.aiProvider?.openaiApiKey || "";
  const incomingOpenAiKey = openaiApiKey !== void 0 ? String(openaiApiKey).trim() : "";
  let resolvedOpenAiKey = !isMaskedSecret2(incomingOpenAiKey) ? incomingOpenAiKey : existingOpenAiKey;
  const existingGeminiKey = appConfig.aiProvider?.geminiApiKey || "";
  const incomingGeminiKey = geminiApiKey !== void 0 ? String(geminiApiKey).trim() : "";
  let resolvedGeminiKey = !isMaskedSecret2(incomingGeminiKey) ? incomingGeminiKey : existingGeminiKey;
  const existingDeepseekKey = appConfig.aiProvider?.deepseekApiKey || "";
  const incomingDeepseekKey = deepseekApiKey !== void 0 ? String(deepseekApiKey).trim() : "";
  let resolvedDeepseekKey = !isMaskedSecret2(incomingDeepseekKey) ? incomingDeepseekKey : existingDeepseekKey;
  if ((!resolvedOpenAiKey || isMaskedSecret2(resolvedOpenAiKey)) && appConfig.supabase?.url) {
    const remote = await loadFullSystemConfigFromSupabase(appConfig.supabase.url, appConfig.supabase.anonKey);
    if (remote?.ai_provider?.openaiApiKey && !isMaskedSecret2(remote.ai_provider.openaiApiKey)) {
      resolvedOpenAiKey = remote.ai_provider.openaiApiKey;
    }
    if ((!resolvedGeminiKey || isMaskedSecret2(resolvedGeminiKey)) && remote?.ai_provider?.geminiApiKey && !isMaskedSecret2(remote.ai_provider.geminiApiKey)) {
      resolvedGeminiKey = remote.ai_provider.geminiApiKey;
    }
    if ((!resolvedDeepseekKey || isMaskedSecret2(resolvedDeepseekKey)) && remote?.ai_provider?.deepseekApiKey && !isMaskedSecret2(remote.ai_provider.deepseekApiKey)) {
      resolvedDeepseekKey = remote.ai_provider.deepseekApiKey;
    }
  }
  appConfig.aiProvider = {
    ...appConfig.aiProvider,
    provider: targetProvider,
    model: cleanModel,
    temperature: temperature ?? appConfig.aiProvider?.temperature ?? 0.35,
    customInstructions: customInstructions ?? appConfig.aiProvider?.customInstructions ?? "",
    openaiApiKey: resolvedOpenAiKey,
    geminiApiKey: resolvedGeminiKey,
    deepseekApiKey: resolvedDeepseekKey,
    ...openaiBaseUrl !== void 0 && String(openaiBaseUrl).trim() ? { openaiBaseUrl: String(openaiBaseUrl).trim() } : {},
    ...deepseekBaseUrl !== void 0 && String(deepseekBaseUrl).trim() ? { deepseekBaseUrl: String(deepseekBaseUrl).trim() } : {}
  };
  savePersistedConfig();
  try {
    await autoSyncConfigToSupabase(appConfig);
    recordSupabaseSyncState("config", "ai", true);
  } catch (e) {
    recordSupabaseSyncState("config", "ai", false, e?.message);
  }
  broadcastEvent("config_updated", appConfig);
  res.json({
    success: true,
    config: getPublicMaskedConfig(appConfig),
    message: "Credenciales de OpenAI guardadas permanentemente en el servidor y respaldadas en Supabase."
  });
});
app.post("/api/supabase/test-connection", async (req, res) => {
  const url = (req.body.url || appConfig.supabase?.url || "").trim();
  const rawAnon = (req.body.anonKey || "").trim();
  const anonKey = !isMaskedSecret2(rawAnon) ? rawAnon : (appConfig.supabase?.anonKey || "").trim();
  if (!url || !anonKey) {
    return res.status(400).json({
      success: false,
      message: "Se requiere la URL del proyecto y la Anon Key de Supabase."
    });
  }
  if (!appConfig.supabase) {
    appConfig.supabase = { url: "", anonKey: "", connected: false, autoSync: true };
  }
  appConfig.supabase.url = url;
  appConfig.supabase.anonKey = anonKey;
  savePersistedConfig();
  getSupabaseClient(url, anonKey);
  const result = await testSupabaseConnection(url, anonKey);
  if (result.success) {
    appConfig.supabase.connected = true;
    savePersistedConfig();
    recordSupabaseSyncState("config", "supabase_probe", true);
  } else {
    recordSupabaseSyncState("config", "supabase_probe", false, result.message);
  }
  res.json(result);
});
app.get("/api/supabase/schema-sql", (_req, res) => {
  res.json({
    success: true,
    sql: getSupabaseSchemaSql()
  });
});
app.post("/api/supabase/sync-all", async (req, res) => {
  const url = (req.body.url || appConfig.supabase?.url || DEFAULT_SUPABASE_URL).trim();
  const rawAnon = (req.body.anonKey || "").trim();
  const anonKey = !isMaskedSecret2(rawAnon) ? rawAnon : (appConfig.supabase?.anonKey || DEFAULT_SUPABASE_ANON_KEY).trim();
  if (url && anonKey) {
    if (!appConfig.supabase) {
      appConfig.supabase = { url: "", anonKey: "", connected: false, autoSync: true };
    }
    appConfig.supabase.url = url;
    appConfig.supabase.anonKey = anonKey;
    savePersistedConfig();
  }
  try {
    const stats = await uploadAllToSupabase(
      {
        users: systemUsers,
        config: appConfig,
        products,
        orders: salesOrders,
        customers,
        conversations,
        reminders: followUps,
        insights: learnedInsights.filter((i) => i.id !== INTERNAL_USERS_BACKUP_ID)
      },
      url,
      anonKey
    );
    if (appConfig.supabase) {
      appConfig.supabase.lastSync = (/* @__PURE__ */ new Date()).toISOString();
      if (stats.errors.length === 0 || stats.usersSynced > 0 || stats.ordersSynced > 0 || stats.customersSynced > 0) {
        appConfig.supabase.connected = true;
      }
      savePersistedConfig();
    }
    recordSupabaseSyncState("config", "sync_all", true);
    res.json({
      success: stats.errors.length === 0 || stats.usersSynced + stats.ordersSynced + stats.customersSynced + stats.messagesSynced > 0,
      stats,
      lastSync: appConfig.supabase?.lastSync
    });
  } catch (err) {
    recordSupabaseSyncState("config", "sync_all", false, err.message);
    res.status(500).json({
      success: false,
      message: `Error al subir datos a Supabase: ${err.message}`
    });
  }
});
function findMatchingSystemUser(rawIdentifier) {
  const cleanUser = String(rawIdentifier || "").trim().replace(/^@+/, "").toLowerCase();
  const digitsOnly = cleanUser.replace(/\D/g, "");
  return systemUsers.find((u) => {
    if (u.username.toLowerCase().trim() === cleanUser) return true;
    if (u.nombre.toLowerCase().trim() === cleanUser) return true;
    if (digitsOnly.length >= 10 && u.whatsapp.replace(/\D/g, "").endsWith(digitsOnly.slice(-10))) return true;
    return false;
  });
}
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
    return res.status(400).json({ success: false, message: "Ingresa tu nombre de usuario y contrase\xF1a." });
  }
  const clientIp = String(req.ip || req.headers["x-forwarded-for"] || "local").split(",")[0].trim();
  const rateKey = `${clientIp}:${String(username).toLowerCase().trim()}`;
  const now = Date.now();
  const rateEntry = loginRateLimitMap.get(rateKey);
  if (rateEntry && rateEntry.lockedUntil > now) {
    const waitSec = Math.ceil((rateEntry.lockedUntil - now) / 1e3);
    return res.status(429).json({
      success: false,
      message: `Demasiados intentos fallidos. Por seguridad, intenta nuevamente en ${waitSec} segundos.`
    });
  }
  let found = findMatchingSystemUser(username);
  let pwCheck = found ? verifyUserPassword(password, found.password) : { valid: false, needsMigration: false };
  if (!found || !pwCheck.valid) {
    await hydrateAndSyncUsersWithSupabase();
    found = findMatchingSystemUser(username);
    pwCheck = found ? verifyUserPassword(password, found.password) : { valid: false, needsMigration: false };
  }
  if (!found || !pwCheck.valid) {
    const prevCount = rateEntry && now - rateEntry.firstAttemptAt < 10 * 60 * 1e3 ? rateEntry.count + 1 : 1;
    loginRateLimitMap.set(rateKey, {
      count: prevCount,
      firstAttemptAt: rateEntry && now - rateEntry.firstAttemptAt < 10 * 60 * 1e3 ? rateEntry.firstAttemptAt : now,
      lockedUntil: prevCount >= 8 ? now + 5 * 60 * 1e3 : 0
    });
    return res.status(401).json({
      success: false,
      message: "Usuario o contrase\xF1a incorrectos."
    });
  }
  if (!found.activo) {
    return res.status(403).json({ success: false, message: "Esta cuenta ha sido desactivada por el Super Administrador." });
  }
  loginRateLimitMap.delete(rateKey);
  if (pwCheck.needsMigration || !isPasswordHashed(found.password)) {
    found.password = hashUserPassword(password);
  }
  found.lastLogin = (/* @__PURE__ */ new Date()).toISOString();
  savePersistedUsers();
  autoSyncUserToSupabase(found, systemUsers).then(() => recordSupabaseSyncState("user", found.id, true)).catch((e) => recordSupabaseSyncState("user", found.id, false, e?.message));
  const { token, expiresAt } = createSignedSessionToken(found);
  setSessionCookie(res, token, req);
  res.json({
    success: true,
    user: sanitizeUser(found),
    token,
    expiresAt: new Date(expiresAt).toISOString()
  });
});
app.get("/api/auth/me", async (req, res) => {
  const token = extractTokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ success: false, message: "No autenticado." });
  }
  const verified = verifySignedSessionToken(token);
  if (verified.valid && verified.userId) {
    let user = systemUsers.find((u) => u.id === verified.userId && u.activo);
    if (!user) {
      await hydrateAndSyncUsersWithSupabase();
      user = systemUsers.find((u) => u.id === verified.userId && u.activo);
    }
    if (user) {
      return res.json({ success: true, user: sanitizeUser(user) });
    }
  }
  res.status(401).json({ success: false, message: "Sesi\xF3n no v\xE1lida o expirada." });
});
app.post("/api/auth/logout", (req, res) => {
  const token = extractTokenFromRequest(req);
  const verified = verifySignedSessionToken(token);
  if (verified.sessionId) {
    activeSessionsMap.delete(verified.sessionId);
    revokedSessions.add(verified.sessionId);
  }
  clearSessionCookie(res);
  res.json({ success: true, message: "Sesi\xF3n cerrada correctamente." });
});
app.get("/api/users", requireSessionRole(["super_admin", "dueno"], true), async (req, res) => {
  await hydrateAndSyncUsersWithSupabase();
  const requester = req.currentUser;
  const isRequesterSuperAdmin = requester?.role === "super_admin";
  const isRequesterDueno = requester?.role === "dueno";
  let visibleUsers = systemUsers;
  if (!isRequesterSuperAdmin) {
    visibleUsers = visibleUsers.filter((u) => u.role !== "super_admin");
    if (isRequesterDueno && requester) {
      const requesterId = requester.id;
      const requesterUName = requester.username.toLowerCase();
      visibleUsers = visibleUsers.filter((u) => {
        const isSelf = u.id === requesterId || u.username.toLowerCase() === requesterUName;
        const wasCreatedByMe = Boolean(
          u.createdBy && (u.createdBy === requesterId || u.createdBy.toLowerCase() === requesterUName)
        );
        return isSelf || wasCreatedByMe;
      });
    }
  }
  res.json({
    success: true,
    users: visibleUsers.map(sanitizeUser),
    total: visibleUsers.length
  });
});
app.post("/api/users", requireSessionRole(["super_admin", "dueno"], true), async (req, res) => {
  const { nombre, username, password, whatsapp, role } = req.body;
  const requester = req.currentUser;
  const isRequesterSuperAdmin = requester?.role === "super_admin";
  if (!nombre || !username || !password || !whatsapp) {
    return res.status(400).json({
      success: false,
      message: "Todos los campos son obligatorios: Nombre, Nombre de usuario, Contrase\xF1a y WhatsApp."
    });
  }
  const cleanUsername = String(username).trim().replace(/^@+/, "").toLowerCase().replace(/\s+/g, "");
  if (cleanUsername.length < 3) {
    return res.status(400).json({
      success: false,
      message: "El nombre de usuario debe tener al menos 3 caracteres."
    });
  }
  await hydrateAndSyncUsersWithSupabase();
  if (systemUsers.some((u) => u.username.toLowerCase() === cleanUsername)) {
    return res.status(400).json({
      success: false,
      message: `El nombre de usuario "${cleanUsername}" ya existe. Elige otro por favor.`
    });
  }
  const validRoles = ["super_admin", "dueno", "empleado"];
  let userRole = validRoles.includes(role) ? role : "empleado";
  if (!isRequesterSuperAdmin && userRole === "super_admin") {
    userRole = "empleado";
  }
  const creatorIdentifier = requester?.username || requester?.id || "nelson";
  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    nombre: String(nombre).trim(),
    username: cleanUsername,
    password: hashUserPassword(String(password).trim()),
    whatsapp: String(whatsapp).replace(/[^\d+]/g, ""),
    role: userRole,
    activo: true,
    createdBy: creatorIdentifier,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  systemUsers.push(newUser);
  savePersistedUsers();
  await autoSyncUserToSupabase(newUser, systemUsers).catch(
    (e) => recordSupabaseSyncState("user", newUser.id, false, e?.message)
  );
  res.status(201).json({
    success: true,
    message: `Usuario ${newUser.nombre} (@${newUser.username}) creado con contrase\xF1a cifrada y sincronizado con Supabase.`,
    user: sanitizeUser(newUser)
  });
});
app.put("/api/users/:id", requireSessionRole(["super_admin", "dueno"], true), async (req, res) => {
  const { id } = req.params;
  const userIdx = systemUsers.findIndex((u) => u.id === id);
  if (userIdx === -1) {
    return res.status(404).json({ success: false, message: "Usuario no encontrado." });
  }
  const targetUser = systemUsers[userIdx];
  const requester = req.currentUser;
  const isRequesterSuperAdmin = requester?.role === "super_admin";
  if (targetUser.role === "super_admin" && !isRequesterSuperAdmin) {
    return res.status(403).json({
      success: false,
      message: "No tienes permisos para modificar cuentas de Super Administrador."
    });
  }
  if (!isRequesterSuperAdmin && requester) {
    const isSelf = targetUser.id === requester.id || targetUser.username.toLowerCase() === requester.username.toLowerCase();
    const wasCreatedByMe = Boolean(
      targetUser.createdBy && (targetUser.createdBy === requester.id || targetUser.createdBy.toLowerCase() === requester.username.toLowerCase())
    );
    if (!isSelf && !wasCreatedByMe) {
      return res.status(403).json({
        success: false,
        message: "Solo puedes modificar tu propia cuenta o los usuarios creados por ti."
      });
    }
  }
  const { nombre, whatsapp, password, role, activo } = req.body;
  if (nombre) targetUser.nombre = String(nombre).trim();
  if (whatsapp) targetUser.whatsapp = String(whatsapp).replace(/[^\d+]/g, "");
  if (password && String(password).trim() && !isMaskedSecret2(password)) {
    targetUser.password = hashUserPassword(String(password).trim());
  }
  if (targetUser.username.toLowerCase() === "nelson") {
    targetUser.role = "super_admin";
    targetUser.activo = true;
  } else {
    if (role && ["super_admin", "dueno", "empleado"].includes(role)) {
      if (role === "super_admin" && !isRequesterSuperAdmin) {
      } else {
        targetUser.role = role;
      }
    }
    if (activo !== void 0) {
      targetUser.activo = Boolean(activo);
    }
  }
  savePersistedUsers();
  await autoSyncUserToSupabase(targetUser, systemUsers).catch(
    (e) => recordSupabaseSyncState("user", targetUser.id, false, e?.message)
  );
  res.json({
    success: true,
    message: `Usuario ${targetUser.nombre} actualizado y sincronizado con Supabase.`,
    user: sanitizeUser(targetUser)
  });
});
app.delete("/api/users/:id", requireSessionRole(["super_admin", "dueno"], true), async (req, res) => {
  const { id } = req.params;
  const targetUser = systemUsers.find((u) => u.id === id);
  if (!targetUser) {
    return res.status(404).json({ success: false, message: "Usuario no encontrado." });
  }
  const requester = req.currentUser;
  const isRequesterSuperAdmin = requester?.role === "super_admin";
  if (targetUser.username.toLowerCase() === "nelson" || targetUser.role === "super_admin") {
    return res.status(403).json({
      success: false,
      message: "No es posible eliminar al Super Administrador principal (nelson)."
    });
  }
  if (!isRequesterSuperAdmin && requester) {
    if (targetUser.id === requester.id || targetUser.username.toLowerCase() === requester.username.toLowerCase()) {
      return res.status(403).json({
        success: false,
        message: "No puedes eliminar tu propia cuenta de Due\xF1o."
      });
    }
    const wasCreatedByMe = Boolean(
      targetUser.createdBy && (targetUser.createdBy === requester.id || targetUser.createdBy.toLowerCase() === requester.username.toLowerCase())
    );
    if (!wasCreatedByMe) {
      return res.status(403).json({
        success: false,
        message: "Solo puedes eliminar los usuarios creados por ti."
      });
    }
  }
  systemUsers = systemUsers.filter((u) => u.id !== id);
  savePersistedUsers();
  await deleteUserFromSupabase(targetUser, systemUsers).catch(() => {
  });
  res.json({
    success: true,
    message: `Usuario @${targetUser.username} eliminado correctamente.`
  });
});
app.post("/api/ai/test-provider", async (req, res) => {
  const {
    provider,
    model,
    temperature,
    customInstructions,
    openaiApiKey,
    openaiBaseUrl,
    geminiApiKey,
    deepseekApiKey,
    deepseekBaseUrl
  } = req.body;
  const targetProvider = provider || appConfig.aiProvider?.provider || "gemini";
  const cleanModel = model && String(model).trim() ? normalizeAiModel(model) : targetProvider === "gemini" ? "gemini-3.5-flash-lite" : DEFAULT_OPENAI_MODEL;
  const existingOpenAiKey = appConfig.aiProvider?.openaiApiKey || "";
  const incomingOpenAiKey = openaiApiKey !== void 0 ? String(openaiApiKey).trim() : "";
  let resolvedOpenAiKey = !isMaskedSecret2(incomingOpenAiKey) ? incomingOpenAiKey : existingOpenAiKey;
  const existingGeminiKey = appConfig.aiProvider?.geminiApiKey || "";
  const incomingGeminiKey = geminiApiKey !== void 0 ? String(geminiApiKey).trim() : "";
  let resolvedGeminiKey = !isMaskedSecret2(incomingGeminiKey) ? incomingGeminiKey : existingGeminiKey;
  const existingDeepseekKey = appConfig.aiProvider?.deepseekApiKey || "";
  const incomingDeepseekKey = deepseekApiKey !== void 0 ? String(deepseekApiKey).trim() : "";
  let resolvedDeepseekKey = !isMaskedSecret2(incomingDeepseekKey) ? incomingDeepseekKey : existingDeepseekKey;
  if ((!resolvedOpenAiKey || isMaskedSecret2(resolvedOpenAiKey)) && appConfig.supabase?.url) {
    const remote = await loadFullSystemConfigFromSupabase(appConfig.supabase.url, appConfig.supabase.anonKey);
    if (remote?.ai_provider?.openaiApiKey && !isMaskedSecret2(remote.ai_provider.openaiApiKey)) {
      resolvedOpenAiKey = remote.ai_provider.openaiApiKey;
    }
    if ((!resolvedGeminiKey || isMaskedSecret2(resolvedGeminiKey)) && remote?.ai_provider?.geminiApiKey && !isMaskedSecret2(remote.ai_provider.geminiApiKey)) {
      resolvedGeminiKey = remote.ai_provider.geminiApiKey;
    }
    if ((!resolvedDeepseekKey || isMaskedSecret2(resolvedDeepseekKey)) && remote?.ai_provider?.deepseekApiKey && !isMaskedSecret2(remote.ai_provider.deepseekApiKey)) {
      resolvedDeepseekKey = remote.ai_provider.deepseekApiKey;
    }
  }
  appConfig.aiProvider = {
    ...appConfig.aiProvider,
    provider: targetProvider,
    model: cleanModel,
    temperature: temperature ?? appConfig.aiProvider?.temperature ?? 0.35,
    customInstructions: customInstructions ?? appConfig.aiProvider?.customInstructions ?? "",
    openaiApiKey: resolvedOpenAiKey,
    geminiApiKey: resolvedGeminiKey,
    deepseekApiKey: resolvedDeepseekKey,
    ...openaiBaseUrl !== void 0 ? { openaiBaseUrl: String(openaiBaseUrl).trim() } : {},
    ...deepseekBaseUrl !== void 0 ? { deepseekBaseUrl: String(deepseekBaseUrl).trim() } : {}
  };
  savePersistedConfig();
  if (targetProvider === "gemini" && !getActiveGeminiKey()) {
    return res.json({
      success: false,
      requestedProvider: "gemini",
      message: "Por favor ingresa tu API Key de Google Gemini para probar la conexi\xF3n."
    });
  }
  if (targetProvider === "openai" && !getActiveOpenAiKey()) {
    return res.json({
      success: false,
      requestedProvider: "openai",
      message: "Por favor ingresa tu API Key de OpenAI (sk-...) para probar la conexi\xF3n con OpenAI."
    });
  }
  try {
    const result = await generateTextWithConfiguredAI({
      prompt: "Responde \xFAnicamente: OK",
      systemInstruction: "Eres el motor de inteligencia artificial de Vendem\xE1 CRM para Todo Lapto.",
      allowFallback: false
    });
    res.json({
      success: true,
      providerUsed: result.providerUsed,
      modelUsed: result.modelUsed,
      reply: result.text.trim(),
      message: `Motor ${result.providerUsed.toUpperCase()} (${result.modelUsed}) conectado y verificado con \xE9xito: "${result.text.trim()}"`
    });
  } catch (err) {
    res.json({
      success: false,
      requestedProvider: targetProvider,
      message: `No se pudo conectar con ${targetProvider.toUpperCase()}: ${sanitizeSecretsInText(err.message)}`
    });
  }
});
app.get("/api/system/time-sync", async (req, res) => {
  const effective = getEffectiveCurrentDate();
  const rd = getDominicanTimeContext(effective, appConfig.holidayOverrides || []);
  res.json({
    success: true,
    serverTimestamp: effective.getTime(),
    effectiveTimestamp: effective.getTime(),
    timezone: "America/Santo_Domingo (UTC-4)",
    dominicanTime: rd
  });
});
app.post("/api/system/time-sync", async (req, res) => {
  await syncAuthoritativeDominicanTime().catch(() => {
  });
  const effective = getEffectiveCurrentDate();
  const rd = getDominicanTimeContext(effective, appConfig.holidayOverrides || []);
  res.json({
    success: true,
    serverTimestamp: effective.getTime(),
    effectiveTimestamp: effective.getTime(),
    timezone: "America/Santo_Domingo (UTC-4)",
    dominicanTime: rd
  });
});
app.get("/api/system/time-status", (req, res) => {
  const effective = getEffectiveCurrentDate();
  const rd = getDominicanTimeContext(effective, appConfig.holidayOverrides || []);
  res.json({
    success: true,
    serverTimestamp: effective.getTime(),
    effectiveTimestamp: effective.getTime(),
    timezone: "America/Santo_Domingo (UTC-4)",
    dominicanTime: rd
  });
});
app.post("/api/system/time-reset", async (req, res) => {
  await syncAuthoritativeDominicanTime().catch(() => {
  });
  const effective = getEffectiveCurrentDate();
  const rd = getDominicanTimeContext(effective, appConfig.holidayOverrides || []);
  res.json({
    success: true,
    message: "Reloj del servidor sincronizado con la hora oficial at\xF3mica de Rep\xFAblica Dominicana.",
    serverTimestamp: effective.getTime(),
    effectiveTimestamp: effective.getTime(),
    dominicanTime: rd
  });
});
app.get("/api/odoo/products", async (req, res) => {
  const refresh = req.query.refresh === "true";
  if (refresh || products.length === 0) {
    await syncOdooInventory();
  }
  res.json({
    success: true,
    lastSync: appConfig.odoo.lastSync,
    totalCount: products.length,
    vitrinaCount: products.filter((p) => (p.vitrinaStock || 0) > 0).length,
    almacenCount: products.filter((p) => (p.almacenStock || 0) > 0).length,
    products
  });
});
app.post("/api/odoo/test-connection", async (req, res) => {
  try {
    const locations = await callOdoo("object", "execute_kw", [
      appConfig.odoo.db,
      appConfig.odoo.uid,
      appConfig.odoo.apiKey,
      "stock.location",
      "search_read",
      [[["usage", "=", "internal"]]],
      { fields: ["id", "complete_name"], limit: 10 }
    ]);
    await syncOdooInventory();
    res.json({
      success: true,
      message: `Conexi\xF3n al servidor JSON-RPC exitosa. ${products.length} productos activos cargados en tiempo real.`,
      sampleLocations: locations
    });
  } catch (err) {
    res.json({
      success: false,
      message: `Error al conectar con el servidor: ${err.message}`
    });
  }
});
app.post("/api/evolution/test-connection", async (req, res) => {
  try {
    const url = `${appConfig.evolution.serverUrl}/instance/fetchInstances`;
    const response = await fetch(url, {
      headers: { apikey: appConfig.evolution.apiKey }
    });
    if (response.ok) {
      const data = await response.json();
      await syncEvolutionChats();
      res.json({
        success: true,
        message: `Conexi\xF3n a Evolution API exitosa (Instancia: ${appConfig.evolution.instance}). ${conversations.length} conversaciones sincronizadas.`,
        instances: (Array.isArray(data) ? data : []).map((i) => ({ name: i?.name, connectionStatus: i?.connectionStatus }))
      });
    } else {
      res.json({
        success: false,
        message: `Evolution API devolvi\xF3 estado HTTP ${response.status}`
      });
    }
  } catch (err) {
    res.json({
      success: false,
      message: `No se pudo conectar a Evolution API: ${err.message}`
    });
  }
});
var lastEvolutionConnectCallAt = 0;
app.get("/api/evolution/qrcode", async (req, res) => {
  if (!appConfig.evolution.serverUrl || /\.supabase\.co/i.test(appConfig.evolution.serverUrl)) {
    appConfig.evolution.serverUrl = process.env.EVOLUTION_SERVER_URL || "https://evolution-evolution-api.blrfh6.easypanel.host";
    appConfig.evolution.instance = appConfig.evolution.instance || process.env.EVOLUTION_INSTANCE || "todolapto";
    appConfig.evolution.apiKey = appConfig.evolution.apiKey || process.env.EVOLUTION_API_KEY || "";
  }
  const { serverUrl, instance, apiKey } = appConfig.evolution;
  const baseUrl = (serverUrl || "").replace(/\/$/, "");
  try {
    const stateRes = await fetch(`${baseUrl}/instance/connectionState/${instance}`, {
      headers: { apikey: apiKey },
      signal: AbortSignal.timeout(5e3)
    }).catch(() => null);
    const stateData = stateRes && stateRes.ok ? await stateRes.json().catch(() => null) : null;
    let currentState = stateData?.instance?.state || stateData?.state || "unknown";
    const forceConnect = req.query.forceConnect === "true";
    const shouldFetchMeta = forceConnect || currentState !== "open" || !evolutionQrCache.ownerJid || Date.now() - evolutionQrCache.lastMetaFetchAt > 15e3;
    let isDeviceRemoved = false;
    if (shouldFetchMeta) {
      evolutionQrCache.lastMetaFetchAt = Date.now();
      const instancesRes = await fetch(
        `${baseUrl}/instance/fetchInstances?instanceName=${encodeURIComponent(instance)}`,
        {
          headers: { apikey: apiKey },
          signal: AbortSignal.timeout(4500)
        }
      ).catch(() => null);
      if (instancesRes && instancesRes.ok) {
        const instancesData = await instancesRes.json().catch(() => []);
        const instRecord = Array.isArray(instancesData) ? instancesData.find((i) => i.name === instance || i.instanceName === instance) || instancesData[0] : null;
        if (instRecord) {
          isDeviceRemoved = isEvolutionInstanceLoggedOut(instRecord);
          if (instRecord.connectionStatus === "open" || currentState === "unknown" && instRecord.connectionStatus) {
            currentState = instRecord.connectionStatus;
          }
          if (isDeviceRemoved || currentState === "close") {
            evolutionQrCache.ownerJid = null;
            evolutionQrCache.profileName = null;
            evolutionQrCache.profilePicUrl = null;
            if (isDeviceRemoved) {
              currentState = "logged_out";
            }
          } else if (instRecord.ownerJid) {
            const persistedOwner = appConfig.evolution.lastConnectedOwnerJid || "";
            if (currentState === "open" && (instRecord.ownerJid !== evolutionQrCache.ownerJid || persistedOwner && persistedOwner !== instRecord.ownerJid)) {
              resetChatsForNewWhatsAppOwner(instRecord.ownerJid, instRecord.profileName, instance);
            } else {
              evolutionQrCache.ownerJid = instRecord.ownerJid;
            }
            evolutionQrCache.profileName = instRecord.profileName || evolutionQrCache.profileName;
            evolutionQrCache.profilePicUrl = instRecord.profilePicUrl || evolutionQrCache.profilePicUrl;
          } else {
            evolutionQrCache.ownerJid = null;
          }
        }
      }
    }
    const isConnected = !isDeviceRemoved && (currentState === "open" || Boolean(evolutionQrCache.ownerJid) && (currentState === "connecting" || currentState === "unknown"));
    if (isConnected) {
      consecutiveEvoDisconnects = 0;
      if (evolutionLastKnownState !== "open") {
        evolutionLastKnownState = "open";
        broadcastEvent("evolution_status", { connected: true, state: "open" });
      }
      appConfig.evolution.connected = true;
      evolutionQrCache.qrBase64 = null;
      evolutionQrCache.pairingCode = null;
      if (conversations.length === 0) {
        syncEvolutionChats().catch(() => {
        });
      }
      return res.json({
        success: true,
        instance,
        state: "open",
        connected: true,
        ownerJid: evolutionQrCache.ownerJid,
        profileName: evolutionQrCache.profileName,
        profilePicUrl: evolutionQrCache.profilePicUrl,
        qrBase64: null,
        pairingCode: null
      });
    }
    clearAllChatsOnWhatsAppDisconnect(currentState, currentState === "logged_out" || isDeviceRemoved);
    const sinceLastConnectCallMs = Date.now() - lastEvolutionConnectCallAt;
    const qrExpiredOrMissing = !evolutionQrCache.qrBase64 || Date.now() - evolutionQrCache.generatedAt > 2e4;
    const shouldRequestNewQr = forceConnect && currentState !== "open" && qrExpiredOrMissing && sinceLastConnectCallMs > 3e3;
    if (shouldRequestNewQr) {
      lastEvolutionConnectCallAt = Date.now();
      const connectRes = await fetch(`${baseUrl}/instance/connect/${instance}`, {
        headers: { apikey: apiKey },
        signal: AbortSignal.timeout(7e3)
      }).catch(() => null);
      if (connectRes && connectRes.ok) {
        const connectData = await connectRes.json().catch(() => ({}));
        if (connectData?.instance?.state === "open" || connectData?.state === "open") {
          evolutionLastKnownState = "open";
          appConfig.evolution.connected = true;
          evolutionQrCache.qrBase64 = null;
          return res.json({
            success: true,
            instance,
            state: "open",
            connected: true,
            ownerJid: evolutionQrCache.ownerJid,
            profileName: evolutionQrCache.profileName,
            profilePicUrl: evolutionQrCache.profilePicUrl,
            qrBase64: null,
            pairingCode: null
          });
        }
        const newQr = connectData?.base64 || connectData?.qrcode?.base64 || null;
        const newPairing = connectData?.pairingCode || connectData?.code || null;
        if (newQr) {
          evolutionQrCache.qrBase64 = newQr;
          evolutionQrCache.pairingCode = newPairing;
          evolutionQrCache.generatedAt = Date.now();
        }
      }
    }
    res.json({
      success: true,
      instance,
      state: currentState,
      connected: false,
      ownerJid: evolutionQrCache.ownerJid,
      profileName: evolutionQrCache.profileName,
      profilePicUrl: evolutionQrCache.profilePicUrl,
      qrBase64: evolutionQrCache.qrBase64,
      pairingCode: evolutionQrCache.pairingCode
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: `Error al consultar estado/QR de Evolution API: ${err.message}`
    });
  }
});
app.post("/api/evolution/logout", async (req, res) => {
  const { serverUrl, instance, apiKey } = appConfig.evolution;
  const baseUrl = (serverUrl || "").replace(/\/$/, "");
  try {
    evolutionQrCache.qrBase64 = null;
    evolutionQrCache.pairingCode = null;
    evolutionQrCache.generatedAt = 0;
    clearAllChatsOnWhatsAppDisconnect("close", true);
    await fetch(`${baseUrl}/instance/logout/${instance}`, {
      method: "DELETE",
      headers: { apikey: apiKey },
      signal: AbortSignal.timeout(6e3)
    }).catch(() => null);
    await fetch(`${baseUrl}/instance/delete/${instance}`, {
      method: "DELETE",
      headers: { apikey: apiKey },
      signal: AbortSignal.timeout(6e3)
    }).catch(() => null);
    await new Promise((r) => setTimeout(r, 1500));
    const createPayload = JSON.stringify({
      instanceName: instance,
      token: apiKey,
      integration: "WHATSAPP-BAILEYS",
      qrcode: true,
      syncFullHistory: false,
      groupsIgnore: true
    });
    let createRes = await fetch(`${baseUrl}/instance/create`, {
      method: "POST",
      headers: { apikey: apiKey, "Content-Type": "application/json" },
      body: createPayload,
      signal: AbortSignal.timeout(8e3)
    }).catch(() => null);
    if (process.env.EVOLUTION_GLOBAL_API_KEY && (!createRes || createRes.status === 401 || createRes.status === 403)) {
      const globalKey = process.env.EVOLUTION_GLOBAL_API_KEY || "";
      createRes = await fetch(`${baseUrl}/instance/create`, {
        method: "POST",
        headers: { apikey: globalKey, "Content-Type": "application/json" },
        body: createPayload,
        signal: AbortSignal.timeout(8e3)
      }).catch(() => null);
    }
    if (createRes && createRes.ok) {
      const createData = await createRes.json().catch(() => ({}));
      const createdQr = createData?.qrcode?.base64 || createData?.base64 || null;
      const createdPairing = createData?.qrcode?.pairingCode || createData?.pairingCode || null;
      if (createdQr) {
        evolutionQrCache.qrBase64 = createdQr;
        evolutionQrCache.pairingCode = createdPairing;
        evolutionQrCache.generatedAt = Date.now();
        lastEvolutionConnectCallAt = Date.now();
      }
    }
    ensureEvolutionWebhookRegistered().catch(() => {
    });
    if (!evolutionQrCache.qrBase64) {
      await new Promise((r) => setTimeout(r, 1500));
      lastEvolutionConnectCallAt = Date.now();
      const connectRes = await fetch(`${baseUrl}/instance/connect/${instance}`, {
        headers: { apikey: apiKey },
        signal: AbortSignal.timeout(7e3)
      }).catch(() => null);
      const connectData = connectRes && connectRes.ok ? await connectRes.json().catch(() => ({})) : {};
      const newQr = connectData?.base64 || connectData?.qrcode?.base64 || null;
      const newPairing = connectData?.pairingCode || null;
      if (newQr) {
        evolutionQrCache.qrBase64 = newQr;
        evolutionQrCache.pairingCode = newPairing;
        evolutionQrCache.generatedAt = Date.now();
      }
    }
    res.json({
      success: true,
      state: "connecting",
      connected: false,
      qrBase64: evolutionQrCache.qrBase64,
      pairingCode: evolutionQrCache.pairingCode,
      message: "Sesi\xF3n reiniciada limpiamente. Escanea el nuevo c\xF3digo QR con WhatsApp."
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: `Error al desvincular instancia: ${err.message}`
    });
  }
});
app.post("/api/evolution/restart", async (req, res) => {
  const { serverUrl, instance, apiKey } = appConfig.evolution;
  const baseUrl = (serverUrl || "").replace(/\/$/, "");
  try {
    ensureEvolutionWebhookRegistered().catch(() => {
    });
    const stateRes = await fetch(`${baseUrl}/instance/connectionState/${instance}`, {
      headers: { apikey: apiKey },
      signal: AbortSignal.timeout(4e3)
    }).catch(() => null);
    const stateData = stateRes && stateRes.ok ? await stateRes.json().catch(() => null) : null;
    const liveState = stateData?.instance?.state || stateData?.state || "unknown";
    if (liveState === "open" || Boolean(evolutionQrCache.ownerJid)) {
      lastEvolutionChatsSync = 0;
      await syncEvolutionChats(true).catch(() => {
      });
      return res.json({
        success: true,
        state: "open",
        connected: true,
        qrBase64: null,
        pairingCode: null,
        message: `La instancia "${instance}" reporta estado 'open' y los chats fueron sincronizados. Si los mensajes de WhatsApp no entran, usa "Cambiar WhatsApp / Generar QR" para renovar el socket.`
      });
    }
    evolutionQrCache.qrBase64 = null;
    evolutionQrCache.generatedAt = 0;
    lastEvolutionConnectCallAt = Date.now();
    const r = await fetch(`${baseUrl}/instance/connect/${instance}`, {
      headers: { apikey: apiKey },
      signal: AbortSignal.timeout(1e4)
    });
    let data = {};
    try {
      data = await r.json();
    } catch {
    }
    const newQr = data?.base64 || data?.qrcode?.base64 || null;
    const newPairing = data?.pairingCode || data?.code || null;
    if (newQr) {
      evolutionQrCache.qrBase64 = newQr;
      evolutionQrCache.pairingCode = newPairing;
      evolutionQrCache.generatedAt = Date.now();
      broadcastEvent("evolution_qr", {
        qrBase64: newQr,
        pairingCode: newPairing,
        state: "connecting",
        connected: false
      });
    }
    res.json({
      success: r.ok,
      qrBase64: evolutionQrCache.qrBase64,
      pairingCode: evolutionQrCache.pairingCode,
      message: r.ok ? `Instancia "${instance}" reconectada.${newQr ? " C\xF3digo QR actualizado." : ""}` : `Evolution API devolvi\xF3 estado ${r.status} al reconectar.`
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: `No se pudo reiniciar instancia: ${err.message}`
    });
  }
});
app.get("/api/evolution/media/:messageId", async (req, res) => {
  const { messageId } = req.params;
  const isVideo = req.query.video === "true";
  const media = await fetchMediaBase64FromEvolution(messageId, isVideo);
  if (!media) {
    return res.status(404).json({ success: false, message: "Media no disponible en Evolution API" });
  }
  res.setHeader("Content-Type", media.mimetype);
  res.setHeader("Content-Length", media.buffer.length);
  res.setHeader("Content-Security-Policy", "sandbox; default-src 'none'");
  res.setHeader("Cache-Control", "private, max-age=86400");
  res.send(media.buffer);
});
function findConversationByAnyId(sessionId) {
  const exact = conversations.find((c) => c.sessionId === sessionId);
  if (exact) return exact;
  const cleanDigits = sessionId.replace(/\D/g, "");
  return conversations.find(
    (c) => relatedJidsBySession.get(c.sessionId)?.has(sessionId) || cleanDigits.length >= 10 && c.customerPhone === cleanDigits
  );
}
var lastChatMessagesFetchBySession = /* @__PURE__ */ new Map();
app.get("/api/conversations", async (req, res) => {
  recordFrontendHeartbeat();
  const forceRefresh = req.query.refresh === "true";
  const now = Date.now();
  if (forceRefresh) {
    lastChatMessagesFetchBySession.clear();
    lastEvolutionChatsSync = 0;
    await syncEvolutionChats(true).catch(() => {
    });
  } else if (conversations.length === 0 || now - lastEvolutionChatsSync > 15e3) {
    const pending = syncEvolutionChats(conversations.length === 0).catch(() => []);
    if (conversations.length === 0) await pending;
  }
  if (evolutionLastKnownState === "logged_out" || evolutionLastKnownState === "close" && !evolutionQrCache.ownerJid) {
    return res.json({ success: true, conversations: [] });
  }
  const ownPhone = (evolutionQrCache.ownerJid || "").replace(/@.*$/, "").replace(/\D/g, "");
  if (ownPhone) {
    conversations = conversations.filter(
      (c) => c.customerPhone !== ownPhone && c.sessionId !== `${ownPhone}@s.whatsapp.net`
    );
  }
  for (const conv of conversations) {
    if (conv.customerPhone) {
      const match = findOdooPartnerByPhone(conv.customerPhone);
      if (match) {
        conv.odooPartnerId = match.id;
        conv.isOdooClient = true;
      }
    }
  }
  res.json({ success: true, conversations });
});
app.get("/api/conversations/:sessionId/messages", async (req, res) => {
  recordFrontendHeartbeat();
  try {
    const rawSessionId = req.params.sessionId || req.query.sessionId || "";
    const sessionId = decodeURIComponent(rawSessionId).trim();
    if (!sessionId || sessionId === "undefined" || sessionId === "null") {
      return res.json({ success: true, sessionId: "", messages: [] });
    }
    const conv = findConversationByAnyId(sessionId);
    if (conv) conv.unreadCount = 0;
    const forceRefresh = req.query.refresh === "true";
    const canonicalKey = conv?.sessionId || sessionId;
    const now = Date.now();
    const lastFetchedAt = lastChatMessagesFetchBySession.get(canonicalKey) || 0;
    if (conv && conv.messages && conv.messages.length > 0 && conv.messagesLoaded && !forceRefresh && now - lastFetchedAt < 3e3) {
      return res.json({
        success: true,
        sessionId: conv.sessionId,
        customerName: conv.customerName,
        customerPhone: conv.customerPhone,
        messages: conv.messages
      });
    }
    const messages = await loadEvolutionMessagesForChat(sessionId);
    lastChatMessagesFetchBySession.set(canonicalKey, Date.now());
    res.json({
      success: true,
      sessionId: conv?.sessionId || sessionId,
      customerName: conv?.customerName,
      customerPhone: conv?.customerPhone,
      messages: messages || []
    });
  } catch (err) {
    console.log("[Load Messages Notice]:", err.message);
    res.json({
      success: false,
      message: err.message,
      sessionId: req.params.sessionId,
      messages: []
    });
  }
});
app.get("/api/messages", async (req, res) => {
  recordFrontendHeartbeat();
  try {
    const sessionId = (req.query.sessionId || "").trim();
    if (!sessionId || sessionId === "undefined" || sessionId === "null") {
      return res.json({ success: true, sessionId: "", messages: [] });
    }
    const messages = await loadEvolutionMessagesForChat(sessionId);
    const conv = findConversationByAnyId(sessionId);
    if (conv) conv.unreadCount = 0;
    res.json({
      success: true,
      sessionId: conv?.sessionId || sessionId,
      customerName: conv?.customerName,
      customerPhone: conv?.customerPhone,
      messages: messages || []
    });
  } catch (err) {
    res.json({ success: false, message: err.message, messages: [] });
  }
});
app.post("/api/conversations/:sessionId/toggle-ai", async (req, res) => {
  const { sessionId } = req.params;
  const conv = findConversationByAnyId(sessionId);
  if (!conv) {
    return res.status(404).json({ success: false, message: "Conversaci\xF3n no encontrada" });
  }
  const { enabled } = req.body;
  conv.aiEnabled = enabled !== void 0 ? Boolean(enabled) : !conv.aiEnabled;
  aiEnabledBySession.set(conv.sessionId, conv.aiEnabled);
  if (conv.customerPhone) {
    aiEnabledBySession.set(conv.customerPhone, conv.aiEnabled);
    aiEnabledBySession.set(`${conv.customerPhone}@s.whatsapp.net`, conv.aiEnabled);
  }
  const related = relatedJidsBySession.get(conv.sessionId);
  if (related) {
    for (const r of related) {
      aiEnabledBySession.set(r, conv.aiEnabled);
      const rClean = r.replace(/@.*$/, "").replace(/\D/g, "");
      if (rClean) aiEnabledBySession.set(rClean, conv.aiEnabled);
      const relConv = conversations.find((c) => c.sessionId === r);
      if (relConv) relConv.aiEnabled = conv.aiEnabled;
    }
  }
  const contactKeys = getConversationContactKeys(conv);
  for (const k of contactKeys) {
    aiEnabledBySession.set(k, conv.aiEnabled);
  }
  const lead = customers.find((c) => c.phone === conv.customerPhone || c.lidJid === conv.sessionId);
  if (lead) lead.aiEnabled = conv.aiEnabled;
  savePersistedConversations();
  await syncChatAiEnabledToSupabase(
    conv.customerPhone,
    conv.sessionId,
    conv.customerName,
    conv.aiEnabled,
    appConfig.supabase?.url,
    appConfig.supabase?.anonKey
  ).catch(() => {
  });
  if (!conv.aiEnabled) {
    const keys = getConversationContactKeys(conv);
    persistentJobQueue = persistentJobQueue.filter((j) => {
      const match = keys.some((k) => j.conversationId === k || j.customerPhone === k);
      return !match;
    });
    savePersistentJobQueue();
    releaseBotLock(conv);
  }
  broadcastEvent("chat_ai_toggled", {
    sessionId: conv.sessionId,
    customerPhone: conv.customerPhone,
    aiEnabled: conv.aiEnabled
  });
  broadcastEvent("conversations_update", { count: conversations.length });
  res.json({
    success: true,
    aiEnabled: conv.aiEnabled,
    message: conv.aiEnabled ? "IA activada en este chat" : "IA pausada. Un agente humano puede intervenir libremente."
  });
});
app.post("/api/conversations/:sessionId/send", async (req, res) => {
  const { sessionId } = req.params;
  const conv = findConversationByAnyId(sessionId);
  if (!conv) {
    return res.status(404).json({ success: false, message: "Conversaci\xF3n no encontrada" });
  }
  const { content, quotedMessage, clientId } = req.body || {};
  if (typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ success: false, message: "Contenido requerido" });
  }
  const localId = typeof clientId === "string" && /^msg-[\w-]{5,60}$/.test(clientId) ? clientId : `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const already = conv.messages.find((m) => m.clientId === localId);
  if (already) return res.json({ success: true, message: already });
  const newMsg = {
    id: localId,
    clientId: localId,
    sender: "agent",
    type: "text",
    content,
    quotedMessage,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    status: "sending"
  };
  recordLocalMessage(conv.sessionId, newMsg, conv.customerPhone);
  conv.messages.push(newMsg);
  conv.lastTimestamp = newMsg.timestamp;
  conv.lastMessagePreview = content;
  conv.lastMessageType = "text";
  broadcastEvent("new_message", { sessionId: conv.sessionId, message: newMsg });
  res.json({ success: true, message: newMsg });
  broadcastEvent("conversations_update", { count: conversations.length });
  sendEvolutionMessageToConversation(conv, content, 0, true, quotedMessage).then((r) => {
    if (r.ok && r.messageId) {
      newMsg.evolutionMessageId = r.messageId;
      newMsg.id = `evo-${r.messageId}`;
      markMessageIdProcessed(r.messageId, getConversationContactKeys(conv));
    }
    newMsg.status = r.ok ? "sent" : "failed";
  }).catch(() => {
    newMsg.status = "failed";
  }).finally(() => broadcastEvent("message_updated", { sessionId: conv.sessionId, message: newMsg }));
});
app.post("/api/conversations/:sessionId/send-product", async (req, res) => {
  const { sessionId } = req.params;
  const conv = findConversationByAnyId(sessionId);
  if (!conv) {
    return res.status(404).json({ success: false, message: "Conversaci\xF3n no encontrada" });
  }
  const { productId } = req.body;
  const product = products.find((p) => p.id === Number(productId) || p.variantId === Number(productId));
  if (!product) {
    return res.status(404).json({ success: false, message: "Producto no encontrado en el inventario" });
  }
  const caption = `\u{1F4BB} *${product.name}*
\u{1F4B0} *Precio:* RD$${product.list_price.toLocaleString()}
\u{1F4E6} *Disponibilidad:* ${product.virtual_available} unidad(es)${product.vitrinaStock ? ` (${product.vitrinaStock} en Vitrina)` : ""}
\u{1F3F7}\uFE0F *Condici\xF3n:* ${product.conditionDetail || product.condition || "Reacondicionado Clase A"}
\u{1F517} https://todolapto.com.do${product.website_url || ""}${product.description_sale ? `

\u{1F4CB} ${product.description_sale}` : ""}

*\xBFDeseas que te lo aparte ahora mismo?* \u{1F6D2}`;
  const target = conv.customerPhone.startsWith("18") ? conv.customerPhone : conv.sessionId;
  let sentMediaOk = false;
  let imgDataUri;
  try {
    const imgUrl = `https://todolapto.com.do/web/image/product.template/${product.id}/image_512`;
    const imgRes = await fetch(imgUrl);
    if (imgRes.ok) {
      const contentType = imgRes.headers.get("content-type") || "image/jpeg";
      const arrBuf = await imgRes.arrayBuffer();
      const base64 = Buffer.from(arrBuf).toString("base64");
      imgDataUri = `data:${contentType};base64,${base64}`;
      sentMediaOk = await sendEvolutionMedia(
        target,
        "image",
        contentType,
        base64,
        caption,
        `${product.name.replace(/[^a-zA-Z0-9_-]/g, "_")}.jpg`
      );
    }
  } catch {
  }
  const newMsg = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sender: "agent",
    type: imgDataUri ? "image" : "text",
    content: caption,
    mediaUrl: imgDataUri || product.image_url,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    status: "sent"
  };
  recordLocalMessage(conv.sessionId, newMsg, conv.customerPhone);
  conv.messages.push(newMsg);
  conv.lastTimestamp = newMsg.timestamp;
  conv.lastMessagePreview = `\u{1F4F7} ${product.name} (RD$${product.list_price.toLocaleString()})`;
  conv.lastMessageType = newMsg.type;
  broadcastEvent("new_message", { sessionId: conv.sessionId, message: newMsg });
  res.json({ success: true, message: newMsg, sentWithPhoto: sentMediaOk });
  if (!sentMediaOk) {
    sendEvolutionMessageToConversation(conv, caption, 400, true).catch(() => {
    });
  }
});
app.post("/api/conversations/:sessionId/send-media", async (req, res) => {
  const { sessionId } = req.params;
  const conv = findConversationByAnyId(sessionId);
  if (!conv) {
    return res.status(404).json({ success: false, message: "Conversaci\xF3n no encontrada" });
  }
  const { mediaType, mimeType, base64Data, caption, fileName } = req.body;
  if (!base64Data) {
    return res.status(400).json({ success: false, message: "Archivo multimedia requerido" });
  }
  const target = conv.customerPhone.startsWith("18") ? conv.customerPhone : conv.sessionId;
  let sentOk = false;
  if (mediaType === "audio") {
    sentOk = await sendEvolutionAudio(target, base64Data);
  } else {
    sentOk = await sendEvolutionMedia(
      target,
      mediaType === "video" ? "video" : mediaType === "document" ? "document" : "image",
      mimeType || "image/jpeg",
      base64Data,
      caption,
      fileName
    );
  }
  const dataUri = base64Data.startsWith("data:") ? base64Data : `data:${mimeType || "application/octet-stream"};base64,${base64Data}`;
  const newMsg = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sender: "agent",
    type: mediaType === "audio" ? "audio" : mediaType === "video" ? "video" : mediaType === "document" ? "document" : "image",
    content: caption || (mediaType === "audio" ? "\u{1F3A4} Nota de voz enviada" : mediaType === "video" ? "\u{1F3A5} Video enviado" : "\u{1F4F7} Imagen enviada"),
    mediaUrl: dataUri,
    mediaMimeType: mimeType,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    status: sentOk ? "sent" : "failed"
  };
  recordLocalMessage(conv.sessionId, newMsg, conv.customerPhone);
  conv.messages.push(newMsg);
  conv.lastTimestamp = newMsg.timestamp;
  conv.lastMessagePreview = newMsg.content;
  conv.lastMessageType = newMsg.type;
  broadcastEvent("new_message", { sessionId: conv.sessionId, message: newMsg });
  res.json({ success: true, message: newMsg, sentToWhatsApp: sentOk });
});
app.post("/api/ai/transcribe-audio", async (req, res) => {
  const { messageId, sessionId } = req.body;
  if (!messageId) {
    return res.status(400).json({ success: false, message: "messageId requerido" });
  }
  try {
    const media = await fetchMediaBase64FromEvolution(messageId, false, sessionId);
    if (!media) {
      return res.status(404).json({ success: false, message: "No se pudo descargar el audio desde Evolution API" });
    }
    const transcript = await transcribeAudioWithOpenAI(media.base64, media.mimetype) || "[Audio sin voz detectable]";
    transcriptionsByMsgId.set(messageId, transcript);
    if (sessionId) {
      const conv = conversations.find((c) => c.sessionId === sessionId);
      const msg = conv?.messages.find((m) => m.evolutionMessageId === messageId);
      if (conv && msg) {
        msg.transcription = transcript;
        msg.content = `\u{1F3A4} "${transcript}"`;
        conv.lastMessagePreview = `\u{1F3A4} "${transcript}"`;
        broadcastEvent("message_updated", { sessionId: conv.sessionId, message: msg });
      }
    }
    res.json({ success: true, transcription: transcript });
  } catch (err) {
    res.status(500).json({ success: false, message: err?.message || "Error al transcribir audio con OpenAI" });
  }
});
app.post("/api/ai/analyze-media", async (req, res) => {
  const { messageId, sessionId } = req.body;
  if (!messageId) {
    return res.status(400).json({ success: false, message: "messageId requerido" });
  }
  try {
    const media = await fetchMediaBase64FromEvolution(messageId, false, sessionId);
    if (!media) {
      return res.status(404).json({ success: false, message: "No se pudo descargar la imagen desde Evolution API" });
    }
    const analysis = await analyzeImageWithOpenAI(
      media.base64,
      media.mimetype,
      `Analiza esta imagen enviada por un cliente a Todo Lapto (Rep\xFAblica Dominicana).
Indica en espa\xF1ol de forma concisa (m\xE1ximo 3 l\xEDneas):
1. \xBFEs un comprobante de pago bancario (monto, banco, referencia), un producto/laptop (marca, modelo), o un equipo para reparaci\xF3n?
2. Recomendaci\xF3n de acci\xF3n inmediata para el vendedor.`
    );
    aiAnalysisByMsgId.set(messageId, analysis);
    if (sessionId) {
      const conv = conversations.find((c) => c.sessionId === sessionId);
      const msg = conv?.messages.find((m) => m.evolutionMessageId === messageId);
      if (conv && msg) {
        msg.aiAnalysis = analysis;
        broadcastEvent("message_updated", { sessionId: conv.sessionId, message: msg });
      }
    }
    res.json({ success: true, analysis });
  } catch (err) {
    const cleanErr = formatCleanAiError(err);
    res.status(500).json({ success: false, message: cleanErr.summary });
  }
});
app.get("/api/odoo/customers", async (req, res) => {
  const forceRefresh = req.query.refresh === "true";
  const query = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
  const odooList = await syncOdooCustomers(forceRefresh);
  let filtered = odooList;
  if (query) {
    filtered = odooList.filter(
      (c) => (c.name || "").toLowerCase().includes(query) || (c.phone || "").includes(query) || (c.mobile || "").includes(query) || (c.email || "").toLowerCase().includes(query) || String(c.id).includes(query)
    );
  }
  res.json({
    success: true,
    total: filtered.length,
    customers: filtered.slice(0, 200),
    lastSync: new Date(lastOdooCustomersSync).toISOString()
  });
});
app.get("/api/customers", async (req, res) => {
  if (odooCustomersCache.length === 0) {
    await syncOdooCustomers();
  }
  const odooLeads = odooCustomersCache.map((p) => {
    const rawPhone = p.phone || p.mobile || "";
    const cleanPhone = normalizePhoneDigits(rawPhone);
    const stdPhone = cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone;
    return {
      id: `odoo-${p.id}`,
      name: p.name || "Cliente Odoo",
      phone: stdPhone,
      odooPartnerId: p.id,
      isOdooClient: true,
      address: [p.street, p.city].filter(Boolean).join(", ") || void 0,
      zone: "santo_domingo",
      aiEnabled: true,
      totalSpent: 0,
      ordersCount: p.sale_order_count || 0,
      detectedInterests: ["Cliente Odoo ERP"],
      objectionsRecorded: [],
      notes: p.email ? `Email: ${p.email}` : void 0,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      lastInteraction: (/* @__PURE__ */ new Date()).toISOString()
    };
  });
  const unifiedCustomers = [...customers];
  const seenPhones = new Set(
    customers.map((c) => normalizePhoneDigits(c.phone).slice(-10)).filter(Boolean)
  );
  for (const ol of odooLeads) {
    const phoneKey = ol.phone ? ol.phone.slice(-10) : "";
    if (phoneKey && seenPhones.has(phoneKey)) {
      continue;
    }
    if (phoneKey) seenPhones.add(phoneKey);
    unifiedCustomers.push(ol);
  }
  res.json({
    success: true,
    total: unifiedCustomers.length,
    customers: unifiedCustomers,
    odooCount: odooCustomersCache.length
  });
});
app.post("/api/customers", async (req, res) => {
  const { name, phone, address, zone, notes } = req.body;
  const cleanPhone = normalizePhoneDigits(phone || "");
  if (!cleanPhone || cleanPhone.length < 10) {
    return res.status(400).json({
      success: false,
      message: "Se requiere un n\xFAmero de tel\xE9fono v\xE1lido (m\xEDnimo 10 d\xEDgitos) para registrar el cliente."
    });
  }
  const standardizedPhone = cleanPhone.length === 10 ? "1" + cleanPhone : cleanPhone;
  let odooPartnerId;
  let isNewOdoo = true;
  try {
    const odooRes = await findOrCreateOdooCustomerByPhone(standardizedPhone, name || "Cliente WhatsApp");
    if (odooRes?.id) {
      odooPartnerId = odooRes.id;
      isNewOdoo = odooRes.isNew;
    }
  } catch (err) {
    console.warn("Odoo partner creation check warning:", err.message);
  }
  const newCustomer = {
    id: `lead-${Date.now()}`,
    name: name || "Cliente WhatsApp",
    phone: standardizedPhone,
    odooPartnerId,
    isOdooClient: true,
    address,
    zone: zone || "santo_domingo",
    aiEnabled: true,
    totalSpent: 0,
    ordersCount: 0,
    detectedInterests: [],
    objectionsRecorded: [],
    notes,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    lastInteraction: (/* @__PURE__ */ new Date()).toISOString()
  };
  customers.unshift(newCustomer);
  if (appConfig.supabase?.autoSync !== false) {
    autoSyncCustomerToSupabase(newCustomer).catch(() => {
    });
  }
  res.json({
    success: true,
    customer: newCustomer,
    reusedExistingOdoo: !isNewOdoo,
    message: isNewOdoo ? "Cliente creado exitosamente" : "Cliente ya exist\xEDa en el registro y fue vinculado"
  });
});
app.get("/api/orders", (req, res) => {
  res.json({ success: true, orders: salesOrders });
});
app.post("/api/orders", async (req, res) => {
  const { clientName, clientPhone, productsSummary, productId, price, paymentMethod, address, notes } = req.body;
  const cleanPhone = normalizePhoneDigits(clientPhone || "");
  if (!cleanPhone || cleanPhone.length < 10) {
    return res.status(400).json({
      success: false,
      message: "Se requiere un n\xFAmero de tel\xE9fono v\xE1lido (m\xEDnimo 10 d\xEDgitos) para registrar un pedido o cotizaci\xF3n."
    });
  }
  const stdPhone = cleanPhone.length === 10 ? "1" + cleanPhone : cleanPhone;
  let odooOrderId;
  try {
    const partnerRes = await findOrCreateOdooCustomerByPhone(stdPhone, clientName || "Cliente WhatsApp");
    const partnerId = partnerRes?.id;
    if (partnerId) {
      const orderRes = await callOdoo("object", "execute_kw", [
        appConfig.odoo.db,
        appConfig.odoo.uid,
        appConfig.odoo.apiKey,
        "sale.order",
        "create",
        [
          {
            partner_id: partnerId,
            origin: `WhatsApp - ${paymentMethod === "contra_entrega" ? "Contra Entrega" : "Transferencia"}`,
            note: `<p>WhatsApp CRM | Cliente: ${clientName} | Tel: ${stdPhone} | Direcci\xF3n: ${address}</p>`,
            order_line: [
              [
                0,
                0,
                {
                  product_id: productId || products[0]?.variantId || 1042,
                  product_uom_qty: 1,
                  price_unit: parseFloat(price) || 18500,
                  name: productsSummary || "Producto Todo Lapto"
                }
              ]
            ]
          }
        ]
      ]);
      if (typeof orderRes === "number") {
        odooOrderId = orderRes;
      }
    }
  } catch (err) {
    console.warn("Odoo sale.order create fallback:", err.message);
  }
  const newOrder = {
    id: `PED-${Date.now()}`,
    odooOrderId,
    clientName,
    clientPhone: stdPhone,
    products: productsSummary,
    productId,
    totalAmount: parseFloat(price) || 0,
    paymentMethod: paymentMethod || "contra_entrega",
    status: paymentMethod === "contra_entrega" ? "aprobado" : "pendiente",
    address,
    deliveryNotes: notes,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  salesOrders.unshift(newOrder);
  if (appConfig.supabase?.autoSync !== false) {
    autoSyncOrderToSupabase(newOrder).catch(() => {
    });
  }
  const teamText = `\u{1F514} *\u{1F69A} NUEVO PEDIDO ${newOrder.paymentMethod.toUpperCase()}*

\u{1F464} Cliente: ${clientName}
\u{1F4F1} Tel\xE9fono: ${stdPhone}
\u{1F4CD} Direcci\xF3n: ${address}
\u{1F4E6} Producto: ${productsSummary}
\u{1F4B0} Monto: RD$${newOrder.totalAmount.toLocaleString()}
\u{1F9FE} Ref Pedido: #${odooOrderId || "LOCAL"}
\u{1F550} Fecha: ${(/* @__PURE__ */ new Date()).toLocaleTimeString("es-DO")}`;
  sendEvolutionMessage(appConfig.evolution.teamPhone, teamText).catch((e) => console.error(e));
  const sendWhatsAppNotification = req.body.sendWhatsAppNotification !== false;
  if (sendWhatsAppNotification && stdPhone && stdPhone.length >= 10) {
    const isContraEntrega = newOrder.paymentMethod === "contra_entrega";
    const rdTime = getDominicanTimeContext();
    const scheduleNotice = !rdTime.isOpen ? `
\u23F0 *Aviso de Despacho:* Actualmente nos encontramos fuera de horario laboral (${rdTime.statusDetail}). Tu equipo queda reservado con prioridad y la entrega ser\xE1 coordinada tan pronto iniciemos labores: ${rdTime.nextOpeningStr}.
` : "";
    const clientConfirmationText = `\u{1F389} *\xA1Hola ${clientName}! Tu orden ha sido registrada exitosamente en Todo Lapto.* \u{1F4E6}

\u{1F9FE} *No. de Cotizaci\xF3n / Pedido:* ${odooOrderId ? `#${odooOrderId}` : newOrder.id}
\u{1F4BB} *Producto:* ${productsSummary}
\u{1F4B0} *Monto Total:* RD$${newOrder.totalAmount.toLocaleString()}
\u{1F69A} *Modalidad:* ${isContraEntrega ? "Pago Contra Entrega (Pagas al recibir en efectivo o transferencia)" : "Transferencia Bancaria"}
\u{1F4CD} *Direcci\xF3n de Entrega:* ${address}
` + (notes ? `\u{1F4DD} *Notas de entrega:* ${notes}
` : "") + scheduleNotice + `
\u{1F6E1}\uFE0F *Garant\xEDa Todo Lapto:* 6 meses de garant\xEDa certificada por escrito con checklist t\xE9cnico de 25 puntos y cargador original.
` + (isContraEntrega ? `\u{1F4DE} Nuestro equipo de log\xEDstica se pondr\xE1 en contacto contigo para coordinar la hora de entrega.` : `\u{1F3E6} *Cuentas Oficiales para Transferir:*
\u2022 Banreservas Corriente: 9603638702 (Todo Lapto SRL)
\u2022 Banco Popular Ahorros: 852768712 (Dorys Viola)
\u2022 BHD Ahorros: 2923412015
Por favor env\xEDanos la foto del comprobante bancario por aqu\xED para despachar tu equipo de inmediato.`) + `

\xA1Muchas gracias por elegirnos! \xBFTienes alguna pregunta o requerimiento adicional? \u{1F60A}`;
    sendEvolutionMessage(stdPhone, clientConfirmationText).catch(
      (e) => console.warn("[Customer WhatsApp Order Confirmation Warning]:", e.message)
    );
    const targetConv = conversations.find(
      (c) => c.customerPhone && c.customerPhone.includes(stdPhone.slice(-10)) || c.customerPhone && stdPhone.includes(c.customerPhone.slice(-10))
    );
    if (targetConv) {
      const confirmationMsg = {
        id: `msg-order-${Date.now()}`,
        sender: "assistant",
        type: "text",
        content: clientConfirmationText,
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        status: "sent"
      };
      recordLocalMessage(targetConv.sessionId, confirmationMsg, targetConv.customerPhone);
      targetConv.messages.push(confirmationMsg);
      targetConv.lastTimestamp = confirmationMsg.timestamp;
      targetConv.lastMessagePreview = clientConfirmationText;
      broadcastEvent("new_message", { sessionId: targetConv.sessionId, message: confirmationMsg });
      broadcastEvent("conversations_update", { count: conversations.length });
    }
  }
  res.json({ success: true, order: newOrder });
});
app.post("/api/orders/:id/status", async (req, res) => {
  const order = salesOrders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: "Pedido no encontrado" });
  }
  const { status, adminNotes } = req.body;
  order.status = status;
  order.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  if (adminNotes) order.adminNotes = adminNotes;
  let textClient = "";
  if (status === "aprobado") {
    textClient = `\u2705 *\xA1Tu pago fue verificado y tu pedido est\xE1 aprobado!* \u{1F389}

\u{1F6CD}\uFE0F *Producto:* ${order.products}
\u{1F4CD} *Direcci\xF3n:* ${order.address}
\u{1F9FE} *Referencia:* ${order.odooOrderId ? "#" + order.odooOrderId : order.id}

Estamos preparando tu paquete para entrega. En breve nuestro equipo de log\xEDstica coordinar\xE1 contigo. \xA1Muchas gracias por tu compra en Todo Lapto! \u{1F60A}`;
    sendEvolutionMessage(order.clientPhone, textClient);
    sendEvolutionMessage(appConfig.evolution.adminPhone, `\u2705 Pedido ${order.id} aprobado en CRM. Cliente ${order.clientPhone} notificado.`);
  } else if (status === "rechazado") {
    textClient = `\u274C *Tu pago no pudo ser verificado*

Lamentablemente no pudimos validar el comprobante de pago enviado para el pedido ${order.products}.

\xBFQu\xE9 puedes hacer?
\u2022 Env\xEDa nuevamente el comprobante bancario legible
\u2022 Verifica el monto y n\xFAmero de cuenta
\u2022 Cont\xE1ctanos si necesitas asistencia directa

\xA1Estamos para servirte! \u{1F60A}`;
    sendEvolutionMessage(order.clientPhone, textClient);
    sendEvolutionMessage(appConfig.evolution.adminPhone, `\u26A0\uFE0F Pedido ${order.id} rechazado en CRM. Cliente ${order.clientPhone} notificado.`);
  }
  if (textClient && order.clientPhone) {
    const cleanP = order.clientPhone.replace(/\D/g, "").slice(-10);
    const targetConv = conversations.find(
      (c) => c.customerPhone && c.customerPhone.replace(/\D/g, "").includes(cleanP)
    );
    if (targetConv) {
      const statusMsg = {
        id: `msg-status-${Date.now()}`,
        sender: "assistant",
        type: "text",
        content: textClient,
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        status: "sent"
      };
      recordLocalMessage(targetConv.sessionId, statusMsg, targetConv.customerPhone);
      targetConv.messages.push(statusMsg);
      targetConv.lastTimestamp = statusMsg.timestamp;
      targetConv.lastMessagePreview = textClient;
      broadcastEvent("new_message", { sessionId: targetConv.sessionId, message: statusMsg });
    }
  }
  res.json({ success: true, order });
});
app.get("/api/odoo/customer-check", (req, res) => {
  const phone = typeof req.query.phone === "string" ? req.query.phone : "";
  const clean = normalizePhoneDigits(phone);
  if (!clean || clean.length < 7) {
    return res.json({ found: false });
  }
  const partner = findOdooPartnerByPhone(clean);
  if (partner) {
    return res.json({
      found: true,
      partner: {
        id: partner.id,
        name: partner.name,
        phone: partner.phone || partner.mobile,
        saleOrderCount: partner.sale_order_count || 0
      }
    });
  }
  return res.json({ found: false });
});
app.get("/api/ai/insights", (req, res) => {
  res.json({ success: true, insights: learnedInsights });
});
app.get("/api/admin/bot-audit-log", (_req, res) => {
  const total = botAuditLogs.length;
  const sent = botAuditLogs.filter((l) => l.decision === "sent").length;
  const blocked = botAuditLogs.filter((l) => l.decision.startsWith("blocked_")).length;
  const errors = botAuditLogs.filter((l) => l.decision === "error").length;
  const avgDuration = sent > 0 ? Math.round(
    botAuditLogs.filter((l) => l.decision === "sent").reduce((acc, l) => acc + (l.durationMs || 0), 0) / sent
  ) : 0;
  res.json({
    success: true,
    logs: botAuditLogs,
    stats: {
      total,
      sent,
      blocked,
      errors,
      avgDurationMs: avgDuration,
      inFlightCount: inFlightBotKeys.size,
      activeCooldowns: lastBotReplyByContactKey.size
    }
  });
});
app.post("/api/admin/bot-audit-log/clear", (_req, res) => {
  botAuditLogs.length = 0;
  lastAuditLogKeyByPhone.clear();
  try {
    if (fs.existsSync(BOT_AUDIT_LOG_FILE)) {
      fs.unlinkSync(BOT_AUDIT_LOG_FILE);
    }
  } catch {
  }
  broadcastEvent("bot_audit_update", { type: "clear" });
  res.json({ success: true, message: "Registro de auditor\xEDa limpiado exitosamente" });
});
app.post("/api/ai/insights", (req, res) => {
  const { category, triggerPhrase, winningPitch, counterObjection, tags } = req.body;
  const newInsight = {
    id: `learn-${Date.now()}`,
    category: category || "ventas_general",
    triggerPhrase,
    winningPitch,
    counterObjection,
    successRate: 90,
    occurrences: 1,
    tags: Array.isArray(tags) ? tags : ["manual", "estrategia"],
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  learnedInsights.unshift(newInsight);
  res.json({ success: true, insight: newInsight });
});
app.post("/api/ai/learn-from-chat", async (req, res) => {
  const { sessionId } = req.body;
  const conv = conversations.find((c) => c.sessionId === sessionId);
  if (!conv) {
    return res.status(400).json({ success: false, message: "Conversaci\xF3n no encontrada" });
  }
  if (!conv.messagesLoaded) {
    await loadEvolutionMessagesForChat(sessionId);
  }
  if (conv.messages.length === 0) {
    return res.status(400).json({ success: false, message: "Conversaci\xF3n sin mensajes suficientes" });
  }
  try {
    const transcript = conv.messages.slice(-20).map((m) => `[${m.sender.toUpperCase()}]: ${m.transcription || m.content}`).join("\n");
    const prompt = `Analiza la siguiente conversaci\xF3n real de ventas de WhatsApp de Todo Lapto (Rep\xFAblica Dominicana):
${transcript}

Extrae en formato JSON con la siguiente estructura:
{
  "objectionsFound": ["lista de objeciones o dudas planteadas por el cliente"],
  "winningPitch": "la respuesta m\xE1s efectiva dada o sugerida para convencer al cliente",
  "customerSentiment": "positivo | neutral | negativo",
  "detectedInterests": ["productos o categor\xEDas de inter\xE9s"],
  "closingOpportunity": "explicaci\xF3n breve de c\xF3mo cerrar esta venta",
  "newKnowledgePattern": {
    "category": "nombre_categoria_objecion",
    "triggerPhrase": "frase o duda t\xEDpica detectada",
    "recommendedCounter": "c\xF3mo Todo Lapto debe responder para cerrar la venta"
  }
}
Responde \xDANICAMENTE con el objeto JSON.`;
    const aiResult = await generateTextWithConfiguredAI({
      prompt,
      jsonMode: true
    });
    const parsed = JSON.parse(aiResult.text || "{}");
    if (parsed.newKnowledgePattern?.triggerPhrase && parsed.newKnowledgePattern?.recommendedCounter) {
      const addedInsight = {
        id: `learn-${Date.now()}`,
        category: parsed.newKnowledgePattern.category || "objecion_detectada",
        triggerPhrase: parsed.newKnowledgePattern.triggerPhrase,
        winningPitch: parsed.newKnowledgePattern.recommendedCounter,
        counterObjection: `Aprendido de conversaci\xF3n real con ${conv.customerName}`,
        successRate: 87,
        occurrences: 1,
        tags: parsed.detectedInterests || ["aprendizaje_automatico"],
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      learnedInsights.unshift(addedInsight);
    }
    res.json({
      success: true,
      analysis: parsed,
      totalInsights: learnedInsights.length
    });
  } catch (err) {
    console.error("Learning extraction error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});
function isWhatsAppStatusInquiry(rawText, isStatusReply = false) {
  if (isStatusReply) return true;
  const cleaned = (rawText || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return /\b(estado|estados|historia|historias|story|stories|subieron|publicaron|publicacion|lo que subieron|la que subieron|el que subieron|foto del estado|video del estado)\b/i.test(cleaned);
}
function formatActiveWhatsAppStatusesPrompt() {
  const list = (appConfig.activeWhatsAppStatuses || []).filter((s) => s.active !== false);
  if (list.length === 0) {
    return "\u{1F4F1} ESTADOS DE WHATSAPP: Actualmente no hay estados manuales espec\xEDficos cargados en el CRM. Si el cliente pregunta por un estado de WhatsApp sin especificar el modelo, preg\xFAntale cort\xE9smente qu\xE9 laptop o producto vio en nuestro estado o p\xEDdele una captura de pantalla \u{1F4F8} para confirmarle disponibilidad y precio de una vez.";
  }
  let text = `=== \u{1F4F1} ESTADOS DE WHATSAPP ACTIVOS DE TODO LAPTO (STORIES PUBLICADOS HOY) ===
`;
  text += `El equipo de Todo Lapto tiene actualmente subidos los siguientes productos y promociones a sus estados de WhatsApp:

`;
  list.forEach((s, idx) => {
    const priceStr = typeof s.price === "number" ? `RD$${s.price.toLocaleString()}` : s.price || "";
    text += `*Estado #${idx + 1}:* ${s.title || s.productName}
`;
    if (s.productName) text += `   \u2022 Producto: ${s.productName}
`;
    if (priceStr) text += `   \u2022 Precio en Estado: ${priceStr}
`;
    if (s.description) text += `   \u2022 Detalles / Especificaciones: ${s.description}
`;
    text += "\n";
  });
  text += `\u{1F449} INSTRUCCI\xD3N CR\xCDTICA DE ESTADOS:
1. Si el cliente pregunta "\xBFCu\xE1nto cuesta la que subieron al estado?", "Vi su estado", "La laptop de la historia", o cita un estado:
   - Identifica a cu\xE1l de los estados activos se refiere seg\xFAn el modelo, precio o caracter\xEDsticas mencionadas.
   - Si se refiere a una de ellas: conf\xEDrmala de inmediato con entusiasmo: "\xA1Hola! S\xED, la que viste en nuestro estado es la [Producto] por [Precio]. [Breve detalle]. La tenemos disponible en nuestra tienda f\xEDsica de la Av. Charles de Gaulle #133 y tambi\xE9n con env\xEDo a domicilio en Santo Domingo contra entrega \u{1F69A}. \xBFTe gustar\xEDa apartarla?".
   - Si no especific\xF3 cu\xE1l de las opciones vio: menciona las opciones activas brevemente (ej. "\xA1Hola! Hoy en nuestro estado tenemos la HP ProBook x360 en RD$7,500 y la Lenovo ThinkPad T480 en RD$14,500. \xBFCu\xE1l de esas dos fue la que te interes\xF3?") o p\xEDdele que te env\xEDe una captura de pantalla \u{1F4F8}.`;
  return text;
}
function isSimpleConversationalMessage(rawText, hasQuote = false) {
  if (hasQuote) return false;
  if (isWhatsAppStatusInquiry(rawText)) return false;
  const cleaned = (rawText || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[¡!¿?.,;:"'()\-_*~]/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned || cleaned.length > 65) return false;
  const commercialOrProductRegex = /\b(laptop|lapto|laptos|portatil|notebook|computadora|pc|mouse|raton|impresora|epson|canon|brother|teclado|monitor|pantalla|bocina|parlante|audifono|auricular|headset|diadema|disco|ssd|nvme|ram|memoria|cargador|bateria|router|modem|ups|inversor|mochila|bulto|maletin|camara|webcam|cable|hdmi|vga|usb|adaptador|dell|hp|lenovo|thinkpad|latitude|chromebook|asus|acer|macbook|apple|precio|cuanto|cuesta|vale|catalogo|disponible|stock|barat[oa]|economic[oa]|usad[oa]|nuev[oa]|reacondicionad[oa]|reparacion|reparan|arreglan|garantia|envio|delivery|tienda|ubicacion|direccion|horario|abierto|cerrado|comprar|apartar|pedido|cotizacion|transferencia|cuenta|banco|anuncio|foto|vacante|empleo|trabajo|estudio|oficina|gamer|juego|estado|estados|historia|historias|story|stories|subieron|publicacion|audio|voz|\d{3,})\b/i;
  if (commercialOrProductRegex.test(cleaned)) {
    return false;
  }
  const simplePatterns = /^(hola|saludos|saludo|buenas|buen dia|buenos dias|buenas tardes|buenas noches|que tal|como estan|como estas|todo bien|klk|que lo que|hey|alo|dime|dimelo|dime a ver|dimelo a ver|cuentame|que paso|que hay|que hubo|buenas todo lapto|hola todo lapto|saludos todo lapto|hola buenas|hola buenos dias|hola buenas tardes|hola buenas noches|saludos buenas|saludos buenos dias|saludos buenas tardes|disculpa|disculpe|una pregunta|tengo una pregunta|una consulta|gracias|muchas gracias|mil gracias|ok|okay|esta bien|ta bien|perfecto|excelente|entendido|listo|dale|de acuerdo|vale|amen|bendiciones|un placer|igualmente|igual)(\s+(amigo|amiga|hermano|lider|bro|senor|sr|sra|jefe|equipo|todo lapto|por favor|gracias))?$/i;
  if (simplePatterns.test(cleaned)) {
    return true;
  }
  if (/\b(gracias|muchas gracias|mil gracias)\b/i.test(cleaned) && /\b(ok|okay|esta bien|ta bien|bueno|entendido|pense|pence|crei|si no tienes|si no tienen|no importa)\b/i.test(cleaned)) {
    return true;
  }
  return false;
}
function buildInstantConversationalReply(conv, rawText = "") {
  const customerName = conv?.customerName && !isGenericContactName(conv.customerName) ? conv.customerName.trim() : "";
  const namePart = customerName ? `, ${customerName}` : "";
  const cleaned = (rawText || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[¡!¿?.,;:"'()\-_*~]/g, " ").replace(/\s+/g, " ").trim();
  const hasPriorMessages = (conv?.messages || []).filter((m) => m.sender === "assistant" || m.sender === "customer").length > 1;
  if (/\b(gracias|muchas gracias|mil gracias|bendiciones|amen|un placer|igualmente|igual)\b/i.test(cleaned)) {
    return `\xA1Siempre a tu orden en *Todo Lapto*${namePart}! \u{1F60A} Cualquier otra consulta aqu\xED estamos para servirte.`;
  }
  if (/^(ok|okay|esta bien|ta bien|perfecto|excelente|entendido|listo|dale|de acuerdo|vale)\b/i.test(cleaned)) {
    return `\xA1Perfecto${namePart}! \u{1F44D} Quedamos atentos por aqu\xED para ayudarte con lo que necesites en *Todo Lapto*.`;
  }
  if (/\b(dime|dimelo|dime a ver|dimelo a ver|cuentame|que paso|que hay|que hubo|klk|que lo que)\b/i.test(cleaned)) {
    if (hasPriorMessages) {
      return `\xA1Saludos de nuevo${namePart}! \u{1F60A} Cu\xE9ntanos, \xBFen qu\xE9 te podemos colaborar hoy?`;
    }
    return `\xA1Saludos${namePart}! \u{1F60A} Bienvenido a *Todo Lapto* \u{1F4BB}. \xBFEn qu\xE9 te podemos colaborar hoy? Cu\xE9ntanos qu\xE9 equipo o accesorio buscas y con gusto te asesoramos.`;
  }
  if (/\b(disculpa|disculpe|una pregunta|tengo una pregunta|una consulta)\b/i.test(cleaned)) {
    return `\xA1Claro que s\xED${namePart}! \u{1F60A} Cu\xE9ntanos, \xBFen qu\xE9 te podemos colaborar hoy?`;
  }
  if (hasPriorMessages) {
    return `\xA1Saludos de nuevo${namePart}! \u{1F60A} Cu\xE9ntanos, \xBFen qu\xE9 m\xE1s te podemos ayudar?`;
  }
  let greetingWord = "\xA1Hola";
  if (/\bsaludos?\b/i.test(cleaned)) {
    greetingWord = "\xA1Saludos";
  } else if (/\bbuenos?\s*dias?\b/i.test(cleaned)) {
    greetingWord = "\xA1Buenos d\xEDas";
  } else if (/\bbuenas?\s*tardes?\b/i.test(cleaned)) {
    greetingWord = "\xA1Buenas tardes";
  } else if (/\bbuenas?\s*noches?\b/i.test(cleaned)) {
    greetingWord = "\xA1Buenas noches";
  } else if (/\bbuenas\b/i.test(cleaned)) {
    greetingWord = "\xA1Buenas";
  }
  return `${greetingWord}${namePart}! \u{1F60A} Bienvenido a *Todo Lapto* \u{1F4BB}. \xBFEn qu\xE9 te podemos colaborar hoy? \xBFBuscas alguna laptop, impresora o accesorio en espec\xEDfico?`;
}
function cleanQueryForStoreCheck(str) {
  return (str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\[nota de voz[^\]]*\]/gi, " ").replace(/\[audio[^\]]*\]/gi, " ").replace(/\[foto[^\]]*\]/gi, " ").replace(/\[detalles[^\]]*\]/gi, " ").replace(/\[contenido visual[^\]]*\]/gi, " ").replace(/📌 \[ATENCIÓN MÁXIMA[\s\S]*?Consulta del cliente:\s*"?/gi, " ").replace(/[🎤📷🔍]/g, " ").replace(/[¡!¿?.,;:"'()\-_*~]/g, " ").replace(/\s+/g, " ").trim();
}
function isCustomerSellingOrStoreBuyingQuery(text) {
  const c = cleanQueryForStoreCheck(text);
  if (!c || c.length > 180) return false;
  if (/\b(donde|en\s+que\s+lugar)\s+compran\b/i.test(c)) return false;
  if (/\b(quiero|quisiera|deseo|necesito|voy\s+a|para)\s+comprar\b/i.test(c) && !/\bcompran\b/i.test(c)) {
    return false;
  }
  return /\b(ustedes|uds|todolapto|todo\s*lapto)\s+(me\s+)?compran\b/i.test(c) || /\bme\s+compra[ns]?\b/i.test(c) || /\bcompran\b[\s\S]*\b(articulos?|equipos?|pc|pcs|laptops?|laptos?|computadoras?|impresoras?|monitores?|celulares?|tablets?|piezas?|repuestos?|usad[oa]s?|segunda|cosas?|eso)\b/i.test(
    c
  ) || /\b(quiero|les|te)\s+vender(les|te)?\b/i.test(c) || /\b(tengo|vendo)\s+(?:una?|unos?|mi)\s+(?:pc|laptop|lapto|computadora|equipo|articulo|impresora|monitor|tablet)\b/i.test(c) || /\b(reciben|aceptan|toman)\s+(?:equipos?|articulos?|laptops?|pc|computadoras?|impresoras?)\s*(?:usad[oa]s?|como\s+parte\s+de\s+pago|en\s+parte\s+de\s+pago|de\s+cambio)\b/i.test(
    c
  ) || /\b(trade[\s-]*in|intercambio\s+de\s+(?:equipos?|laptops?|pc)|cuanto\s+(?:me\s+)?(?:dan|ofrecen|pagan)\s+por\s+(?:mi|una?))\b/i.test(
    c
  );
}
function resolveDirectStoreQuestion(rawText, conv, quotedText) {
  const customerName = conv?.customerName && !isGenericContactName(conv.customerName) ? conv.customerName.trim() : "";
  const namePart = customerName ? `, ${customerName}` : "";
  const cleanedRaw = cleanQueryForStoreCheck(rawText);
  const cleanedQuote = cleanQueryForStoreCheck(quotedText || "");
  const combined = `${cleanedQuote} ${cleanedRaw}`.trim();
  const candidates = [cleanedRaw, cleanedQuote, combined].filter((c) => Boolean(c) && c.length <= 140);
  if (candidates.length === 0) return null;
  if (candidates.some((c) => isCustomerSellingOrStoreBuyingQuery(c))) {
    return "\u{1F64F} Actualmente no compramos art\xEDculos ni equipos usados, solo vendemos. Pero si buscas algo nuevo o reacondicionado, tenemos muy buenas opciones \u2014 \xBFqu\xE9 tipo de equipo o laptop necesitas?";
  }
  const isHoursQuery = candidates.some(
    (c) => /\b(estan abiertos|estan abierto|ta abierto|tan abierto|abren hoy|a que hora abren|hasta que hora|cual es el horario|que horario tienen|horario de atencion|horario de trabajo|abren los domingos|abren los sabados|esta abierta la tienda|estan laborando|laboran hoy|laboran|estan trabajando|trabajan hoy)\b/i.test(c) || /^(abierto|abiertos|horario|laborando)\??$/i.test(c)
  );
  if (isHoursQuery) {
    const rdNow = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
    if (rdNow.isOpen) {
      return `\xA1Claro que s\xED${namePart}! Estamos abiertos y laborando ahora mismo en nuestra tienda f\xEDsica en la **Av. Charles de Gaulle No. 133** hasta las 6:00 PM. Puedes pasar a visitarnos o con gusto te coordinamos el env\xEDo directo a tu direcci\xF3n con pago contra entrega en Santo Domingo. \u{1F6D2}`;
    } else {
      return `Actualmente nos encontramos fuera de horario${namePart}. Abrimos ${rdNow.nextOpeningStr} en nuestra tienda f\xEDsica en la **Av. Charles de Gaulle No. 133**. Con gusto te tomamos tu pedido o consulta por aqu\xED para despacharlo a primera hora. \u{1F6D2}`;
    }
  }
  const isLocationQuery = candidates.some(
    (c) => /\b(donde estan|donde estan ubicados|cual es la ubicacion|envieme la ubicacion|enviame la ubicacion|mandame la ubicacion|mandeme la ubicacion|pasame la ubicacion|paseme la ubicacion|dame la ubicacion|deme la ubicacion|su ubicacion|tu ubicacion|la ubicacion|donde queda|donde queda la tienda|cual es la direccion|envieme la direccion|mandame la direccion|donde estan ustedes|tienen tienda fisica|donde puedo ir|puedo pasar por la tienda|google maps|ubicacion gps|link de ubicacion|enlace de ubicacion)\b/i.test(c) || /^(ubicacion|direccion|gps|mapa|location)\??$/i.test(c)
  );
  if (isLocationQuery) {
    return `Estamos ubicados en la **Av. Charles de Gaulle No. 133, Santo Domingo Este** (frente a la Sirena / cerca de la Bomba Total).

\u{1F5FA}\uFE0F GPS: https://g.co/kgs/4hVfzGv

\xBFTienes pensado pasar por la tienda hoy o prefieres que coordinemos el env\xEDo a domicilio? \u{1F4CD}`;
  }
  const isCardPaymentMention = (c) => !/\b(grafica|video|madre|motherboard|red|wifi|sonido|memoria|sd|micro\s*sd|capturadora)\b/i.test(c) && (/\b(tarjetas?\s+de\s+(?:credito|debito)|aceptan\s+tarjetas?|cogen\s+tarjetas?|reciben\s+tarjetas?|pasan\s+tarjetas?|pagar?\s+con\s+tarjetas?|pago\s+con\s+tarjetas?|cobran\s+con\s+tarjetas?|datafono|verifone)\b/i.test(
    c
  ) || /^(tarjetas?|tarjeta de credito|tarjeta de debito)$/i.test(c));
  const isShippingQuery = candidates.some(
    (c) => !isCardPaymentMention(c) && (/\b(hacen envios|tienen envio|tienen delivery|hacen delivery|envian al interior|como es el envio|costo de envio|pago contra entrega)\b/i.test(c) || /^(envio|envios|delivery)$/i.test(c))
  );
  if (isShippingQuery) {
    return `S\xED, realizamos env\xEDos a todo el pa\xEDs${namePart}. En Santo Domingo contamos con servicio a domicilio con pago contra entrega para tu total seguridad. \xBFEn qu\xE9 sector o provincia te encuentras? \u{1F69A}`;
  }
  const asksInvoiceForWarranty = candidates.some(
    (c) => /\b(factura|recibo|comprobante)\b/i.test(c) && /\bgarantia\b/i.test(c)
  );
  if (asksInvoiceForWarranty) {
    return `S\xED${namePart}, para aplicar la garant\xEDa env\xEDanos por favor tu **n\xFAmero de orden** (lo encuentras en la **parte superior de la hoja entregada**) o una **foto de la misma** \u{1F4C4}. As\xED nuestro agente/t\xE9cnico ya tendr\xE1 tu historial, equipo y datos listos al atenderte.

\u{1F6E1}\uFE0F *Nuestras garant\xEDas:*
\u2022 Equipos reacondicionados Clase A: **6 meses de garant\xEDa**.
\u2022 Equipos nuevos de caja: **1 a\xF1o de garant\xEDa**.

\u{1F4CD} Recepci\xF3n de garant\xEDas: **Lunes a viernes de 8:30 AM a 6:00 PM** en la *Av. Charles de Gaulle No. 133, Santo Domingo Este*. \u{1F60A}`;
  }
  const isWarrantyQuery = candidates.some(
    (c) => /\b(tienen garantia|cuanto de garantia|que tiempo de garantia|garantia tienen|dan garantia|como funciona la garantia|que cubre la garantia|donde llevo la garantia|horario de garantia|reclamar garantia|aplicar garantia|tiempo de garantia|consultar garantia|mi garantia|la garantia)\b/i.test(c) || /^(garantia)\??$/i.test(c)
  );
  if (isWarrantyQuery) {
    return `Todos nuestros equipos reacondicionados cuentan con **garant\xEDa certificada de 6 meses por escrito** y los nuevos con **1 a\xF1o de garant\xEDa** (recepci\xF3n de lunes a viernes de 8:30 AM a 6:00 PM en la *Av. Charles de Gaulle No. 133*).

\u{1F4C4} Si deseas consultar o aplicar una garant\xEDa, env\xEDanos por favor tu **n\xFAmero de orden** (se encuentra en la **parte superior de la hoja entregada**) o una **foto de esta** para tener tu equipo e historial listos al atenderte. \xBFO buscas alg\xFAn equipo en especial? \u{1F6E1}\uFE0F`;
  }
  if (candidates.some((c) => isCardPaymentMention(c))) {
    const mentionsDelivery = candidates.some(
      (c) => /\b(delivery|envio|envios|domicilio|contra entrega|en casa)\b/i.test(c)
    );
    if (mentionsDelivery) {
      return `\u{1F4B3} Los pagos con **tarjeta de cr\xE9dito o d\xE9bito** se aceptan **\xFAnicamente en nuestro local f\xEDsico** (**Av. Charles de Gaulle No. 133, Santo Domingo Este**). Para env\xEDos a domicilio contamos con **pago contra entrega** (efectivo o transferencia al recibir en Santo Domingo) y **transferencias bancarias** (**Banreservas, Banco Popular y BHD**). \xBFPrefieres pasar por el local o coordinamos env\xEDo? \u{1F60A}`;
    }
    return `\xA1S\xED${namePart}! \u{1F4B3} Aceptamos **tarjeta de cr\xE9dito y d\xE9bito** si vienes directamente a nuestro local f\xEDsico (**Av. Charles de Gaulle No. 133, Santo Domingo Este**).

Para env\xEDos a domicilio contamos con **pago contra entrega** (efectivo o transferencia al recibir en Santo Domingo) y **transferencias bancarias** (**Banreservas, Banco Popular y BHD**). \xBFPasar\xE1s por el local o prefieres env\xEDo a domicilio? \u{1F60A}`;
  }
  const isPaymentQuery = candidates.some(
    (c) => /\b(metodos de pago|formas de pago|como puedo pagar|como se paga|tienen cuenta|numero de cuenta|cuentas de banco|aceptan transferencia)\b/i.test(c) || /^(cuenta|cuentas|banco|transferencia)\??$/i.test(c)
  );
  if (isPaymentQuery) {
    return `\u{1F4B3} Aceptamos los siguientes m\xE9todos de pago:
\u2022 **Tarjeta de cr\xE9dito y d\xE9bito** (pagando presencialmente en nuestro local de la *Av. Charles de Gaulle No. 133*)
\u2022 **Pago contra entrega** (efectivo o transferencia al recibir tu equipo en Santo Domingo)
\u2022 **Transferencias bancarias** (*Banreservas, Banco Popular y BHD*)

\xBFQu\xE9 m\xE9todo te resulta m\xE1s c\xF3modo? \u{1F60A}`;
  }
  return null;
}
function extractLatestSentCatalogItems(conv) {
  const inStock = products.filter((p) => p.virtual_available > 0 && p.list_price > 1);
  const laptopsInStock = [...inStock.filter((p) => p.category === "laptop")].sort(
    (a, b) => a.list_price - b.list_price
  );
  if (conv?.messages && conv.messages.length > 0) {
    for (let i = conv.messages.length - 1; i >= 0; i--) {
      const m = conv.messages[i];
      if (m.sender === "customer" || !m.content) continue;
      if (m.content.includes("*1.* *") && m.content.includes("*2.* *")) {
        const parsed = [];
        const lineRegex = /\*(\d{1,2})\.\*\s*\*([^*\n]+)\*/g;
        let match;
        while ((match = lineRegex.exec(m.content)) !== null) {
          const num = parseInt(match[1], 10);
          const rawName = match[2].trim();
          const nameLower = rawName.toLowerCase();
          const matchedProd = inStock.find((p) => p.name.trim().toLowerCase() === nameLower) || inStock.find(
            (p) => p.name.toLowerCase().includes(nameLower) || nameLower.includes(p.name.toLowerCase())
          );
          parsed.push({
            number: num,
            name: rawName,
            product: matchedProd
          });
        }
        const validCount = parsed.filter((it) => Boolean(it.product)).length;
        const headerCountMatch = m.content.match(/\*\((\d+)\s+(?:modelos|opciones)\s+disponibles/i);
        const expectedCount = headerCountMatch ? parseInt(headerCountMatch[1], 10) : parsed.length;
        if (parsed.length >= 2 && validCount >= Math.ceil(parsed.length * 0.8) && parsed.length >= Math.min(expectedCount, 5)) {
          if (expectedCount > parsed.length && parsed.length < 15) {
            continue;
          }
          return parsed;
        }
      }
    }
  }
  return laptopsInStock.map((p, idx) => ({
    number: idx + 1,
    name: p.name,
    product: p
  }));
}
function resolveCatalogItemAndModelReference(conv, rawUserText, quotedText = "") {
  const inStock = products.filter((p) => p.virtual_available > 0 && p.list_price > 1);
  if (inStock.length === 0) return null;
  const laptopsInStock = [...inStock.filter((p) => p.category === "laptop")].sort(
    (a, b) => a.list_price - b.list_price
  );
  const catalogItems = extractLatestSentCatalogItems(conv);
  const totalItems = catalogItems.length;
  const isMultiItemQuotedCatalog = quotedText.includes("*1.*") && quotedText.includes("*2.*") && quotedText.includes("*3.*");
  const effectiveQuoteForMatch = isMultiItemQuotedCatalog ? "" : quotedText;
  const isPointerBump = /^([.?!👆⬆️⬇️👉👀]+|esto|esta|este|esa|ese|aquella|aquel|dime|y\s*esto|info|precio|cuanto|disponible|me\s*interesa|la\s*quiero)\s*[.?!]*$/i.test(
    (rawUserText || "").trim()
  );
  const normUser = normalizePhoneticProductText(
    isPointerBump && effectiveQuoteForMatch ? `${rawUserText} ${effectiveQuoteForMatch}` : rawUserText || ""
  ).trim();
  const lower = normUser.toLowerCase();
  const accentFreeLower = lower.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const pickCatalogIndex = (idx, label) => {
    if (idx < 0 || idx >= catalogItems.length) return null;
    const entry = catalogItems[idx];
    const prod = entry.product || inStock.find((p) => p.name.toLowerCase() === entry.name.toLowerCase()) || laptopsInStock[idx];
    if (!prod) return null;
    return {
      product: prod,
      itemNumber: entry.number || idx + 1,
      totalItems,
      referenceLabel: label,
      matchedByPositionOrNumber: true
    };
  };
  const isFilterOrNegationQuery = /\b(no\s+veo\s+ningun[oa]|solo\s+(?:quiero|kiero)\s+ver|los\s+modelos\s+que\s+tienes|las\s+opciones\s+que\s+tienes|entre\s+las\s+primeras?|las\s+primeras?\s+opciones|primera\s+vez|primera\s+mano|segunda\s+mano|ultima\s+generacion|primero\s+dime|primero\s+quiero)\b/i.test(
    accentFreeLower
  ) || !hasSpecificModelCodeInText(accentFreeLower) && (detectRequestedSpecs(accentFreeLower).length > 0 || Boolean(detectRequestedBrandOrLine(accentFreeLower)));
  if (!isFilterOrNegationQuery) {
    if (/\b(la\s*penultima|el\s*penultimo|penultima\s*opcion|penultimo\s*modelo)\b/i.test(accentFreeLower)) {
      const res = pickCatalogIndex(totalItems - 2, `pen\xFAltima opci\xF3n (#${totalItems - 1})`);
      if (res) return res;
    }
    if (/\b(la\s*ultima|el\s*ultimo|ultima\s*opcion|ultimo\s*modelo|la\s*del\s*final|el\s*del\s*final)\b/i.test(accentFreeLower)) {
      const res = pickCatalogIndex(totalItems - 1, `\xFAltima opci\xF3n (#${totalItems})`);
      if (res) return res;
    }
    const ordinalPatterns = [
      { regex: /\b(la\s*primera|el\s*primero|primera\s*opcion|primer\s*modelo|la\s*1ra|la\s*1era|el\s*1ro|la\s*uno|el\s*uno)\b/i, index: 0, label: "primera opci\xF3n (#1)" },
      { regex: /\b(la\s*segunda|el\s*segundo|segunda\s*opcion|segundo\s*modelo|la\s*2da|el\s*2do|la\s*dos|el\s*dos)\b/i, index: 1, label: "segunda opci\xF3n (#2)" },
      { regex: /\b(la\s*tercera|el\s*tercero|tercera\s*opcion|tercer\s*modelo|la\s*3ra|la\s*3era|el\s*3ro|la\s*tres|el\s*tres)\b/i, index: 2, label: "tercera opci\xF3n (#3)" },
      { regex: /\b(la\s*cuarta|el\s*cuarto|cuarta\s*opcion|cuarto\s*modelo|la\s*4ta|el\s*4to|la\s*cuatro|el\s*cuatro)\b/i, index: 3, label: "cuarta opci\xF3n (#4)" },
      { regex: /\b(la\s*quinta|el\s*quinto|quinta\s*opcion|quinto\s*modelo|la\s*5ta|el\s*5to|la\s*cinco|el\s*cinco)\b/i, index: 4, label: "quinta opci\xF3n (#5)" },
      { regex: /\b(la\s*sexta|el\s*sexto|sexta\s*opcion|sexto\s*modelo|la\s*6ta|el\s*6to|la\s*seis|el\s*seis)\b/i, index: 5, label: "sexta opci\xF3n (#6)" },
      { regex: /\b(la\s*septima|el\s*septimo|septima\s*opcion|la\s*7ma|el\s*7mo|la\s*siete|el\s*siete)\b/i, index: 6, label: "s\xE9ptima opci\xF3n (#7)" },
      { regex: /\b(la\s*octava|el\s*octavo|octava\s*opcion|la\s*8va|el\s*8vo|la\s*ocho|el\s*ocho)\b/i, index: 7, label: "octava opci\xF3n (#8)" },
      { regex: /\b(la\s*novena|el\s*noveno|novena\s*opcion|la\s*9na|el\s*9no|la\s*nueve|el\s*nueve)\b/i, index: 8, label: "novena opci\xF3n (#9)" },
      { regex: /\b(la\s*decima|el\s*decimo|decima\s*opcion|la\s*10ma|el\s*10mo|la\s*diez|el\s*diez)\b/i, index: 9, label: "d\xE9cima opci\xF3n (#10)" }
    ];
    for (const ord of ordinalPatterns) {
      if (ord.regex.test(accentFreeLower)) {
        const res = pickCatalogIndex(ord.index, ord.label);
        if (res) return res;
      }
    }
  }
  const standaloneNumMatch = accentFreeLower.match(
    /^\s*(?:quiero|me\s*gusta|me\s*interesa|dame|apartame|precio\s*de|info\s*de|informacion\s*de)?\s*(?:la|el|opcion|modelo|numero|item|#)?\s*#?(\d{1,2})\s*[.!?]?\s*$/i
  );
  const quotedSnippetNumMatch = effectiveQuoteForMatch.match(/^\s*\*(\d{1,2})\.\*\s*\*/);
  const embeddedNumMatch = standaloneNumMatch || accentFreeLower.match(
    /\b(?:la|el|opcion|modelo|numero|#)\s*#?(\d{1,2})\b(?!\s*(?:gb|tb|ram|ssd|hdd|pulgadas|mil|k|pesos|dop|generacion|gen|nucleos|meses|anos|unidades|horas|am|pm))/i
  ) || quotedSnippetNumMatch;
  if (embeddedNumMatch) {
    const num = parseInt(embeddedNumMatch[1], 10);
    const maxLen = Math.max(totalItems, laptopsInStock.length);
    if (num >= 1 && num <= maxLen) {
      const byNum = catalogItems.find((it) => it.number === num) || catalogItems[num - 1];
      const prod = byNum?.product || (byNum ? inStock.find((p) => p.name.toLowerCase() === byNum.name.toLowerCase()) : void 0) || laptopsInStock[num - 1];
      if (prod) {
        return {
          product: prod,
          itemNumber: num,
          totalItems: maxLen,
          referenceLabel: `opci\xF3n #${num}`,
          matchedByPositionOrNumber: true
        };
      }
    }
  }
  const combinedSearch = normalizePhoneticProductText(`${rawUserText} ${effectiveQuoteForMatch}`).toLowerCase();
  const modelCodeMatches = [];
  const ignoredTokens = /* @__PURE__ */ new Set([
    "laptop",
    "lapto",
    "pc",
    "notebook",
    "chrobook",
    "chromebook",
    "touch",
    "pro",
    "con",
    "para",
    "todo",
    "en",
    "uno",
    "i3",
    "i5",
    "i7",
    "i9",
    "ryzen",
    "celeron",
    "pentium",
    "impresora",
    "color",
    "wifi",
    "smart",
    "app",
    "copia",
    "escaner",
    "usb",
    "type",
    "sata",
    "solid",
    "state",
    "ssd",
    "hdd",
    "ram",
    "gb",
    "tb",
    "negro",
    "gris",
    "plata",
    "azul",
    "rojo",
    "blanco",
    "de",
    "la",
    "el",
    "los",
    "las",
    "un",
    "una",
    "me",
    "te",
    "le",
    "lo",
    "se",
    "es",
    "al",
    "del",
    "por",
    "sin",
    "mas",
    "muy",
    "eso",
    "esa"
  ]);
  const asksExplicitlyForLaptop = /\b(laptop|laptops|lapto|notebook)\b/i.test(combinedSearch) && !/\b(cargador|funda|mochila|bulto|bateria|teclado|pantalla|bracket|soporte|adaptador|cable)\b/i.test(combinedSearch);
  for (const p of inStock) {
    if (asksExplicitlyForLaptop && p.category !== "laptop") continue;
    const pLower = p.name.toLowerCase();
    const pTokens = pLower.replace(/[^\w0-9\s-]/g, " ").split(/\s+/).filter(
      (t) => (t.length >= 3 || t.length >= 2 && /\d/.test(t)) && !/^\d{1,3}$/.test(t) && !/^\d+(?:gb|tb|mm|w|v|hz|ghz|mhz)$/i.test(t) && !ignoredTokens.has(t)
    );
    let score = 0;
    let matchedDistinctCode = false;
    for (const tk of pTokens) {
      const escaped = tk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`\\b${escaped}\\b`, "i").test(combinedSearch)) {
        const isAlphanumericModel = /\d/.test(tk) && !/^(?:\d{1,3}|\d+(?:gb|tb|mm|w|v)|i[3579])$/i.test(tk);
        score += isAlphanumericModel ? 10 : 4;
        if (isAlphanumericModel) matchedDistinctCode = true;
      }
    }
    if (p.category === "laptop" && !/\b(cover|carcasa|tapa|bisagra|repuesto|flex|cinta)\b/i.test(combinedSearch)) {
      score += 5;
    } else if (/\b(cover|carcasa|tapa|bisagra|repuesto|flex|cinta)\b/i.test(pLower) && !/\b(cover|carcasa|tapa|bisagra|repuesto|flex|cinta)\b/i.test(combinedSearch)) {
      score -= 6;
    }
    if (matchedDistinctCode || score >= 8) {
      const catEntry = catalogItems.find((it) => it.product?.id === p.id || it.name.toLowerCase() === pLower);
      modelCodeMatches.push({
        product: p,
        score,
        itemNumber: catEntry?.number
      });
    }
  }
  if (modelCodeMatches.length > 0) {
    modelCodeMatches.sort((a, b) => b.score - a.score);
    const best = modelCodeMatches[0];
    return {
      product: best.product,
      itemNumber: best.itemNumber,
      totalItems,
      referenceLabel: best.itemNumber ? `opci\xF3n #${best.itemNumber}` : best.product.name,
      matchedByPositionOrNumber: false
    };
  }
  if (!effectiveQuoteForMatch && isDiscountInquiry(rawUserText) && conv?.messages && conv.messages.length >= 2) {
    for (let i = conv.messages.length - 2; i >= Math.max(0, conv.messages.length - 4); i--) {
      const prevMsg = conv.messages[i];
      const rawPrevText = (prevMsg.transcription || prevMsg.content || "").trim();
      const prevText = rawPrevText.replace(/^🎤\s*"?|"?$/g, "").trim();
      if (!prevText || prevText === "Nota de voz de WhatsApp" || prevText.includes("Cat\xE1logo completo de") || /^([.?!👆⬆️⬇️👉👀]+)$/.test(prevText)) continue;
      if (prevMsg.sender === "customer") {
        const prevResolved = resolveCatalogItemAndModelReference(
          { ...conv, messages: conv.messages.slice(0, i + 1) },
          prevText,
          prevMsg.quotedMessage?.text || ""
        );
        if (prevResolved) return prevResolved;
      } else {
        for (const p of inStock) {
          if (prevText.toLowerCase().includes(p.name.toLowerCase())) {
            const catEntry = catalogItems.find((it) => it.product?.id === p.id);
            return {
              product: p,
              itemNumber: catEntry?.number,
              totalItems,
              referenceLabel: catEntry?.number ? `opci\xF3n #${catEntry.number}` : p.name,
              matchedByPositionOrNumber: false
            };
          }
        }
      }
    }
  }
  return null;
}
function getTechnicianNotificationTargets() {
  const targets = /* @__PURE__ */ new Set();
  const cfgTeam = (appConfig.evolution?.teamPhone || process.env.EVOLUTION_TEAM_PHONE || "18492588738").replace(/\D/g, "");
  if (cfgTeam.length >= 10) {
    targets.add(cfgTeam.length === 10 ? `1${cfgTeam}` : cfgTeam);
  }
  const promptSources = `${appConfig.aiProvider?.systemPrompt || ""}
${appConfig.aiProvider?.customInstructions || ""}`;
  const techPhoneRegex = /(?:t[eé]cnico|taller|soporte|reparaci[oó]n|asistencia)[^0-9\n]{0,60}(\+?1?[-\s.]?(?:809|829|849)[-\s.]?\d{3}[-\s.]?\d{4})/gi;
  let match;
  while ((match = techPhoneRegex.exec(promptSources)) !== null) {
    const digits = (match[1] || "").replace(/\D/g, "");
    if (digits.length >= 10 && !digits.endsWith("8094228738")) {
      targets.add(digits.length === 10 ? `1${digits}` : digits);
    }
  }
  if (targets.size === 0) {
    targets.add("18492588738");
  }
  return Array.from(targets);
}
async function notifyTechnicianAndTeam(alertText) {
  const targets = getTechnicianNotificationTargets();
  for (const phone of targets) {
    await sendEvolutionMessage(phone, alertText).catch(
      (err) => console.warn(`[Technician Alert Send Notice to ${phone}]:`, err?.message || err)
    );
  }
}
function resolveHumanOrTechnicianEscalation(conv, targetCustomerMsg, baseCustomerText) {
  const customerName = conv?.customerName && !isGenericContactName(conv.customerName) ? conv.customerName.trim() : "";
  const namePart = customerName ? `, ${customerName}` : "";
  const cleanPhone = (conv?.customerPhone || "").replace(/\D/g, "");
  const stdPhone = cleanPhone.length >= 10 && cleanPhone.length <= 13 ? cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone : "No disponible";
  const rawText = `${baseCustomerText || ""} ${targetCustomerMsg.quotedMessage?.text || ""}`.trim();
  const norm = rawText.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const recentTranscript = (conv?.messages || []).slice(-8).map((m) => `${m.sender === "customer" ? "Cliente" : "Tienda"}: ${(m.transcription || m.content || "").slice(0, 140)}`).join("\n");
  const recentHistoryNorm = (conv?.messages || []).slice(-10).map((m) => m.transcription || m.content || "").join(" ").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const asksForHumanOrTechnician = /\b(hablar con una persona|hablar con alguien|hablar con un humano|hablar con un tecnico|hablar con el tecnico|hablar con un asesor|hablar con un representante|necesito una persona|necesito hablar con|quiero hablar con|pasame con|comunicame con|ponme en contacto con|atencion personal|atencion humana|agente humano|un tecnico|el tecnico|con una persona|no entend[ií] nada)\b/i.test(
    norm
  );
  const isGeneralRepairQuestion = /\b(reparan|hacen reparaciones|arreglan laptops|arreglan computadoras|tienen servicio tecnico|tienen taller)\b/i.test(
    norm
  ) && norm.length < 45 && !/\b(deje|lleve|traje|mi pc|mi laptop|mi equipo|arreglando|reparando|lista|listo|retirar|recoger)\b/i.test(norm);
  const isSpecificRepairOrWorkshopQuery = !isGeneralRepairQuestion && isRepairOrWorkshopMessage(rawText) || /\b(seguimiento al equipo|seguimiento de equipo|seguimiento a la|mi equipo|mi laptop|mi pc|que me dicen de la pc|que me dicen de la laptop|que me dicen del equipo|ya esta lista|ya esta listo|lista para retirar|pasar a retirar|ir a retirarla|ir a retirarlo|el disco que deje|la laptop que deje|el equipo que deje|una pc que deje|una laptop que deje|la pc que deje|puerto danado|no lee la ram|no lee las ram|memoria ram nueva o no|se le puso una|que sera lo que tiene|no enciende|no prende|no da video|pantalla rota|pantalla danada|cambiar pantalla|cambiar teclado|cambiar bateria|bisagra|se apaga|se calienta|esto no me abre|no me abre|calibrar|diagnosticando|reparacion|reparar|reparando|repararon|arreglar|arreglando|arreglaron)\b/i.test(
    norm
  );
  const hasActiveWorkshopThreadInHistory = /\b(seguimiento al equipo|seguimiento de equipo|aun no esta lista|esta montado|esta armado|estamos diagnosticando|estamos verificando|proceder a armar|no lee las ram|puerto danado|disco que dejaste)\b/i.test(
    recentHistoryNorm
  );
  const hasRecentTechnicianMessages = hasActiveWorkshopThreadInHistory && (conv?.messages || []).slice(-6).some(
    (m) => m.sender !== "customer" && /\b(diagnosticando|verificando|proceder a armar|no lee las ram|aun no esta lista|esta montado|disco que dejaste)\b/i.test(
      (m.content || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    )
  );
  const lastAssistantMsg = [...conv?.messages || []].reverse().find((m) => m.sender !== "customer" && (m.content || "").trim().length > 0);
  const lastAssistantNorm = (lastAssistantMsg?.content || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const assistantOfferedTechSourcingOrUpgrade = /\b(contact\w*\s+con\s+un\s+tecnico|conect\w*\s+con\s+un\s+tecnico|comunic\w*\s+con\s+un\s+tecnico|verific\w*\s+si\s+(?:te\s+|se\s+)?(?:lo|la|los|las)?\s*consegui\w*|ampliarl[oa]\s+con\s+un\s+tecnico)\b/i.test(
    lastAssistantNorm
  );
  const asksForAlternativesInstead = /\b(alternativa|alternativas|otra|otras|otro|otros|muestrame|mostrar)\b/i.test(norm);
  const customerConfirmedTechSourcing = assistantOfferedTechSourcingOrUpgrade && !asksForAlternativesInstead && (/\b(si|claro|dale|ok|okay|por\s*favor|xfa|hazlo|contacta|contactame|envia|manda|quiero|perfecto|esta\s*bien|con\s*el\s*tecnico)\b/i.test(
    norm
  ) || /\b(gb|tb|i3|i5|i7|ryzen|ram|ssd|pulgadas|samsung|apple|macbook|pantalla|galaxy|tab)\b/i.test(norm) && norm.length >= 6);
  if (customerConfirmedTechSourcing) {
    const alertText = `\u{1F514} *\u{1F6D2} SOLICITUD DE EQUIPO / ENCARGO / AMPLIACI\xD3N \u2014 T\xC9CNICO REQUERIDO*

\u{1F464} Cliente: ${conv?.customerName || "WhatsApp"}
\u{1F4F1} Tel\xE9fono: ${stdPhone}
\u{1F4AC} Confirmaci\xF3n / Especificaciones del cliente: "${baseCustomerText}"
\u{1F4CB} Historial reciente (producto y especificaciones solicitadas):
${recentTranscript}

\u{1F449} *Acci\xF3n:* El cliente confirm\xF3 que desea que verifiques si se le consigue el equipo o ampliaci\xF3n con estas especificaciones. Por favor resp\xF3ndele directamente.`;
    const reply = `\u{1F527} *\xA1Perfecto${namePart}!*

Ya le envi\xE9 tu solicitud junto con las especificaciones a nuestro *t\xE9cnico especialista* para que verifique de inmediato si te lo conseguimos y te responda por esta misma v\xEDa con todos los detalles. \xA1Gracias por contactar a *Todo Lapto*! \u{1F60A}`;
    return { reply, technicianAlertText: alertText, pauseAi: false };
  }
  if (asksForHumanOrTechnician) {
    const alertText = `\u{1F514} *\u{1F468}\u200D\u{1F527} CLIENTE SOLICITA ATENCI\xD3N DE UNA PERSONA / T\xC9CNICO*

\u{1F464} Cliente: ${conv?.customerName || "WhatsApp"}
\u{1F4F1} Tel\xE9fono: ${stdPhone}
\u{1F4AC} Mensaje del cliente: "${baseCustomerText}"
\u{1F4CB} Contexto reciente:
${recentTranscript}

\u{1F449} *Acci\xF3n:* Por favor atiende al cliente directamente por WhatsApp o desde el CRM.`;
    const reply = `\u{1F468}\u200D\u{1F527} *\xA1Claro que s\xED${namePart}!*

Acabo de notificar y transferir tu conversaci\xF3n directamente a nuestro *t\xE9cnico especialista y equipo de atenci\xF3n personal* para que te atiendan ahora mismo por esta v\xEDa.

\u23F0 En unos minutos nuestro t\xE9cnico te estar\xE1 respondiendo personalmente. \xA1Gracias por comunicarte con *Todo Lapto*! \u{1F60A}`;
    return { reply, technicianAlertText: alertText, pauseAi: false };
  }
  if (isGeneralRepairQuestion && !isSpecificRepairOrWorkshopQuery && !hasActiveWorkshopThreadInHistory) {
    const alertText = `\u{1F514} *\u{1F527} CONSULTA DE SERVICIO T\xC9CNICO / REPARACI\xD3N*

\u{1F464} Cliente: ${conv?.customerName || "WhatsApp"}
\u{1F4F1} Tel\xE9fono: ${stdPhone}
\u{1F4AC} Mensaje del cliente: "${baseCustomerText}"

\u{1F449} El cliente est\xE1 consultando por reparaci\xF3n de equipos.`;
    const reply = `\u{1F527} *\xA1S\xED${namePart}! Somos Todo Lapto \u2014 Venta y reparaci\xF3n de todo tipo de laptops.*

En nuestro taller especializado realizamos:
\u2022 *Mantenimiento* preventivo y limpieza interna
\u2022 *Actualizaciones* (memoria RAM y discos SSD)
\u2022 *Pantallas* (cambio y reparaci\xF3n)
\u2022 *Bisagras* y carcasas
\u2022 *Todo tipo de fallos* (encendido, carga, placa, teclado, bater\xEDa y sistema)

\u{1F4CD} *Av. Charles de Gaulle No. 133, Santo Domingo Este*.
\xBFCu\xE1l es el problema con tu equipo? Cu\xE9ntanos los detalles y ya mismo le notifico a nuestro *t\xE9cnico especialista* para asistirte. \u{1F60A}`;
    return { reply, technicianAlertText: alertText, pauseAi: false };
  }
  if (isSpecificRepairOrWorkshopQuery || hasActiveWorkshopThreadInHistory) {
    const alertText = `\u{1F514} *\u{1F527} SERVICIO T\xC9CNICO / SEGUIMIENTO DE REPARACI\xD3N \u2014 T\xC9CNICO REQUERIDO*

\u{1F464} Cliente: ${conv?.customerName || "WhatsApp"}
\u{1F4F1} Tel\xE9fono: ${stdPhone}
\u{1F4AC} Mensaje del cliente: "${baseCustomerText}"
\u{1F4CB} Historial reciente del caso:
${recentTranscript}

\u{1F449} *Acci\xF3n:* Por favor responde al cliente sobre su reparaci\xF3n.`;
    const reply = hasRecentTechnicianMessages ? `\u{1F527} *\xA1Mensaje recibido${namePart}!* Ya notifiqu\xE9 directamente al *t\xE9cnico* que est\xE1 a cargo de tu equipo con tu consulta para que te confirme y te explique todos los detalles ahora mismo por aqu\xED. \u{1F60A}` : `\u{1F527} *\xA1Entendido${namePart}! Ya notificamos a nuestro t\xE9cnico especialista.*

Acabo de enviar tu mensaje directamente a nuestro *departamento de servicio t\xE9cnico* para que el t\xE9cnico encargado revise tu caso.

\u{1F4C4} Para agilizar tu atenci\xF3n sin demoras, por favor env\xEDanos tu *n\xFAmero de orden* (se encuentra en la *parte superior de la hoja entregada*) o una *foto de esta* para tener tu historial, equipo y datos listos cuando te atiendan.

\u{1F4CD} Taller y tienda f\xEDsica: *Av. Charles de Gaulle No. 133, Santo Domingo Este*.
\u23F0 Tiempo de respuesta: en los pr\xF3ximos minutos en horario laboral. \xA1Gracias por contactar a *Todo Lapto*! \u{1F60A}`;
    return { reply, technicianAlertText: alertText, pauseAi: false };
  }
  return null;
}
function resolveDirectProductSelectionOrDiscountReply(conv, targetCustomerMsg, baseCustomerText) {
  const customerName = conv?.customerName && !isGenericContactName(conv.customerName) ? conv.customerName.trim() : "";
  const namePart = customerName ? `, ${customerName}` : "";
  const rawQText = (targetCustomerMsg.quotedMessage?.text || "").trim();
  const qText = rawQText.replace(/^🎤\s*"?|"?$/g, "").trim();
  const cleanUserText = (baseCustomerText || "").replace(/^🎤\s*"?|"?$/g, "").trim();
  const isPointerBump = /^([.?!👆⬆️⬇️👉👀]+|esto|esta|este|esa|ese|aquella|aquel|dime|dime\s*a\s*ver|y\s*esto|y\s*esa|y\s*esta|info|precio|cuanto|disponible|me\s*interesa|la\s*quiero)\s*[.?!]*$/i.test(
    cleanUserText
  );
  if (qText && !isPositionalOrNumberSelection(cleanUserText) && !hasSpecificModelCodeInText(cleanUserText)) {
    if (resolveDirectStoreQuestion(cleanUserText, conv, qText)) {
      return null;
    }
    const quotedFamily = detectGenericProductFamily(qText);
    if (quotedFamily && quotedFamily.id !== "laptop" && isPointerBump) {
      return null;
    }
    if (/\b(impresora|impresoras|monitor|monitores|mouse|teclado|cargador|disco|ssd|ram|mochila)\b/i.test(qText) && isPointerBump) {
      return null;
    }
  }
  if ((isAdvisoryOrComparisonQuestion(cleanUserText) || isWarrantyOrPolicyOrFeatureQuestion(cleanUserText)) && !qText) {
    return null;
  }
  const wantsDiscount = isDiscountInquiry(cleanUserText) || Boolean(qText) && isPointerBump && isDiscountInquiry(qText);
  const resolved = resolveCatalogItemAndModelReference(
    conv,
    cleanUserText,
    qText
  );
  if (wantsDiscount) {
    const cleanPhone = (conv?.customerPhone || "").replace(/\D/g, "");
    const stdPhone = cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone;
    const effectiveMsgPreview = qText ? `${cleanUserText} (En referencia a: "${qText.slice(0, 100)}")` : cleanUserText;
    if (resolved?.product) {
      const p = resolved.product;
      const numBadge = resolved.itemNumber ? ` (Opci\xF3n #${resolved.itemNumber})` : "";
      const priceStr = `RD$${p.list_price.toLocaleString()}`;
      const alertText2 = `\u{1F514} *\u{1F4B0} CLIENTE SOLICITA DESCUENTO \u2014 ASESOR REQUERIDO*

\u{1F464} Cliente: ${conv?.customerName || "WhatsApp"}
\u{1F4F1} Tel\xE9fono: ${stdPhone || "No disponible"}
\u{1F4BB} Equipo solicitado: *${p.name}*${numBadge}
\u{1F4B0} Precio en cat\xE1logo: ${priceStr} (Stock: ${p.virtual_available})
\u{1F4AC} Mensaje del cliente: "${effectiveMsgPreview}"

\u{1F449} Por favor comun\xEDcate con el cliente para asistirlo con el descuento.`;
      const reply2 = `\xA1Claro que s\xED${namePart}! \u{1F60A} La *${p.name}* tiene un precio en cat\xE1logo de *${priceStr}* (${p.virtual_available} unidad(es) disponible(s)).

Ya le pas\xE9 tu consulta a uno de nuestros *asesores de ventas* \u{1F468}\u200D\u{1F4BC} para que te escriba por esta misma v\xEDa en unos minutos y te ayude personalmente con el descuento. \xA1Estamos a tu orden! \u{1F64C}`;
      return { reply: reply2, advisorAlertText: alertText2 };
    }
    const alertText = `\u{1F514} *\u{1F4B0} CLIENTE SOLICITA DESCUENTO \u2014 ASESOR REQUERIDO*

\u{1F464} Cliente: ${conv?.customerName || "WhatsApp"}
\u{1F4F1} Tel\xE9fono: ${stdPhone || "No disponible"}
\u{1F4AC} Mensaje del cliente: "${effectiveMsgPreview}"

\u{1F449} Por favor comun\xEDcate con el cliente para asistirlo con su solicitud de descuento.`;
    const reply = `\xA1Claro que s\xED${namePart}! \u{1F60A} Ya le pas\xE9 tu solicitud a uno de nuestros *asesores de ventas* \u{1F468}\u200D\u{1F4BC} para que te atienda personalmente por aqu\xED en unos minutos y te ayude con el descuento. \xA1Estamos a tu orden! \u{1F64C}`;
    return { reply, advisorAlertText: alertText };
  }
  if (isRecommendationRequest(cleanUserText)) {
    return null;
  }
  if (isQuotationOrPurchaseIntent(cleanUserText)) {
    return null;
  }
  if (resolved?.product && (!isPointerBump || Boolean(qText))) {
    const p = resolved.product;
    const condBadge = p.condition === "Nuevo" ? "\u2728 Nuevo de Caja (Garant\xEDa 1 a\xF1o)" : "\u267B\uFE0F Reacondicionado Clase A (Garant\xEDa 6 meses)";
    const specsLine = p.specsSummary || p.description_sale ? `
\u2699\uFE0F *Especificaciones:* ${p.specsSummary || p.description_sale}` : "";
    const benefitPitch = buildHumanBenefitPitch(p);
    const benefitLine = benefitPitch ? `
\u{1F4A1} *Rendimiento:* ${benefitPitch}` : "";
    const useLine = !benefitLine && p.useCases && p.useCases.length > 0 ? `
\u{1F3AF} *Ideal para:* ${p.useCases.join(" \xB7 ")}` : "";
    const urlLine = p.website_url ? `
\u{1F517} https://todolapto.com.do${p.website_url}` : "";
    const rdNow = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
    const storeLine = rdNow.isOpen ? `\u{1F4CD} La tenemos disponible ahora mismo en nuestra tienda f\xEDsica de la *Av. Charles de Gaulle No. 133* (abiertos hasta las 6:00 PM) o con env\xEDo a domicilio con pago contra entrega en Santo Domingo \u{1F69A}.` : `\u{1F4CD} La tenemos disponible en nuestra tienda f\xEDsica de la *Av. Charles de Gaulle No. 133* (abrimos ${rdNow.nextOpeningStr}) y contamos con env\xEDo a domicilio con pago contra entrega en Santo Domingo \u{1F69A}.`;
    const actualSpecsText = (p.specsSummary || p.description_sale || "").trim();
    const productHaystack = `${p.name} ${actualSpecsText}`.toLowerCase();
    const requestedCapacityMatches = Array.from(
      cleanUserText.matchAll(/\b(8|16|32|128|256|512)\s*gb\b|\b(1|2)\s*tb\b/gi)
    );
    const missingSpecs = [];
    for (const m of requestedCapacityMatches) {
      const capToken = m[0].replace(/\s+/g, "").toLowerCase();
      const capNum = (m[1] || m[2] || "").toLowerCase();
      const capUnit = m[2] ? "tb" : "gb";
      const hasCap = new RegExp(`\\b${capNum}\\s*${capUnit}\\b`, "i").test(productHaystack);
      if (!hasCap && !missingSpecs.includes(capToken.toUpperCase())) {
        missingSpecs.push(m[0].trim().toUpperCase());
      }
    }
    const upgradeNote = missingSpecs.length === 0 && /\b(agotad[oa]|16\s*gb|32\s*gb|512\s*gb|1\s*tb|ampliar|ampliaci[oó]n|modificar|subir\s*(?:a|la)\s*ram|m[aá]s\s*(?:ram|disco|almacenamiento))\b/i.test(
      cleanUserText
    ) ? `

\u{1F4A1} *Personalizaci\xF3n disponible:* Aunque en la web veas alguna variante como *Agotado*, **s\xED tenemos el equipo base disponible** y nuestro equipo t\xE9cnico te instala la ampliaci\xF3n de memoria RAM (a 16 GB o 32 GB) o disco SSD que necesites pagando \xFAnicamente la diferencia indicada en la p\xE1gina. Si quieres personalizarla, dime y te comunico con un t\xE9cnico.` : "";
    const introLine = missingSpecs.length > 0 ? `\xA1Hola${namePart}! \u{1F60A} La *${p.name}* que tenemos disponible en stock viene con *${actualSpecsText || "la configuraci\xF3n publicada"}* (no trae ${missingSpecs.join(" / ")} de f\xE1brica), **pero s\xED se puede modificar y ampliar a ${missingSpecs.join(" / ")}** pagando la diferencia. Si te interesa ampliarla, dime y **te pongo en contacto con un t\xE9cnico** para coordinarlo de una vez. \u{1F527}

Aqu\xED tienes sus detalles actuales:` : `\xA1Claro que s\xED${namePart}! \u{1F60A} Aqu\xED tienes los detalles de la *${p.name}*:`;
    const reply = `${introLine}

\u{1F4BB} *${p.name}*
\u{1F4B0} *Precio:* *RD$${p.list_price.toLocaleString()}* | \u{1F4E6} *Stock:* ${p.virtual_available} unidad(es) disponible(s)
\u{1F3F7}\uFE0F *Condici\xF3n:* ${condBadge}${specsLine}${benefitLine}${useLine}${urlLine}${upgradeNote}

${storeLine}

\xBFTe la dejamos apartada para pasar hoy por el local o prefieres que coordinemos el env\xEDo a tu direcci\xF3n? \u{1F6D2}`;
    return { reply, selectedProduct: p };
  }
  return null;
}
function resolveQuotedMessageDirectReply(conv, targetCustomerMsg) {
  const quoted = targetCustomerMsg.quotedMessage;
  if (!quoted) return null;
  const rawQText = (quoted.text || quoted.aiAnalysis || "").trim();
  const qText = rawQText.replace(/^🎤\s*"?|"?$/g, "").trim();
  const rawUserText = (targetCustomerMsg.transcription || targetCustomerMsg.content || "").trim();
  const userText = rawUserText.replace(/^🎤\s*"?|"?$/g, "").trim();
  const lowerUser = userText.toLowerCase();
  const lowerQuote = qText.toLowerCase();
  const customerName = conv?.customerName && !isGenericContactName(conv.customerName) ? conv.customerName.trim() : "";
  const namePart = customerName ? `, ${customerName}` : "";
  const isShortOrPointer = /^([.?!👆⬆️⬇️👉👀]+|esto|esta|este|esa|ese|info|precio|cuanto|disponible|me\s*interesa|la\s*quiero|dime|dime\s*a\s*ver|y\s*esto)\s*[.?!]*$/i.test(userText);
  const isStickerOrLaughter = targetCustomerMsg.type === "sticker" || userText.includes("[El cliente envi\xF3 un STICKER") || userText.includes("[cliente envi\xF3 un sticker") || /^(jajaja|jejeje|jaja|jeje|😂|🤣|😹|xd|gracioso|lol)+$/i.test(userText.replace(/\s+/g, ""));
  if (isStickerOrLaughter) {
    return `\xA1Jajaja! \u{1F602} \xA1Saludos${namePart}! \xBFEn qu\xE9 te podemos colaborar hoy? Cu\xE9ntanos si buscas alguna laptop, impresora o accesorio y con gusto te pasamos las opciones disponibles de inmediato. \u{1F4BB}\u2728`;
  }
  const isConversationalAck = /^(ahhh?\s*bueno|ps\s*mejor|pues\s*mejor|ok|okay|esta\s*bien|ta\s*bien|perfecto|excelente|entendido|listo|de\s*acuerdo|ya\s*veo|comprendo|chevere|así\s*mismo)\b/i.test(lowerUser);
  if (isConversationalAck && lowerUser.length < 50) {
    return `\xA1As\xED mismo es! \u{1F44D} Quedamos atentos por aqu\xED para cuando gustes apartar tu pedido o pasar por nuestra tienda f\xEDsica en la *Av. Charles de Gaulle No. 133*. \xA1Siempre a la orden en Todo Lapto${namePart}! \u{1F60A}`;
  }
  const isGreetingQuote = lowerQuote.includes("bienvenido a *todo lapto*") || lowerQuote.includes("en qu\xE9 te podemos ayudar hoy");
  if (isGreetingQuote) {
    if (isSimpleConversationalMessage(userText, false) || lowerUser.length < 15) {
      return `\xA1A tu orden${namePart}! \u{1F60A} Dime si andas buscando alguna laptop, impresora, monitor o accesorio o tu presupuesto y te paso las opciones disponibles de inmediato. \u{1F4BB}\u2728`;
    }
  }
  const storeQuotedReply = resolveDirectStoreQuestion(userText, conv, qText);
  if (storeQuotedReply) {
    return storeQuotedReply;
  }
  if (qText && (isShortOrPointer || lowerUser.length <= 25)) {
    const quotedCatalogReply = resolveDirectCatalogReply(qText, conv, false);
    if (quotedCatalogReply) {
      return quotedCatalogReply;
    }
  }
  const isMultiItemCatalogQuote = lowerQuote.includes("*1.*") && lowerQuote.includes("*2.*") && lowerQuote.includes("*3.*");
  if (isMultiItemCatalogQuote) {
    const resolvedFromCatalog = resolveCatalogItemAndModelReference(conv, userText, "");
    if (resolvedFromCatalog?.product) {
      const sel = resolveDirectProductSelectionOrDiscountReply(conv, targetCustomerMsg, userText);
      if (sel?.reply) return sel.reply;
    }
    const isShortOrPointer2 = /^([.?!👆⬆️⬇️👉👀]+|esto|esta|este|esa|ese|info|precio|cuanto|disponible|me\s*interesa|la\s*quiero|dime)\s*[.?!]*$/i.test(userText);
    if (isShortOrPointer2) {
      return `\xA1Claro que s\xED${namePart}! \u{1F60A} \xBFCu\xE1l de los modelos de la lista (por ejemplo *la #1*, *la #8* o *la \xFAltima*) es el que te interesa para pasarte los detalles o apart\xE1rtelo de inmediato? \u{1F4BB}\u{1F6D2}`;
    }
    return null;
  }
  const resolvedQuotedProd = resolveCatalogItemAndModelReference(conv, userText, qText);
  if (resolvedQuotedProd?.product) {
    const matchedProd = resolvedQuotedProd.product;
    const conditionText = matchedProd.condition === "Nuevo" ? "\u2728 Nuevo de Caja (Garant\xEDa 1 a\xF1o)" : "\u267B\uFE0F Reacondicionada Clase A (Garant\xEDa 6 meses)";
    const specsLine = matchedProd.specsSummary || matchedProd.description_sale || "";
    const priceFormatted = `RD$${matchedProd.list_price.toLocaleString()}`;
    const urlLine = matchedProd.website_url ? `
\u{1F517} https://todolapto.com.do${matchedProd.website_url}` : "";
    const rdNow = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
    const scheduleSuffix = rdNow.isOpen ? "Estamos abiertos ahora mismo en nuestra tienda f\xEDsica de la *Av. Charles de Gaulle No. 133* hasta las 6:00 PM." : `Nuestra tienda f\xEDsica en la *Av. Charles de Gaulle No. 133* abre ${rdNow.nextOpeningStr}.`;
    return `\xA1Claro que s\xED${namePart}! \u{1F60A} Con respecto a la *${matchedProd.name}*:

\u{1F4B0} *Precio:* *${priceFormatted}* (${matchedProd.virtual_available} unidad(es) en stock real)
\u{1F3F7}\uFE0F *Condici\xF3n:* ${conditionText}
\u2699\uFE0F *Especificaciones:* ${specsLine}${urlLine}

\u{1F3EA} ${scheduleSuffix} Contamos con retiro directo en tienda y servicio de env\xEDo a domicilio con pago contra entrega en Santo Domingo \u{1F69A}.

\xBFDeseas que te la apartemos para pasar a buscarla o prefieres env\xEDo a tu direcci\xF3n? \u{1F6D2}`;
  }
  return null;
}
function isGeneralStoreOfferOrCategoriesQuery(raw) {
  if (!raw) return false;
  const norm = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return /\b(cuales\s+productos|que\s+productos|productos\s+tienes|productos\s+tienen|ofreceme\s+tus\s+productos|ofreceme\s+tus\s+servicios|tus\s+productos|tus\s+servicios|sus\s+productos|sus\s+servicios|muestr[ae]\w*\s+(?:tus|sus|los)?\s*(?:productos|servicios)|ver\s+(?:tus|sus|los)?\s*(?:productos|servicios)|que\s+servicios|servicios\s+tienes|servicios\s+ofrecen|que\s+venden|que\s+ofrecen|que\s+articulos|que\s+tienen\s+en\s+venta|[qk]\s+(?:tu\s+)?(?:vende[ns]?|ofrece[ns]?|tiene[ns]?)|lo\s+[qk]\s+(?:vende[ns]?|ofrece[ns]?|tiene[ns]?))\b/i.test(
    norm
  );
}
function buildGeneralStoreOfferSummary(conv, rawQuery = "") {
  const customerName = conv?.customerName && !isGenericContactName(conv.customerName) ? conv.customerName.trim() : "";
  const namePart = customerName ? `, ${customerName}` : "";
  const inStock = products.filter((p) => p.virtual_available > 0 && p.list_price > 1);
  const laptops = [...inStock.filter((p) => p.category === "laptop")].sort((a, b) => a.list_price - b.list_price);
  const printers = [...inStock.filter((p) => p.category === "impresora" && !isCableOrWiringItem(p.name, p.odooCategory))].sort((a, b) => a.list_price - b.list_price);
  const monitors = [...inStock.filter((p) => p.category === "monitor" && !isCableOrWiringItem(p.name, p.odooCategory) && p.list_price >= 1500)].sort((a, b) => a.list_price - b.list_price);
  const minLaptop = laptops[0]?.list_price || 4e3;
  const maxLaptop = laptops[laptops.length - 1]?.list_price || 28e3;
  const minPrinter = printers[0]?.list_price || 2500;
  const minMonitor = monitors[0]?.list_price || 3500;
  const asksServices = /\bservicios?\b/i.test(rawQuery);
  if (asksServices) {
    return `\xA1Con gusto${namePart}! \u{1F60A} *Somos Todo Lapto \u2014 Venta y reparaci\xF3n de todo tipo de laptops.*

\u{1F527} *Servicios de Reparaci\xF3n y Taller Especializado:*
\u2022 *Mantenimiento* preventivo y limpieza interna
\u2022 *Actualizaciones* (aumento de memoria RAM y discos SSD)
\u2022 *Pantallas* (cambio y reparaci\xF3n)
\u2022 *Bisagras* y reparaci\xF3n de carcasa
\u2022 *Todo tipo de fallos* (encendido, carga, placa, teclado, bater\xEDa y sistema)

\u{1F4BB} *Venta de Equipos y Accesorios en Stock Real:*
\u2022 *Laptops y Chromebooks (${laptops.length} modelos):* desde *RD$${minLaptop.toLocaleString()}* hasta *RD$${maxLaptop.toLocaleString()}* (con garant\xEDa de 6 meses a 1 a\xF1o).
\u2022 *Impresoras (${printers.length} modelos):* desde *RD$${minPrinter.toLocaleString()}*.
\u2022 *Monitores (${monitors.length} modelos):* desde *RD$${minMonitor.toLocaleString()}*.
\u2022 *Accesorios:* Discos SSD, memorias RAM, cargadores, bater\xEDas, mochilas, mouse y teclados.

\u{1F4CD} Estamos en la *Av. Charles de Gaulle No. 133, Santo Domingo Este*. \xBFBuscas reparar un equipo o ver alguna categor\xEDa de productos? \u{1F60A}`;
  }
  return `\xA1Con gusto${namePart}! \u{1F60A} *Somos Todo Lapto \u2014 Venta y reparaci\xF3n de todo tipo de laptops.* En stock real tenemos:

\u{1F4BB} *1. Laptops y Chromebooks (${laptops.length} modelos):* desde *RD$${minLaptop.toLocaleString()}* hasta *RD$${maxLaptop.toLocaleString()}* (Dell Latitude, Lenovo ThinkPad, HP ProBook, Asus, Acer \u2014 Reacondicionadas Clase A con 6 meses de garant\xEDa y Nuevas con 1 a\xF1o).
\u{1F5A8}\uFE0F *2. Impresoras (${printers.length} modelos):* desde *RD$${minPrinter.toLocaleString()}*.
\u{1F5A5}\uFE0F *3. Monitores (${monitors.length} modelos):* desde *RD$${minMonitor.toLocaleString()}*.
\u2328\uFE0F *4. Accesorios y Mejoras:* Discos SSD, memorias RAM, cargadores originales, bater\xEDas, mochilas, mouse y teclados.
\u{1F527} *5. Taller y Servicio T\xE9cnico:* Mantenimiento, actualizaciones (RAM/SSD), pantallas, bisagras y reparaci\xF3n de todo tipo de fallos en la *Av. Charles de Gaulle No. 133*.

\xBFCu\xE1l categor\xEDa te interesa ver completa o qu\xE9 equipo necesitas reparar o comprar? \u{1F6D2}`;
}
function resolveDirectCatalogReply(rawText, conv, hasQuote = false) {
  if (hasQuote) return null;
  const cleaned = (rawText || "").trim();
  if (!cleaned || cleaned.length > 160) return null;
  if (isRepairOrWorkshopMessage(cleaned)) return null;
  if (isGeneralStoreOfferOrCategoriesQuery(cleaned)) {
    return buildGeneralStoreOfferSummary(conv, cleaned);
  }
  if (isCustomerSellingOrStoreBuyingQuery(cleaned)) {
    return null;
  }
  if (isSimpleConversationalMessage(cleaned) || isRecommendationRequest(cleaned) || isAdvisoryOrComparisonQuestion(cleaned) || isWarrantyOrPolicyOrFeatureQuestion(cleaned) || Boolean(detectSalesObjectionType(cleaned))) {
    return null;
  }
  if (/\b(apartar|ap[aá]rtame|lo\s*quiero|la\s*quiero|me\s*llevo|comprar|hacer\s*pedido|mi\s*direcci[oó]n|env[ií]amelo|m[aá]ndamelo|calle|sector|avenida|residencial|urbanizaci[oó]n|contra\s*entrega|ya\s*transfer[ií]|comprobante)\b/i.test(
    cleaned
  )) {
    return null;
  }
  const customerName = conv?.customerName && !isGenericContactName(conv.customerName) ? conv.customerName.trim() : "";
  const namePart = customerName ? `, ${customerName}` : "";
  const trailingCustomerMsgs = [];
  if (conv?.messages && conv.messages.length > 0) {
    for (let i = conv.messages.length - 1; i >= 0; i--) {
      const m = conv.messages[i];
      if (m.sender !== "customer") break;
      const txt = (m.transcription || m.content || "").trim();
      if (txt) trailingCustomerMsgs.unshift(txt);
      if (trailingCustomerMsgs.length >= 3) break;
    }
  }
  const isShortFollowUp = cleaned.length <= 40 && /^(?:tienes|tienen|hay|cu[aá]les|cuales|cu[aá]l|cual|dime|mu[eé]strame|env[ií]ame|m[aá]ndame|a\s*ver|info|precio|cu[aá]nto|\?|\s)+$/i.test(
    cleaned
  );
  const effectiveQuery = isShortFollowUp && trailingCustomerMsgs.length > 1 ? trailingCustomerMsgs.join(" ") : cleaned;
  const recentHistoryText = (conv?.messages || []).filter((m) => m.sender === "customer").slice(-5).map((m) => (m.transcription || m.content || "").trim()).filter(Boolean).reverse().join("\n");
  const highlight = getRelevantProductsHighlight(effectiveQuery, "", recentHistoryText);
  if (!highlight) return null;
  const catalogBlock = highlight.match(/<!-- \[CATALOG_BLOCK_START\] -->\s*([\s\S]*?)\s*<!-- \[CATALOG_BLOCK_END\] -->/);
  if (catalogBlock && catalogBlock[1]?.trim()) {
    return catalogBlock[1].trim();
  }
  const markerIdx = highlight.indexOf("):\n\n");
  if (markerIdx !== -1) {
    const listPart = highlight.slice(markerIdx + 4).trim();
    if (listPart) {
      return `\xA1Claro que s\xED${namePart}! \u{1F60A} Aqu\xED tienes las opciones disponibles en stock real en *Todo Lapto*:

${listPart}`;
    }
  }
  const directMatchMarker = "encontrados) ===\n";
  const directIdx = highlight.indexOf(directMatchMarker);
  if (directIdx !== -1) {
    const listPart = highlight.slice(directIdx + directMatchMarker.length).trim();
    if (listPart) {
      return `\xA1Claro que s\xED${namePart}! \u{1F60A} Aqu\xED tienes las opciones disponibles en stock real en *Todo Lapto*:

${listPart}

*\xBFCu\xE1l de estas opciones te interesa? Te lo aparto ahora mismo para entrega o retiro en tienda.* \u{1F6D2}`;
    }
  }
  if (highlight.includes("=== \u26A0\uFE0F SIN STOCK ACTUAL PARA")) {
    const genericFamily = detectGenericProductFamily(cleaned.toLowerCase());
    const famLabel = genericFamily?.label || "ese producto";
    return `Por el momento no tenemos unidades disponibles de *${famLabel}* en stock f\xEDsico${namePart}. \xBFBuscas alg\xFAn otro equipo, laptop o accesorio en el que te podamos colaborar hoy? \u{1F60A}`;
  }
  return null;
}
function buildFastConversationalSystemInstruction(conv) {
  const customerName = conv?.customerName && !isGenericContactName(conv.customerName) ? conv.customerName : "";
  const rdNow = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
  return `Eres el asistente oficial de ventas de **Todo Lapto** en Rep\xFAblica Dominicana (WhatsApp).
Fecha y hora actual en RD: ${rdNow.fullDateStr} \xB7 ${rdNow.time12} (America/Santo_Domingo UTC-4).
Cliente actual: ${customerName || "Cliente de WhatsApp"}.

\u26A0\uFE0F REGLA ESTRICTA DE RESPUESTA R\xC1PIDA Y CONCISA (M\xC1XIMO 1 A 2 L\xCDNEAS):
1. El cliente acaba de enviar \xFAnicamente un saludo o mensaje corto de cortes\xEDa (sin pedir ning\xFAn producto a\xFAn).
2. Responde de inmediato en **1 a 2 l\xEDneas cortas como m\xE1ximo**, directo al grano, amable y natural:
   - Si es un saludo ("Saludos", "Hola", "Buenas", "Buenos d\xEDas", etc.):
     "\xA1Saludos${customerName ? `, ${customerName}` : ""}! \u{1F60A} Bienvenido a *Todo Lapto*. \xBFEn qu\xE9 te podemos ayudar hoy? \xBFBuscas alguna laptop, impresora o accesorio en espec\xEDfico?"
   - Si es un agradecimiento o confirmaci\xF3n ("Gracias", "Ok", "Perfecto", "Est\xE1 bien"):
     "\xA1Siempre a tu orden en *Todo Lapto*! \u{1F60A} Cualquier consulta adicional aqu\xED estamos para servirte."
3. **ESTRICTAMENTE PROHIBIDO:**
   - \u274C PROHIBIDO enviar listas de laptops, precios o enlaces cuando el cliente solo salud\xF3.
   - \u274C PROHIBIDO decir "Actualmente estamos cerrados" en un saludo sencillo.`;
}
function buildMasterSalesSystemInstruction(conv, latestQuery = "") {
  const lastMsg = conv?.messages[conv.messages.length - 1];
  const hasQuote = Boolean(lastMsg?.quotedMessage?.text?.trim());
  if (isSimpleConversationalMessage(latestQuery, hasQuote)) {
    return buildFastConversationalSystemInstruction(conv);
  }
  let customMasterPrompt = (appConfig.aiProvider?.systemPrompt || "").trim();
  if (customMasterPrompt && (customMasterPrompt.includes("contin\xFAa enumerando") || !customMasterPrompt.includes("CASO C \u2014 CUANDO EL CLIENTE PIDE HABLAR CON UNA PERSONA") || !customMasterPrompt.includes("JERARQU\xCDA ESTRICTA DE DECISI\xD3N") || !customMasterPrompt.includes("FLUJO DE ENCARGO CON T\xC9CNICO V4") || !customMasterPrompt.includes("POL\xCDTICA DE TARJETA DE CR\xC9DITO V5") || !customMasterPrompt.includes("GARANT\xCDA DE EQUIPOS Y CARGADORES V6") || !customMasterPrompt.includes("MODO VENDEDOR V7"))) {
    customMasterPrompt = OFFICIAL_TODO_LAPTO_MASTER_PROMPT;
    if (appConfig.aiProvider) {
      appConfig.aiProvider.systemPrompt = OFFICIAL_TODO_LAPTO_MASTER_PROMPT;
    }
  }
  const rawTemplate = customMasterPrompt.length > 200 ? customMasterPrompt : OFFICIAL_TODO_LAPTO_MASTER_PROMPT;
  const extraCustomInstructions = (appConfig.aiProvider?.customInstructions || "").trim();
  const cleanPhone = (conv?.customerPhone || "").replace(/\D/g, "");
  const detectedPhone = cleanPhone.length >= 10 && cleanPhone.length <= 13 ? cleanPhone.length === 10 ? `1${cleanPhone}` : cleanPhone : "NO DISPONIBLE";
  const quotedContext = [
    lastMsg?.quotedMessage?.text || "",
    lastMsg?.quotedMessage?.aiAnalysis || ""
  ].filter(Boolean).join("\n");
  const recentConversationText = (conv?.messages || []).filter((m) => m.sender === "customer").slice(-6).reverse().map((m) => [m.transcription || m.content || "", m.aiAnalysis || ""].filter(Boolean).join(" ")).join("\n");
  const isRepairQuery = isRepairOrWorkshopMessage(latestQuery);
  const isQuotationQuery = !isRepairQuery && isQuotationOrPurchaseIntent(latestQuery);
  const customerOwnWords = extractCustomerOwnWords(latestQuery);
  const salesObjection = detectSalesObjectionType(latestQuery);
  const isRecommendationQuery = isAdvisorModeQuery(customerOwnWords);
  const relevantHighlight = isRepairQuery || isRecommendationQuery ? "" : getRelevantProductsHighlight(latestQuery, quotedContext, recentConversationText);
  const inStock = products.filter((p) => p.virtual_available > 0 && p.list_price > 1);
  const inStockCount = inStock.length;
  const laptopCount = inStock.filter((p) => p.category === "laptop").length;
  const monitorCount = inStock.filter((p) => p.category === "monitor").length;
  const printerCount = inStock.filter((p) => p.category === "impresora").length;
  const alreadyOfferedUpsell = (conv?.messages || []).some(
    (m) => m.sender !== "customer" && /(\blo\s*agregamos\b|\bagregamos\s+a\s+tu\s+pedido\b|\bpor\s+cierto,?\s+tenemos\b)/i.test(m.content || "")
  );
  const upsellCandidates = [];
  if (!alreadyOfferedUpsell) {
    const affordableAcc = [...inStock.filter((p) => p.category === "accesorio" && p.list_price >= 200 && p.list_price <= 2200)].sort(
      (a, b) => a.list_price - b.list_price
    );
    const realMouse = affordableAcc.find((p) => /\bmouse\b/i.test(p.name) && !/\b(pad|alfombrilla)\b/i.test(p.name));
    const realBag = affordableAcc.find((p) => /\b(mochila|bulto|maletin|maletín|funda\s*(?:para\s*)?laptop)\b/i.test(p.name));
    const realCooler = affordableAcc.find((p) => /\b(cooling\s*pad|base\s*enfriadora|cooler\s*(?:para\s*)?laptop|soporte\s*(?:plegable\s*)?(?:para\s*)?laptop)\b/i.test(p.name));
    for (const item of [realMouse, realBag, realCooler]) {
      if (item && !upsellCandidates.includes(item)) upsellCandidates.push(item);
    }
  }
  const upsellBlockForClosing = upsellCandidates.length > 0 ? `
- \u{1F392} [UPSELL REAL EN STOCK ODOO \u2014 OFRECE SOLO 1 VEZ SIN INSISTIR]: Si el cliente est\xE1 confirmando una laptop y a\xFAn no ha elegido m\xE9todo de pago/direcci\xF3n, ofr\xE9cele brevemente UNO de estos accesorios reales en stock: ${upsellCandidates.map((u) => `*${u.name}* por *RD$${u.list_price.toLocaleString()}* [ID: ${u.id}, Stock: ${u.virtual_available}]`).join(" | ")} (ej. *"\u{1F392} Por cierto, tenemos ${upsellCandidates[0].name} en RD$${upsellCandidates[0].list_price.toLocaleString()} \u2014 \xBFlo agregamos a tu pedido?"*). Si dice que no, contin\xFAa de inmediato sin insistir.` : "";
  const quotationDirective = isQuotationQuery ? `

\u{1F9FE} [MODO CIERRE DE VENTA / GENERACI\xD3N DE COTIZACI\xD3N EN ODOO ACTIVO]:
- El mensaje ACTUAL del cliente ("${latestQuery.slice(0, 140)}") es una solicitud de COTIZACI\xD3N o CONFIRMACI\xD3N DE PEDIDO (Ruta B del Prompt Principal).
- Ignora temas de reparaci\xF3n anteriores si el cliente ahora est\xE1 pidiendo o confirmando la compra/cotizaci\xF3n de un producto.
- Si ya tienes el producto, tel\xE9fono verificado (${detectedPhone}) y modalidad/direcci\xF3n, incluye al inicio de tu respuesta el bloque <crm_tools> con odoo_buscar_cliente, odoo_crear_cliente, odoo_crear_cotizacion, registrar_pedido y notificar_equipo, e incluye en tu mensaje "\u{1F9FE} Ref. de pedido: #[ID de cotizaci\xF3n]".${upsellBlockForClosing}` : "";
  const laptopsSorted = [...inStock.filter((p) => p.category === "laptop")].sort((a, b) => a.list_price - b.list_price);
  const minLaptop = laptopsSorted[0]?.list_price || 4e3;
  const maxLaptop = laptopsSorted[laptopsSorted.length - 1]?.list_price || 24500;
  const printersSorted = [...inStock.filter((p) => p.category === "impresora" && !isCableOrWiringItem(p.name, p.odooCategory))].sort((a, b) => a.list_price - b.list_price);
  const minPrinter = printersSorted[0]?.list_price || 2500;
  const monitorsSorted = [...inStock.filter((p) => p.category === "monitor" && !isCableOrWiringItem(p.name, p.odooCategory) && p.list_price >= 1500)].sort((a, b) => a.list_price - b.list_price);
  const minMonitor = monitorsSorted[0]?.list_price || 2e3;
  const isWarrantyPolicyQuery = isWarrantyOrPolicyOrFeatureQuestion(latestQuery);
  const advisoryCandidates = getAdvisoryCandidates(customerOwnWords, recentConversationText);
  const advisoryInventoryBlock = `INVENTARIO REAL EN STOCK \u2014 ${advisoryCandidates.label} (${advisoryCandidates.items.length} modelos; \xFAnica fuente v\xE1lida de modelos, specs, precios y enlaces):
${formatAdvisoryInventory(advisoryCandidates.items)}${advisoryCandidates.omittedBasic.length > 0 ? `
EQUIPOS B\xC1SICOS EN STOCK QUE NO SIRVEN PARA ESTE USO (no los recomiendes; si pregunta por uno de ellos, dile que no le sirve): ${advisoryCandidates.omittedBasic.map((p) => p.name).join(", ")}` : ""}`;
  const rescueBasic = laptopsSorted.find((p) => isBasicOrLowEndLaptop(p));
  const rescueMidEntry = laptopsSorted.find((p) => !isBasicOrLowEndLaptop(p) && p.list_price >= 1e4 && p.list_price <= 14999);
  const rescueBestValueI5 = laptopsSorted.find(
    (p) => !isBasicOrLowEndLaptop(p) && p !== rescueMidEntry && /\bi5\b/i.test(`${p.name} ${p.specsSummary || ""}`)
  );
  const rescueList = [rescueBasic, rescueMidEntry, rescueBestValueI5].filter(Boolean);
  const budgetRescueSample = (rescueList.length > 0 ? rescueList : laptopsSorted.slice(0, 3)).map((p, idx) => formatWhatsAppProductBlock(p, idx)).join("\n\n");
  const compactOverview = isRepairQuery ? `\u{1F527} [MODO SERVICIO T\xC9CNICO / REPARACI\xD3N ACTIVO]:
- El cliente est\xE1 consultando por un equipo en reparaci\xF3n o servicio t\xE9cnico ("${latestQuery.slice(0, 120)}").
- EST\xC1 TERMINANTEMENTE PROHIBIDO mostrar cat\xE1logos o precios de laptops en venta.
- Aplica exclusivamente la SECCI\xD3N 20 del Prompt Principal (Escalamiento a T\xE9cnico 18492588738).` : salesObjection === "price" ? `\u{1F3AF} [MODO RESCATE DE OBJECI\xD3N DE PRECIO ACTIVO]:
- El cliente indic\xF3 que el precio le resulta alto o busca algo m\xE1s econ\xF3mico ("${latestQuery.slice(0, 120)}").
- Valida con empat\xEDa ("\xA1Te entiendo perfecto! Busquemos una opci\xF3n que se ajuste c\xF3moda a tu bolsillo"), preg\xFAntale qu\xE9 presupuesto aproximado tiene en mente y mu\xE9strale de inmediato estas 3 opciones reales m\xE1s econ\xF3micas en stock:

${budgetRescueSample}` : salesObjection === "condition_trust" ? `\u{1F3AF} [MODO MANEJO DE OBJECI\xD3N DE CONFIANZA / EQUIPO REACONDICIONADO ACTIVO]:
- El cliente tiene dudas sobre comprar un equipo usado/reacondicionado ("${latestQuery.slice(0, 120)}").
- Responde en 3 a 4 l\xEDneas transmitiendo total seguridad: no son laptops caseras reparadas, sino **equipos corporativos importados Grado A** (ThinkPad, Latitude, ProBook), evaluados en **25 puntos t\xE9cnicos**, con **6 meses de garant\xEDa certificada por escrito** y respaldo f\xEDsico directo en nuestra tienda de la *Av. Charles de Gaulle No. 133* (donde puede probarla antes de llevarla, o recibirla contra entrega en Santo Domingo).` : salesObjection === "shipping_trust" ? `\u{1F3AF} [MODO MANEJO DE OBJECI\xD3N DE CONFIANZA EN ENV\xCDO / TRANSFERENCIA ACTIVO]:
- El cliente expresa temor de transferir antes de recibir en el interior ("${latestQuery.slice(0, 120)}").
- Responde en 3 a 4 l\xEDneas con total transparencia: somos tienda f\xEDsica establecida en la *Av. Charles de Gaulle No. 133, Santo Domingo Este* (con cuentas empresariales oficiales a nombre de **Todo Lapto' SRL**), antes de despachar por MetroPac o Caribe Tours le enviamos **video en vivo del equipo encendido con su nombre escrito**, o si tiene alg\xFAn familiar en Santo Domingo puede pasar personalmente por el local o recibirlo con pago contra entrega.` : salesObjection === "hesitation" ? `\u{1F3AF} [MODO RESCATE SUAVE DE INDECISI\xD3N ACTIVO]:
- El cliente dijo que lo va a pensar o consultar ("${latestQuery.slice(0, 120)}").
- NUNCA lo despidas en seco con un simple "Ok". Responde con calidez y cero presi\xF3n en 2 a 3 l\xEDneas: "\xA1Claro que s\xED, t\xF3mate tu tiempo sin compromiso! \u{1F60A} Solo para ayudarte mejor: \xBFte qued\xF3 alguna duda sobre las caracter\xEDsticas o la garant\xEDa de 6 meses, o prefieres que veamos alguna opci\xF3n m\xE1s econ\xF3mica?"` : isWarrantyPolicyQuery ? `\u{1F6E1}\uFE0F [MODO CONSULTA DE GARANT\xCDA / POL\xCDTICA / DUDA DE PRODUCTO ACTIVO]:
- El cliente est\xE1 haciendo una pregunta puntual de garant\xEDa, cambio por da\xF1o/falla, devoluci\xF3n o caracter\xEDstica incluida ("${latestQuery.slice(0, 120)}").
- EST\xC1 TERMINANTEMENTE PROHIBIDO enviar cat\xE1logos de cargadores, laptops o listas de productos.
- Responde DIRECTAMENTE a su pregunta en 2 a 4 l\xEDneas claras seg\xFAn la SECCI\xD3N 31 y SECCI\xD3N 32:
  * Productos nuevos de caja (equipos, cargadores y accesorios nuevos): **1 a\xF1o de garant\xEDa**.
  * Productos reacondicionados Clase A (y el cargador incluido con la laptop): **6 meses de garant\xEDa certificada por escrito**.
  * Si el cargador o equipo presenta una falla de funcionamiento dentro de su per\xEDodo de garant\xEDa (y no es por da\xF1o f\xEDsico, golpes, cables partidos o alto voltaje), **s\xED se eval\xFAa en nuestro taller y se cambia o resuelve bajo garant\xEDa**.
  * Si el cliente ya compr\xF3 con nosotros y le est\xE1 fallando, p\xEDdele su **n\xFAmero de orden** (en la **parte superior de la hoja entregada**) o una **foto de la hoja** (recepci\xF3n de garant\xEDas: lunes a viernes de 8:30 AM a 6:00 PM en *Av. Charles de Gaulle No. 133*).` : isRecommendationQuery ? advisoryInventoryBlock : `RESUMEN EJECUTIVO DE INVENTARIO ODOO Y SERVICIOS EN TIEMPO REAL (${inStockCount} productos activos en stock f\xEDsico en Av. Charles de Gaulle #133):
- \u{1F4BB} Laptops y Chromebooks (${laptopCount} modelos): desde RD$${minLaptop.toLocaleString()} hasta RD$${maxLaptop.toLocaleString()} (Dell Latitude, Lenovo ThinkPad, HP ProBook, Asus, Acer \u2014 Reacondicionadas Clase A con 6 meses de garant\xEDa y Nuevas con 1 a\xF1o).
- \u{1F5A8}\uFE0F Impresoras (${printersSorted.length} modelos): desde RD$${minPrinter.toLocaleString()}.
- \u{1F5A5}\uFE0F Monitores (${monitorsSorted.length} modelos): desde RD$${minMonitor.toLocaleString()}.
- \u2328\uFE0F Accesorios y Mejoras: Discos SSD, memorias RAM, cargadores originales, bater\xEDas, mochilas, teclados y mouse en stock.
- \u{1F527} Servicio T\xE9cnico / Taller (Somos Todo Lapto \u2014 Venta y reparaci\xF3n de todo tipo de laptops en Av. Charles de Gaulle #133): Mantenimiento, Actualizaciones (RAM/SSD), Pantallas, Bisagras y Todo tipo de fallos.
\u{1F449} REGLAS DE VENTAS, AMPLIACIONES Y CIERRE CONSULTIVO:
1. **DECISI\xD3N INTELIGENTE (PREGUNTA VS CAT\xC1LOGO):** Antes de enviar listas de productos o bloques de cat\xE1logo, eval\xFAa siempre si el cliente est\xE1 haciendo una **pregunta de asesor\xEDa/comparaci\xF3n** (ej. *"\xBFQu\xE9 diferencia hay entre un i5 y un i7?"*, *"\xBFCu\xE1l me conviene?"*, *"\xBFPara qu\xE9 sirve?"*) o pidiendo **ver productos disponibles**. Si es una pregunta, **resp\xF3ndela directamente** explicando con claridad antes de enviar cat\xE1logos.
2. **OBJETIVO PRINCIPAL \u2014 CERRAR VENTAS:** Pregunta siempre para qu\xE9 uso necesita el equipo (oficina, universidad, dise\xF1o, programaci\xF3n, juegos) para recomendarle la configuraci\xF3n ideal. Si no le convence un modelo por precio o caracter\xEDsticas, ofr\xE9cele **1 o 2 alternativas reales del cat\xE1logo** explicando qu\xE9 ventaja tiene cada una para su caso de uso, buscando concretar el pedido (env\xEDo el mismo d\xEDa y garant\xEDa de devoluci\xF3n de 30 d\xEDas).
2. **AMPLIACIONES DE RAM / SSD Y VARIANTE "AGOTADO" EN WEB:** Los equipos en \`todolapto.com.do\` se publican con base de **8 GB** o **16 GB RAM** y permiten ampliaci\xF3n f\xEDsica a **16 GB o 32 GB RAM** y mayor SSD instalada por nuestro t\xE9cnico pagando solo la diferencia. Si un cliente pide **16 GB o 32 GB** o dice que una variante sale **"Agotado"** en la web, **NUNCA des la venta por perdida**: conf\xEDrmale que **s\xED tenemos el equipo base** y que le instalamos la ampliaci\xF3n que necesite.
3. Los clientes escriben con abreviaturas ("k", "q", "xfa"), jerga dominicana o errores de teclado. Interpreta siempre su intenci\xF3n real usando el historial completo.
4. Si pregunta qu\xE9 vendemos, qu\xE9 ofrecemos, qu\xE9 servicios tenemos o pide ver opciones en general (sin importar c\xF3mo lo escriba), pres\xE9ntale de inmediato las categor\xEDas anteriores con sus rangos de precios reales y preg\xFAntale cu\xE1l categor\xEDa desea ver completa.
5. Si escribi\xF3 una palabra suelta con error de teclado (ej. "Nekfe"), NO repitas el saludo de bienvenida ni digas "Cu\xE9ntame qu\xE9 equipo o servicio necesitas"; p\xEDdele amablemente aclarar qu\xE9 quiso decir mientras le recuerdas brevemente nuestras categor\xEDas (Laptops, Impresoras, Monitores o Reparaci\xF3n).
6. Cuando menciones un equipo, usa solo los de esta lista y copia su precio, specs y enlace tal cual. No la env\xEDes completa salvo que pida ver todos.

${advisoryInventoryBlock}`;
  const inventoryContext = (relevantHighlight ? `RESUMEN DE INVENTARIO ODOO EN TIEMPO REAL (${inStockCount} productos activos en stock vendible):
${relevantHighlight}` : compactOverview) + quotationDirective;
  const learnedContext = getLearnedInsightsPromptContext();
  const odooPartner = cleanPhone ? findOdooPartnerByPhone(cleanPhone) : null;
  const isOdooRegistered = Boolean(odooPartner || conv?.isOdooClient || conv?.odooPartnerId && conv.odooPartnerId > 0);
  const clientStatusText = isOdooRegistered ? `CLIENTE REGISTRADO (ID: #${odooPartner?.id || conv?.odooPartnerId || ""} - ${odooPartner?.name || conv?.customerName})` : `PROSPECTO NUEVO DE WHATSAPP (A\xFAn no registrado)`;
  const isPhoneMissingOrLid = detectedPhone === "NO DISPONIBLE" || detectedPhone.length < 10;
  const orderPhoneValidationDirective = isPhoneMissingOrLid ? `

\u26A0\uFE0F INSTRUCCI\xD3N OBLIGATORIA DEL SISTEMA PARA PEDIDOS Y COTIZACIONES:
El cliente actual NO TIENE un n\xFAmero telef\xF3nico verificado (solo dispone de ID t\xE9cnico de WhatsApp o nombre de usuario).
Si el cliente expresa intenci\xF3n de comprar, apartar, cotizar o hacer un pedido:
1. DEBES PAUSAR LA ORDEN Y PEDIR SU N\xDAMERO DE TEL\xC9FONO O WHATSAPP ("\xA1Con gusto! Para poder generar tu cotizaci\xF3n y registrar tu orden en el sistema, \xBFme confirmas por favor tu n\xFAmero de WhatsApp o tel\xE9fono de contacto?").
2. TIENES ESTRICTAMENTE PROHIBIDO ejecutar odoo_crear_cotizacion ni registrar_pedido hasta que el cliente proporcione su n\xFAmero telef\xF3nico real.` : "";
  const customerRecord = customers.find(
    (c) => cleanPhone && c.phone.includes(cleanPhone) || c.lidJid === conv?.sessionId
  );
  const customerOrders = salesOrders.filter(
    (o) => cleanPhone && o.clientPhone.includes(cleanPhone)
  );
  const crmCustomerContext = `# APARTADO 3.1 \u2014 FICHA EN TIEMPO REAL DEL CLIENTE EN VENDEM\xC1 CRM
- Nombre en WhatsApp: ${conv?.customerName || "Cliente"}
- Tel\xE9fono verificado: ${detectedPhone}
- Estado del Cliente: ${clientStatusText}
- Zona estimada: ${customerRecord?.zone || conv?.zone || "Por confirmar"}
- Direcci\xF3n registrada: ${customerRecord?.address || "No proporcionada a\xFAn"}
- Intereses detectados: ${(conv?.detectedProducts || []).join(", ") || "Explorando cat\xE1logo"}
- Cotizaciones / Pedidos previos en CRM: ${customerOrders.length > 0 ? customerOrders.map((o) => `${o.id} (${o.products} - RD$${o.totalAmount.toLocaleString()} - Estado: ${o.status})`).join("; ") : "Ninguno a\xFAn"}${orderPhoneValidationDirective}`;
  const rdTimeContext = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
  const rdTimePromptBlock = buildDominicanTimePromptContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
  const statusPromptBlock = formatActiveWhatsAppStatusesPrompt();
  const renderedMasterPrompt = rawTemplate.replace(/\{\{\s*\$json\.telefono_cliente[^}]*\}\}/g, detectedPhone).replace(/\{\{TELEFONO_CLIENTE\}\}/g, detectedPhone).replace(/\{\{\s*\$json\.inventario_completo\s*\}\}/g, "[Ver Apartado 3.2 \u2014 Inventario Din\xE1mico de Odoo al final]").replace(/\{\{INVENTARIO_COMPLETO\}\}/g, "[Ver Apartado 3.2 \u2014 Inventario Din\xE1mico de Odoo al final]").replace(/\{\{APRENDIZAJE_CEREBRO_IA\}\}/g, "[Ver Nivel 2 \u2014 Cerebro IA inmediatamente debajo del Prompt Principal]").replace(/\{\{ESTADOS_WHATSAPP_ACTIVOS\}\}/g, "[Ver Apartado 3.3 \u2014 Estados de WhatsApp Activos al final]").replace(/\{\{HORA_RD\}\}/g, rdTimeContext.time12).replace(/\{\{FECHA_RD\}\}/g, rdTimeContext.fullDateStr).replace(/\{\{ESTADO_NEGOCIO\}\}/g, rdTimeContext.statusSummary).replace(/\{\{PROXIMA_APERTURA\}\}/g, rdTimeContext.nextOpeningStr).replace(/\{\{CONTEXTO_HORARIO_RD\}\}/g, rdTimePromptBlock);
  const filledInstruction = `================================================================================
\u{1F947} NIVEL 1 (PRIORIDAD M\xC1XIMA): PAR\xC1METROS DEL PROMPT PRINCIPAL Y ENRUTADOR DE INTENCI\xD3N
================================================================================

` + renderedMasterPrompt + (extraCustomInstructions ? `

### INSTRUCCIONES PERSONALIZADAS ADICIONALES DEL ADMINISTRADOR:
${extraCustomInstructions}` : "") + `

================================================================================
\u{1F948} NIVEL 2 (SEGUNDA PRIORIDAD): CEREBRO IA \u2014 APRENDIZAJES DE CONVERSACIONES EXITOSAS
================================================================================
Revisa lo que ha funcionado bien en conversaciones anteriores y apl\xEDcalo seg\xFAn la ruta definida por el Prompt Principal:

` + (learnedContext || "Sin aprendizajes adicionales registrados a\xFAn; aplica estrictamente el Prompt Principal.") + `

================================================================================
\u{1F949} NIVEL 3 (TERCERA PRIORIDAD): DEM\xC1S APARTADOS OPERATIVOS Y DATOS EN TIEMPO REAL
================================================================================

` + crmCustomerContext + `

# APARTADO 3.2 \u2014 INVENTARIO REAL DE ODOO EN TIEMPO REAL:
${inventoryContext}

# APARTADO 3.3 \u2014 ESTADOS DE WHATSAPP ACTIVOS (STORIES):
${statusPromptBlock}

# APARTADO 3.4 \u2014 HORA OFICIAL Y ESTADO OPERATIVO EN REP\xDABLICA DOMINICANA (UTC-4):
${rdTimePromptBlock}`;
  return filledInstruction;
}
function buildChatHistoryTurns(conv) {
  if (!conv || !conv.messages || conv.messages.length === 0) return [];
  const recent = conv.messages.slice(-8);
  const turns = [];
  for (const m of recent) {
    if (isInternalOrNoiseContent(m.content)) continue;
    const role = m.sender === "customer" ? "user" : "assistant";
    let text = m.transcription ? `\u{1F3A4} [Nota de voz transcrita]: "${m.transcription}"` : m.content || "";
    if (m.aiAnalysis) {
      text += `
[An\xE1lisis de Imagen IA: ${m.aiAnalysis}]`;
    }
    if (m.quotedMessage?.text) {
      text = `\u{1F4CC} [CITANDO MENSAJE ANTERIOR DE ${m.quotedMessage.author || "Todo Lapto"}]:
"${m.quotedMessage.text.slice(0, 800)}"

\u{1F449} [MENSAJE]: ${text}`;
    }
    if (!text.trim()) continue;
    if (role === "assistant" && text.includes("Cat\xE1logo completo de laptops") && text.includes("USB-4 TASBEL HUB")) {
      continue;
    }
    if (role === "assistant" && (text.includes("Cat\xE1logo completo") || text.includes("cat\xE1logo completo") || text.includes("opciones disponibles")) && text.length > 600) {
      const compactLines = [];
      const itemRegex = /\*(\d{1,2})\.\*\s*\*([^*\n]+)\*[\s\S]*?(RD\$[\d,]+)/g;
      let mItem;
      while ((mItem = itemRegex.exec(text)) !== null) {
        compactLines.push(`*${mItem[1]}.* ${mItem[2].trim()} (${mItem[3]})`);
      }
      if (compactLines.length >= 2) {
        text = `[Cat\xE1logo numerado enviado previamente al cliente (${compactLines.length} opciones, donde #1 es la primera y #${compactLines.length} es la \xFAltima)]:
` + compactLines.join("\n");
      } else {
        text = text.slice(0, 600) + "\n... [Cat\xE1logo de opciones enviado previamente al cliente]";
      }
    }
    if (turns.length > 0 && turns[turns.length - 1].role === role) {
      turns[turns.length - 1].content += `
${text}`;
    } else {
      turns.push({ role, content: text });
    }
  }
  return turns;
}
async function processAndExecuteCrmTools(rawAiResponse, conv) {
  const toolsExecuted = [];
  let cleanText = rawAiResponse;
  let createdOdooOrderId;
  let lastPartnerId;
  const toolBlockRegex = /<crm_tools>([\s\S]*?)<\/crm_tools>/gi;
  const matches = [...rawAiResponse.matchAll(toolBlockRegex)];
  for (const match of matches) {
    const jsonStr = match[1].trim();
    try {
      const actions = JSON.parse(jsonStr);
      const actionList = Array.isArray(actions) ? actions : [actions];
      for (const act of actionList) {
        const toolName = act.tool || act.name;
        const params = act.params || act.arguments || {};
        if (!toolName) continue;
        const phoneRaw = (params.telefono || conv?.customerPhone || "").replace(/\D/g, "");
        const stdPhone = phoneRaw.length === 10 ? `1${phoneRaw}` : phoneRaw;
        if (toolName === "guardar_telefono_cliente" && stdPhone) {
          if (conv && !conversations.some((other) => other.sessionId !== conv.sessionId && other.customerPhone === stdPhone)) {
            conv.customerPhone = stdPhone;
          }
          toolsExecuted.push("guardar_telefono_cliente");
        } else if (toolName === "odoo_buscar_cliente" && stdPhone && stdPhone.length >= 10) {
          try {
            const partnerResult = await findOrCreateOdooCustomerByPhone(stdPhone, conv?.customerName);
            if (partnerResult?.id) {
              lastPartnerId = partnerResult.id;
              if (conv) {
                conv.odooPartnerId = partnerResult.id;
                conv.isOdooClient = true;
              }
            }
            toolsExecuted.push("odoo_buscar_cliente");
          } catch (e) {
            console.warn("[CRM Tool odoo_buscar_cliente error]:", e.message);
          }
        } else if (toolName === "odoo_crear_cliente") {
          try {
            if (!stdPhone || stdPhone.length < 10) {
              console.warn(`[CRM Tool odoo_crear_cliente Guard]: Tel\xE9fono no disponible o inv\xE1lido (${stdPhone || "vac\xEDo"}). No se crea cliente en Odoo sin tel\xE9fono.`);
            } else {
              const partnerResult = await findOrCreateOdooCustomerByPhone(stdPhone, params.nombre || conv?.customerName);
              if (partnerResult?.id) {
                lastPartnerId = partnerResult.id;
                if (conv) {
                  conv.odooPartnerId = partnerResult.id;
                  conv.isOdooClient = true;
                }
              }
            }
            toolsExecuted.push("odoo_crear_cliente");
          } catch (e) {
            console.warn("[CRM Tool odoo_crear_cliente error]:", e.message);
          }
        } else if (toolName === "odoo_crear_cotizacion") {
          if (!stdPhone || stdPhone.length < 10) {
            console.warn(`[CRM Tool odoo_crear_cotizacion Guard]: Pausando creaci\xF3n de cotizaci\xF3n en Odoo: el cliente no tiene un tel\xE9fono v\xE1lido (${stdPhone || "vac\xEDo"}). Se debe pedir el tel\xE9fono primero.`);
          } else {
            try {
              if (!lastPartnerId) {
                const partnerResult = await findOrCreateOdooCustomerByPhone(stdPhone, conv?.customerName);
                if (partnerResult?.id) lastPartnerId = partnerResult.id;
              }
              const partnerIdToUse = lastPartnerId || 1;
              const requestedName = String(params.nombre_producto || params.producto || "").trim();
              const requestedId = Number(params.product_id || 0);
              const matchedProduct = (requestedId > 0 ? products.find((p) => p.variantId === requestedId || p.id === requestedId) : void 0) || (requestedName ? products.find(
                (p) => p.name.toLowerCase() === requestedName.toLowerCase() || p.name.toLowerCase().includes(requestedName.toLowerCase()) || requestedName.toLowerCase().includes(p.name.toLowerCase())
              ) : void 0);
              const resolvedProductId = matchedProduct?.variantId || matchedProduct?.id || requestedId || products[0]?.variantId || 1042;
              const rawPriceStr = String(params.precio || "").replace(/[^\d.]/g, "");
              const resolvedPrice = matchedProduct?.list_price || (rawPriceStr && Number(rawPriceStr) > 100 ? Number(rawPriceStr) : 15e3);
              const resolvedProductName = matchedProduct?.name || requestedName || "Producto Todo Lapto";
              const orderId = await callOdoo("object", "execute_kw", [
                appConfig.odoo.db,
                appConfig.odoo.uid,
                appConfig.odoo.apiKey,
                "sale.order",
                "create",
                [
                  {
                    partner_id: partnerIdToUse,
                    origin: `WhatsApp CRM - ${params.metodo_pago || "Contra Entrega"}`,
                    note: `<p>WhatsApp CRM | Tel: ${stdPhone} | Direcci\xF3n: ${params.direccion || "Tienda / Santo Domingo"}</p>`,
                    order_line: [
                      [
                        0,
                        0,
                        {
                          product_id: resolvedProductId,
                          product_uom_qty: 1,
                          price_unit: resolvedPrice,
                          name: resolvedProductName
                        }
                      ]
                    ]
                  }
                ]
              ]);
              if (typeof orderId === "number") {
                createdOdooOrderId = orderId;
              }
              toolsExecuted.push("odoo_crear_cotizacion");
              const hasRegistrarPedidoInBlock = actionList.some((a) => (a.tool || a.name) === "registrar_pedido");
              if (!hasRegistrarPedidoInBlock) {
                const autoOrder = {
                  id: createdOdooOrderId ? `COT-${createdOdooOrderId}` : `COT-${Date.now()}`,
                  odooOrderId: createdOdooOrderId,
                  clientName: conv?.customerName || "Cliente WhatsApp",
                  clientPhone: stdPhone,
                  products: `${resolvedProductName} RD$${resolvedPrice.toLocaleString()}`,
                  totalAmount: resolvedPrice,
                  paymentMethod: String(params.metodo_pago || "").toLowerCase().includes("transferencia") ? "transferencia" : "contra_entrega",
                  status: "pendiente",
                  address: params.direccion || "Santo Domingo",
                  createdAt: (/* @__PURE__ */ new Date()).toISOString(),
                  updatedAt: (/* @__PURE__ */ new Date()).toISOString()
                };
                salesOrders.unshift(autoOrder);
                autoSyncOrderToSupabase(autoOrder, appConfig.supabase?.url, appConfig.supabase?.anonKey).catch(() => {
                });
                broadcastEvent("new_order", autoOrder);
              }
            } catch (e) {
              console.warn("[CRM Tool odoo_crear_cotizacion error]:", e.message);
            }
          }
        } else if (toolName === "registrar_pedido") {
          if (!stdPhone || stdPhone.length < 10) {
            console.warn(`[CRM Tool registrar_pedido Guard]: Pausando registro de pedido en CRM: el cliente no tiene un tel\xE9fono v\xE1lido (${stdPhone || "vac\xEDo"}).`);
          } else {
            const rawProdStr = String(params.producto || params.nombre_producto || "Producto Todo Lapto");
            const rdPriceMatch = rawProdStr.match(/RD\$\s*([\d,]+(?:\.\d+)?)/i);
            const matchedProd = products.find(
              (p) => rawProdStr.toLowerCase().includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(rawProdStr.replace(/RD\$.*$/i, "").trim().toLowerCase())
            );
            const explicitPrice = Number(String(params.precio || "").replace(/[^\d.]/g, ""));
            const parsedAmount = (rdPriceMatch ? Number(rdPriceMatch[1].replace(/,/g, "")) : 0) || (explicitPrice > 100 ? explicitPrice : 0) || matchedProd?.list_price || 0;
            const newOrder = {
              id: createdOdooOrderId ? `PED-${createdOdooOrderId}` : `PED-${Date.now()}`,
              odooOrderId: createdOdooOrderId || params.odoo_order_id,
              clientName: conv?.customerName || "Cliente WhatsApp",
              clientPhone: stdPhone,
              products: rawProdStr,
              totalAmount: parsedAmount,
              paymentMethod: String(params.metodo_pago || "").toLowerCase().includes("transferencia") ? "transferencia" : "contra_entrega",
              status: String(params.estado || "").toLowerCase().includes("aprobado") ? "aprobado" : "pendiente",
              address: params.direccion || "Santo Domingo",
              createdAt: (/* @__PURE__ */ new Date()).toISOString(),
              updatedAt: (/* @__PURE__ */ new Date()).toISOString()
            };
            salesOrders.unshift(newOrder);
            autoSyncOrderToSupabase(newOrder, appConfig.supabase?.url, appConfig.supabase?.anonKey).catch(() => {
            });
            broadcastEvent("new_order", newOrder);
            toolsExecuted.push("registrar_pedido");
          }
        } else if (toolName === "notificar_equipo") {
          const tipo = params.tipo || "\u{1F514} ALERTA DE VENTAS CRM";
          const resumen = params.resumen || "";
          const alertText = `\u{1F514} *${tipo}*

\u{1F464} Cliente: ${conv?.customerName || "WhatsApp"}
\u{1F4F1} Tel\xE9fono: ${stdPhone || "No disponible"}
\u{1F4CB} Detalle: ${resumen}${createdOdooOrderId ? `
\u{1F9FE} Cotizaci\xF3n Odoo: #${createdOdooOrderId}` : ""}`;
          await notifyTechnicianAndTeam(alertText);
          toolsExecuted.push("notificar_equipo");
        }
      }
    } catch (e) {
      console.warn("[CRM Tool parse/exec warning]:", e.message);
    }
  }
  cleanText = cleanText.replace(toolBlockRegex, "").trim();
  cleanText = cleanText.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$2");
  if (!createdOdooOrderId && conv && (/#\[ID(?: de cotizaci[oó]n)?\]/i.test(cleanText) || /(?:tu pedido est[aá] (?:confirmado|registrado)|queda asegurado y reservado|datos para realizar tu pago)/i.test(
    cleanText
  ))) {
    const phoneDigits = (conv.customerPhone || "").replace(/\D/g, "");
    const stdPhone = phoneDigits.length >= 10 && phoneDigits.length <= 13 ? phoneDigits.length === 10 ? `1${phoneDigits}` : phoneDigits : "";
    if (stdPhone) {
      try {
        const resolvedCtx = resolveCatalogItemAndModelReference(conv, cleanText, "");
        const matchedProduct = resolvedCtx?.product || products.find((p) => cleanText.toLowerCase().includes(p.name.toLowerCase())) || products.find((p) => p.category === "laptop" && p.virtual_available > 0) || products[0];
        const resolvedProductId = matchedProduct?.variantId || matchedProduct?.id || 1042;
        const rdPriceMatch = cleanText.match(/RD\$\s*([\d,]+)/i);
        const resolvedPrice = matchedProduct?.list_price || (rdPriceMatch ? Number(rdPriceMatch[1].replace(/,/g, "")) : 15e3);
        const resolvedProductName = matchedProduct?.name || "Producto Todo Lapto";
        const isTransfer = /transferencia|banreservas|popular|bhd/i.test(cleanText);
        const addrMatch = cleanText.match(/Direcci[oó]n:\s*([^\n]+)/i);
        const resolvedAddress = addrMatch ? addrMatch[1].trim() : "Santo Domingo";
        const partnerResult = await findOrCreateOdooCustomerByPhone(stdPhone, conv.customerName);
        const partnerIdToUse = partnerResult?.id || conv.odooPartnerId || 1;
        if (partnerResult?.id) {
          conv.odooPartnerId = partnerResult.id;
          conv.isOdooClient = true;
        }
        const orderId = await callOdoo("object", "execute_kw", [
          appConfig.odoo.db,
          appConfig.odoo.uid,
          appConfig.odoo.apiKey,
          "sale.order",
          "create",
          [
            {
              partner_id: partnerIdToUse,
              origin: `WhatsApp CRM - ${isTransfer ? "Transferencia" : "Contra Entrega"}`,
              note: `<p>WhatsApp CRM | Tel: ${stdPhone} | Direcci\xF3n: ${resolvedAddress}</p>`,
              order_line: [
                [
                  0,
                  0,
                  {
                    product_id: resolvedProductId,
                    product_uom_qty: 1,
                    price_unit: resolvedPrice,
                    name: resolvedProductName
                  }
                ]
              ]
            }
          ]
        ]);
        if (typeof orderId === "number") {
          createdOdooOrderId = orderId;
          toolsExecuted.push("odoo_buscar_cliente", "odoo_crear_cotizacion", "registrar_pedido", "notificar_equipo");
          const autoOrder = {
            id: `COT-${orderId}`,
            odooOrderId: orderId,
            clientName: conv.customerName || "Cliente WhatsApp",
            clientPhone: stdPhone,
            products: `${resolvedProductName} RD$${resolvedPrice.toLocaleString()}`,
            totalAmount: resolvedPrice,
            paymentMethod: isTransfer ? "transferencia" : "contra_entrega",
            status: isTransfer ? "pendiente" : "aprobado",
            address: resolvedAddress,
            createdAt: (/* @__PURE__ */ new Date()).toISOString(),
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          };
          salesOrders.unshift(autoOrder);
          autoSyncOrderToSupabase(autoOrder, appConfig.supabase?.url, appConfig.supabase?.anonKey).catch(() => {
          });
          broadcastEvent("new_order", autoOrder);
          notifyTechnicianAndTeam(
            `\u{1F514} *\u{1F9FE} NUEVA COTIZACI\xD3N / PEDIDO GENERADO EN ODOO*

\u{1F464} Cliente: ${conv.customerName || "WhatsApp"}
\u{1F4F1} Tel\xE9fono: ${stdPhone}
\u{1F4BB} Producto: ${resolvedProductName} (RD$${resolvedPrice.toLocaleString()})
\u{1F4CD} Direcci\xF3n: ${resolvedAddress}
\u{1F9FE} Cotizaci\xF3n Odoo: #${orderId}`
          ).catch(() => {
          });
        }
      } catch (e) {
        console.warn("[Auto Odoo Quotation Fallback Warning]:", e?.message || e);
      }
    }
  }
  if (createdOdooOrderId) {
    cleanText = cleanText.replace(/#\[ID de cotizaci[oó]n\]/gi, `#${createdOdooOrderId}`).replace(/#\[ID\]/gi, `#${createdOdooOrderId}`);
  }
  return { cleanText, toolsExecuted };
}
function verifyAiReplyAgainstInventory(candidateReply) {
  if (!candidateReply || products.length === 0) return { reply: candidateReply, hasUnknownProduct: false };
  const norm = (v) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const linkable = products.filter((p) => p.virtual_available > 0 && p.website_url).map((p) => ({
    path: String(p.website_url).trim(),
    name: norm(p.name).replace(/^(?:laptop|impresora|monitor|tablet)\s+/, ""),
    price: p.list_price
  })).filter((p) => p.name.length >= 5);
  const byPath = new Map(linkable.map((p) => [p.path.toLowerCase(), p]));
  let hasUnknownProduct = false;
  let previousLinkEnd = 0;
  const reply = candidateReply.replace(/\[[^\]\n]*\]\((https?:\/\/(?:www\.)?todolapto\.com\.do\/[^\s)]*)\)/gi, "$1").replace(
    /https?:\/\/(?:www\.)?todolapto\.com\.do(\/shop\/[^\s)\]*_"'<>]+)/gi,
    (full, rawPath, offset, whole) => {
      const cleanPath = rawPath.replace(/[.,;!?`]+$/, "");
      const trailing = rawPath.slice(cleanPath.length);
      const rawContext = whole.slice(Math.max(previousLinkEnd, offset - 700), offset);
      const context = ` ${norm(rawContext)} `;
      const prices = (rawContext.match(/RD\$\s?[\d,]+/g) || []).map((v) => Number(v.replace(/[^\d]/g, "")));
      const priceFits = (price) => prices.length === 0 || prices.includes(price);
      previousLinkEnd = offset + full.length;
      if (/^\/shop\/category\//i.test(cleanPath)) return full;
      const linked = byPath.get(cleanPath.toLowerCase());
      if (linked && priceFits(linked.price)) return full;
      const nearest = linkable.filter((p) => priceFits(p.price) && context.includes(` ${p.name} `)).sort((a, b) => context.lastIndexOf(b.name) - context.lastIndexOf(a.name) || b.name.length - a.name.length)[0];
      const idSuffix = cleanPath.match(/-(\d{2,})$/)?.[0];
      const match = nearest || (idSuffix ? linkable.find((p) => priceFits(p.price) && p.path.endsWith(idSuffix)) : void 0);
      if (match) return `https://todolapto.com.do${match.path}${trailing}`;
      hasUnknownProduct = true;
      return "";
    }
  ).replace(/^[^\S\n]*(?:[-•]\s*)?🔗[^\S\n]*$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
  const stockNames = products.filter((p) => p.virtual_available > 0).map((p) => ({ name: norm(p.name), price: p.list_price }));
  const offerRegex = /(?:^|\n)\s*\*{0,2}\d{1,2}\.\*{0,2}\s*\*{1,2}([^*\n]{4,90})\*{1,2}([\s\S]{0,120}?)RD\$\s?([\d,]+)/g;
  for (const m of candidateReply.matchAll(offerRegex)) {
    const offered = norm(m[1]);
    const price = Number(m[3].replace(/,/g, ""));
    if (!stockNames.some((p) => p.price === price || p.name.includes(offered) || offered.includes(p.name))) {
      hasUnknownProduct = true;
    }
  }
  const fakeGamingNames = ["hp omen", "dell g5", "legion 5", "rog strix", "acer nitro", "hp-15-dw1085nr"];
  const lowerReply = candidateReply.toLowerCase();
  const saysNotAvailable = /\b(no\s+(?:lo\s+|la\s+|los\s+|las\s+)?(?:tenemos|contamos|disponemos|manejamos))\b/i.test(candidateReply);
  if (!saysNotAvailable && fakeGamingNames.some(
    (fake) => lowerReply.includes(fake) && !products.some((p) => p.virtual_available > 0 && p.name.toLowerCase().includes(fake))
  )) {
    hasUnknownProduct = true;
  }
  return { reply, hasUnknownProduct };
}
async function enforceRealInventoryOnAiReply(candidateReply, userText, fallbackCatalogBlock, regenerate, recentConversationText = "") {
  const advisorMode = isAdvisorModeQuery(userText);
  const isUsable = (v) => !v.hasUnknownProduct && Boolean(v.reply.trim()) && !(advisorMode && ((v.reply.match(/(?:^|\n)\s*\*{0,2}\d{1,2}\.\*{0,2}[^\n]*(?:\n[^\n]*){0,2}RD\$/g) || []).length > 4 || /:\s*[*_]*$/.test(v.reply)));
  const first = verifyAiReplyAgainstInventory(candidateReply);
  if (isUsable(first)) return first.reply;
  console.warn("\u{1F6E1}\uFE0F [Reply Guard]: La respuesta cita productos inexistentes, vuelca el cat\xE1logo o qued\xF3 incompleta.");
  if (fallbackCatalogBlock?.trim()) return fallbackCatalogBlock.trim();
  if (regenerate) {
    const { label, items } = getAdvisoryCandidates(userText, recentConversationText);
    try {
      const retried = await regenerate(
        `\u26A0\uFE0F CORRECCI\xD3N: tu respuesta anterior no sirve (cit\xF3 equipos que no vendemos, envi\xF3 una lista larga o qued\xF3 cortada). Resp\xF3ndele de nuevo al cliente usando \xDANICAMENTE equipos de esta lista, con su nombre, precio, specs y enlace copiados tal cual. No menciones esta correcci\xF3n.

INVENTARIO REAL \u2014 ${label}:
${formatAdvisoryInventory(items)}`
      );
      const second = verifyAiReplyAgainstInventory(retried);
      if (isUsable(second)) return second.reply;
    } catch (err) {
      console.warn("\u26A0\uFE0F [Anti-Hallucination Guard]: Fall\xF3 el reintento:", err?.message || err);
    }
  }
  return resolveDirectStoreQuestion(userText) || buildInventoryRecommendation(userText, recentConversationText);
}
var autoFollowUpSentSessions = /* @__PURE__ */ new Set();
var AUTO_FOLLOWUP_BOOT_TS = Date.now();
var isRunningWarmFollowUps = false;
async function processWarmLeadAutoFollowUps() {
  if (isRunningWarmFollowUps || isServerShuttingDown || !appConfig.globalAiActive) return;
  const rdNow = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
  if (!rdNow.isOpen) return;
  isRunningWarmFollowUps = true;
  try {
    const now = Date.now();
    const minSilenceMs = 90 * 60 * 1e3;
    const maxSilenceMs = 10 * 60 * 60 * 1e3;
    const teamDigits = (appConfig.evolution.teamPhone || "").replace(/\D/g, "");
    const adminDigits = (appConfig.evolution.adminPhone || "").replace(/\D/g, "");
    for (const conv of conversations) {
      if (!conv || !conv.sessionId || conv.sessionId.endsWith("@g.us") || conv.sessionId.includes("status@broadcast")) continue;
      if (conv.aiEnabled === false || aiEnabledBySession.get(conv.sessionId) === false) continue;
      if (autoFollowUpSentSessions.has(conv.sessionId)) continue;
      const phoneDigits = (conv.customerPhone || "").replace(/\D/g, "");
      if (teamDigits && phoneDigits.endsWith(teamDigits.slice(-10)) || adminDigits && phoneDigits.endsWith(adminDigits.slice(-10))) {
        continue;
      }
      const msgs = conv.messages || [];
      if (msgs.length < 2) continue;
      const lastMsg = msgs[msgs.length - 1];
      if (!lastMsg || lastMsg.sender !== "assistant" || !lastMsg.content) continue;
      const lastTs = new Date(lastMsg.timestamp).getTime();
      if (!Number.isFinite(lastTs) || lastTs < AUTO_FOLLOWUP_BOOT_TS) continue;
      const silenceMs = now - lastTs;
      if (silenceMs < minSilenceMs || silenceMs > maxSilenceMs) continue;
      const lastBody = lastMsg.content;
      if (!/RD\$\s*\d/i.test(lastBody)) continue;
      if (/Ref\.\s*de\s*(?:pedido|cotizaci[oó]n)|asesores de ventas|t[eé]cnico especialista|departamento de servicio t[eé]cnico/i.test(lastBody)) {
        continue;
      }
      const alreadyFollowedUp = msgs.some((m) => m.sender !== "customer" && /pudiste revisar las opciones|busquemos algo m[aá]s ajustado a tu presupuesto/i.test(m.content || "")) || followUps.some((f) => f.sessionId === conv.sessionId);
      if (alreadyFollowedUp) {
        autoFollowUpSentSessions.add(conv.sessionId);
        continue;
      }
      const hasRecentOrder = salesOrders.some(
        (o) => phoneDigits.length >= 10 && String(o.customerPhone || "").replace(/\D/g, "").endsWith(phoneDigits.slice(-10))
      );
      if (hasRecentOrder) {
        autoFollowUpSentSessions.add(conv.sessionId);
        continue;
      }
      const cname = conv.customerName && !isGenericContactName(conv.customerName) ? `, ${conv.customerName.trim()}` : "";
      const firstMatch = lastBody.match(/\*1\.\*\s*\*([^*\n]+)\*/);
      const productInterest = firstMatch?.[1]?.trim() || "Opciones consultadas en cat\xE1logo";
      const hasSpecificSingleModel = firstMatch && !/Cat[aá]logo completo/i.test(lastBody) && (lastBody.match(/\*\d{1,2}\.\*\s*\*/g) || []).length <= 2;
      const followUpText = hasSpecificSingleModel ? `\xA1Hola${cname}! \u{1F60A} Paso brevemente para saber si te animas con la *${productInterest}* (recuerda que incluye *6 meses de garant\xEDa por escrito* y podemos envi\xE1rtela *hoy mismo con pago contra entrega* en Santo Domingo \u{1F69A}). \xBFLa apartamos o prefieres que busquemos otra opci\xF3n?` : `\xA1Hola${cname}! \u{1F60A} Paso brevemente para saber si *pudiste revisar las opciones* que te envi\xE9. Si me dices tu presupuesto o para qu\xE9 la usar\xE1s, te filtro la mejor opci\xF3n al instante \u2014 adem\xE1s tenemos *env\xEDo hoy mismo con pago contra entrega* en Santo Domingo y *6 meses de garant\xEDa por escrito* \u{1F69A}\u{1F4BB}.`;
      autoFollowUpSentSessions.add(conv.sessionId);
      const sendRes = await sendEvolutionMessageToConversation(conv, followUpText, 1200, false);
      if (sendRes.ok) {
        const followMsg = {
          id: sendRes.messageId ? `evo-${sendRes.messageId}` : `followup-${Date.now()}`,
          evolutionMessageId: sendRes.messageId,
          sender: "assistant",
          type: "text",
          content: followUpText,
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          status: "sent"
        };
        conv.messages.push(followMsg);
        conv.lastMessage = followUpText;
        conv.lastTimestamp = followMsg.timestamp;
        followUps.unshift({
          id: `rem-${Date.now()}`,
          sessionId: conv.sessionId,
          customerPhone: conv.customerPhone || conv.sessionId,
          customerName: conv.customerName || "Cliente WhatsApp",
          productInterest,
          scheduledDate: followMsg.timestamp,
          status: "contactado",
          origin: "automatico",
          notes: "Seguimiento autom\xE1tico \xFAnico enviado tras silencio en consulta de precios"
        });
        savePersistedConversations();
        broadcastEvent("conversation_updated", conv);
        console.log(`\u{1F4AC} [Auto Follow-Up]: Toque de seguimiento enviado a ${conv.customerName || conv.sessionId}`);
        break;
      }
    }
  } catch (err) {
    console.warn("[Auto Follow-Up Warning]:", err?.message || err);
  } finally {
    isRunningWarmFollowUps = false;
  }
}
async function triggerSalesBotReplyForConversation(conv, triggerSource, correlationId, ownerId) {
  if (isServerShuttingDown) {
    return { success: false, error: "Servidor en proceso de apagado controlado (graceful shutdown)" };
  }
  if (isWhatsAppGroup(conv.sessionId) || isWhatsAppGroup(conv.customerPhone)) {
    console.log(`\u{1F6E1}\uFE0F [Bot bloqueado]: Se ignor\xF3 generaci\xF3n autom\xE1tica para grupo (${conv.sessionId})`);
    return {
      success: false,
      skipped: true,
      error: "Los grupos de WhatsApp est\xE1n expresamente excluidos de las respuestas del bot"
    };
  }
  const initialLastMsg = conv.messages[conv.messages.length - 1];
  const initialMsgId = normalizeMsgIdKey(initialLastMsg?.evolutionMessageId || initialLastMsg?.id || "");
  const effCorrelationId = correlationId || generateCorrelationId(initialMsgId);
  const effOwnerId = ownerId || `${triggerSource}-${process.pid}-${Date.now()}`;
  const initialSkip = shouldSkipBotReply(conv, initialLastMsg, triggerSource);
  if (initialSkip.skip) {
    return { success: false, skipped: true, error: initialSkip.reason, correlationId: effCorrelationId };
  }
  if (triggerSource !== "manual_crm_trigger" && appConfig.supabase?.url) {
    try {
      const remoteCfg = await loadFullSystemConfigFromSupabase(appConfig.supabase.url, appConfig.supabase.anonKey);
      if (remoteCfg && remoteCfg.global_ai_active === false) {
        if (appConfig.globalAiActive !== false) {
          appConfig.globalAiActive = false;
          savePersistedConfig();
        }
        console.log(`\u23F8\uFE0F [Global AI Guard]: IA Global pausada en Supabase. Respuesta autom\xE1tica bloqueada para ${conv.customerName}.`);
        return {
          success: false,
          skipped: true,
          error: "IA Global pausada (sincronizado desde Supabase)",
          correlationId: effCorrelationId
        };
      }
    } catch {
    }
    const preContactKeys = getConversationContactKeys(conv);
    const pausedRemotely = await isChatAiPausedInSupabase(preContactKeys, appConfig.supabase.url, appConfig.supabase.anonKey);
    if (pausedRemotely) {
      conv.aiEnabled = false;
      for (const k of preContactKeys) aiEnabledBySession.set(k, false);
      savePersistedConversations();
      console.log(`\u{1F6E1}\uFE0F [Human Takeover Guard]: IA pausada en Supabase para ${conv.customerName} (${conv.customerPhone}). Respuesta autom\xE1tica bloqueada.`);
      return {
        success: false,
        skipped: true,
        error: "IA pausada manualmente en este chat (sincronizado desde Supabase)",
        correlationId: effCorrelationId
      };
    }
  }
  if (!acquireBotLock(conv, triggerSource, effOwnerId)) {
    return {
      success: false,
      error: "Ya se est\xE1 generando una respuesta para este chat (bloqueo activo)",
      correlationId: effCorrelationId
    };
  }
  recordDiagnosticStage({
    correlationId: effCorrelationId,
    stage: "LOCK_ACQUIRED",
    module: "concurrency",
    customer: conv.customerName,
    conversationId: conv.sessionId,
    messageId: initialMsgId,
    details: `Bloqueo exclusivo adquirido por ${effOwnerId} (${triggerSource})`
  });
  const startTime = Date.now();
  const contactKeys = getConversationContactKeys(conv);
  if (initialMsgId && triggerSource !== "manual_crm_trigger") {
    markMessageIdProcessed(initialMsgId, contactKeys, {
      correlationId: effCorrelationId,
      conversationId: conv.sessionId,
      responseSent: false
    });
  }
  const previousCorrelationContext = activeCorrelationIdContext;
  activeCorrelationIdContext = effCorrelationId;
  try {
    const initialText = initialLastMsg?.transcription || initialLastMsg?.content || conv.lastMessagePreview || "";
    const initialHasQuote = Boolean(initialLastMsg?.quotedMessage?.text?.trim());
    const isInitialSimpleGreeting = initialLastMsg?.type === "text" && !initialLastMsg?.quotedMessage && isSimpleConversationalMessage(initialText, initialHasQuote);
    const typingPresenceMs = 4500;
    sendEvolutionTypingPresence(conv, typingPresenceMs).catch(() => {
    });
    if (!isInitialSimpleGreeting) {
      recordDiagnosticStage({
        correlationId: effCorrelationId,
        stage: "ODOO_REQUEST_STARTED",
        service: "Odoo ERP",
        module: "odoo",
        customer: conv.customerName,
        conversationId: conv.sessionId,
        messageId: initialMsgId,
        details: products.length === 0 ? "Sincronizando inventario inicial de Odoo ERP" : `Consultando inventario en memoria (${products.length} productos activos)`
      });
      if (products.length === 0) {
        await syncOdooInventory();
      }
      recordDiagnosticStage({
        correlationId: effCorrelationId,
        stage: "ODOO_REQUEST_COMPLETED",
        service: "Odoo ERP",
        module: "odoo",
        customer: conv.customerName,
        conversationId: conv.sessionId,
        messageId: initialMsgId,
        details: `Inventario verificado (${products.length} productos disponibles)`
      });
    }
    const needsHistoryHydration = !conv.messages || conv.messages.length < 3 || Boolean(initialLastMsg?.quotedMessage && !initialLastMsg.quotedMessage.text);
    if (needsHistoryHydration) {
      await loadEvolutionMessagesForChat(conv.sessionId);
    } else if (!conv.messagesLoaded && !isInitialSimpleGreeting) {
      loadEvolutionMessagesForChat(conv.sessionId).catch(() => {
      });
    }
    const lastMsg = conv.messages[conv.messages.length - 1];
    if (!lastMsg) {
      return { success: false, skipped: true, error: "Sin mensajes en la conversaci\xF3n", correlationId: effCorrelationId };
    }
    if (lastMsg.sender !== "customer" && triggerSource !== "manual_crm_trigger") {
      return {
        success: false,
        skipped: true,
        error: "El \xFAltimo mensaje ya fue respondido por el equipo o el bot",
        correlationId: effCorrelationId
      };
    }
    const targetCustomerMsg = lastMsg.sender === "customer" ? lastMsg : [...conv.messages].reverse().find((m) => m.sender === "customer") || lastMsg;
    renewCrossProcessBotLock(contactKeys, effOwnerId, BOT_LOCK_TTL_MS);
    if (targetCustomerMsg.type === "audio" && targetCustomerMsg.evolutionMessageId && !targetCustomerMsg.transcription) {
      console.log(`\u{1F3A4} [Audio Processing]: Descargando audio para transcribir con Whisper (msgId: ${targetCustomerMsg.evolutionMessageId})...`);
      let media = await fetchMediaBase64FromEvolution(targetCustomerMsg.evolutionMessageId, false, conv.sessionId);
      if (!media) {
        await new Promise((r) => setTimeout(r, 800));
        media = await fetchMediaBase64FromEvolution(targetCustomerMsg.evolutionMessageId, false, conv.sessionId);
      }
      if (!media || !media.base64) {
        recordDiagnosticStage({
          correlationId: effCorrelationId,
          stage: "MEDIA_DOWNLOADED",
          service: "Evolution API",
          module: "media",
          customer: conv.customerName,
          conversationId: conv.sessionId,
          messageId: targetCustomerMsg.evolutionMessageId,
          success: false,
          severity: "HIGH",
          details: "No se pudo descargar el archivo de audio desde Evolution API (continuando con respuesta amable)"
        });
      } else {
        recordDiagnosticStage({
          correlationId: effCorrelationId,
          stage: "MEDIA_DOWNLOADED",
          service: "Evolution API",
          module: "media",
          customer: conv.customerName,
          conversationId: conv.sessionId,
          messageId: targetCustomerMsg.evolutionMessageId,
          details: `Audio descargado (${media.mimetype})`
        });
        try {
          const trText = await transcribeAudioWithOpenAI(media.base64, media.mimetype);
          if (trText) {
            targetCustomerMsg.transcription = trText;
            targetCustomerMsg.content = `\u{1F3A4} "${trText}"`;
            saveTranscriptionForId(targetCustomerMsg.evolutionMessageId, trText);
            conv.lastMessagePreview = `\u{1F3A4} "${trText}"`;
            broadcastEvent("message_updated", { sessionId: conv.sessionId, message: targetCustomerMsg });
            recordDiagnosticStage({
              correlationId: effCorrelationId,
              stage: "MEDIA_TRANSCRIBED",
              service: "AI Engine",
              module: "whisper",
              customer: conv.customerName,
              conversationId: conv.sessionId,
              messageId: targetCustomerMsg.evolutionMessageId,
              details: `Nota de voz transcrita: "${trText.slice(0, 120)}"`
            });
            console.log(`\u2705 [Audio Whisper Transcrito]: "${trText}"`);
          }
        } catch (whisperErr) {
          console.log("\u26A0\uFE0F [Whisper Audio Notice]:", whisperErr?.message || whisperErr);
        }
      }
    }
    if (targetCustomerMsg.quotedMessage && targetCustomerMsg.quotedMessage.id && (!targetCustomerMsg.quotedMessage.text || targetCustomerMsg.quotedMessage.text === "\u{1F3A4} Nota de voz citada" || targetCustomerMsg.quotedMessage.text === "\u{1F3A4} Nota de voz de WhatsApp" || targetCustomerMsg.quotedMessage.text === "\u{1F3A4} Nota de voz anterior")) {
      const qCleanId = targetCustomerMsg.quotedMessage.id.replace(/^evo-/, "");
      let qTr = transcriptionsByMsgId.get(qCleanId) || transcriptionsByMsgId.get(`evo-${qCleanId}`);
      if (!qTr) {
        const parentInConv = conv.messages.find(
          (m) => m.evolutionMessageId === qCleanId || m.id === `evo-${qCleanId}` || m.id === qCleanId
        );
        if (parentInConv?.transcription) {
          qTr = parentInConv.transcription;
        }
      }
      if (!qTr) {
        try {
          const qMedia = await fetchMediaBase64FromEvolution(qCleanId, false, conv.sessionId);
          if (qMedia?.base64) {
            qTr = await transcribeAudioWithOpenAI(qMedia.base64, qMedia.mimetype);
            if (qTr) {
              saveTranscriptionForId(qCleanId, qTr);
            }
          }
        } catch {
        }
      }
      if (qTr) {
        targetCustomerMsg.quotedMessage.text = `\u{1F3A4} "${qTr}"`;
        targetCustomerMsg.quotedMessage.type = "audio";
        saveQuotedMessageForId(targetCustomerMsg.evolutionMessageId || targetCustomerMsg.id, targetCustomerMsg.quotedMessage);
        broadcastEvent("message_updated", { sessionId: conv.sessionId, message: targetCustomerMsg });
      }
    }
    let detectedImageQuery = "";
    if (targetCustomerMsg.type === "image" && targetCustomerMsg.evolutionMessageId && !targetCustomerMsg.aiAnalysis) {
      try {
        console.log(`\u{1F4F7} [Image Processing]: Descargando imagen para clasificar con Visi\xF3n (msgId: ${targetCustomerMsg.evolutionMessageId})...`);
        let media = await fetchMediaBase64FromEvolution(targetCustomerMsg.evolutionMessageId, false, conv.sessionId);
        if (!media) {
          await new Promise((r) => setTimeout(r, 800));
          media = await fetchMediaBase64FromEvolution(targetCustomerMsg.evolutionMessageId, false, conv.sessionId);
        }
        if (media && media.base64) {
          recordDiagnosticStage({
            correlationId: effCorrelationId,
            stage: "MEDIA_DOWNLOADED",
            service: "Evolution API",
            module: "media",
            customer: conv.customerName,
            conversationId: conv.sessionId,
            messageId: targetCustomerMsg.evolutionMessageId,
            details: `Imagen descargada (${media.mimetype})`
          });
          const visionResult = await analyzeCustomerImageWithVision(media.base64, media.mimetype);
          targetCustomerMsg.aiAnalysis = visionResult.interpretedText;
          aiAnalysisByMsgId.set(targetCustomerMsg.evolutionMessageId, visionResult.interpretedText);
          if (visionResult.suggestedQuery) {
            detectedImageQuery = visionResult.suggestedQuery;
          }
          recordDiagnosticStage({
            correlationId: effCorrelationId,
            stage: "MEDIA_TRANSCRIBED",
            service: "AI Engine",
            module: "vision",
            customer: conv.customerName,
            conversationId: conv.sessionId,
            messageId: targetCustomerMsg.evolutionMessageId,
            details: `Imagen analizada (${visionResult.imageType}): ${visionResult.interpretedText.slice(0, 120)}`
          });
          broadcastEvent("message_updated", { sessionId: conv.sessionId, message: targetCustomerMsg });
          console.log(`\u2705 [Image Vision (${visionResult.imageType})]: ${visionResult.interpretedText}`);
        }
      } catch (e) {
        recordDiagnosticStage({
          correlationId: effCorrelationId,
          stage: "MEDIA_TRANSCRIBED",
          service: "AI Engine",
          module: "vision",
          customer: conv.customerName,
          conversationId: conv.sessionId,
          messageId: targetCustomerMsg.evolutionMessageId,
          success: false,
          severity: "HIGH",
          details: `Error al analizar imagen: ${e?.message || e}`
        });
      }
    }
    if (targetCustomerMsg.type === "video" && !targetCustomerMsg.aiAnalysis) {
      try {
        const msgKey = targetCustomerMsg.evolutionMessageId || targetCustomerMsg.id;
        const cleanKey = msgKey.replace(/^evo-/, "");
        const thumbB64 = videoThumbnailsByMsgId.get(cleanKey) || videoThumbnailsByMsgId.get(msgKey);
        if (thumbB64) {
          console.log(`\u{1F3AC} [Video Thumbnail Vision]: Analizando portada de video/TikTok con GPT-4o Vision (msgId: ${cleanKey})...`);
          const visionResult = await analyzeCustomerImageWithVision(thumbB64, "image/jpeg");
          if (visionResult?.interpretedText) {
            targetCustomerMsg.aiAnalysis = visionResult.interpretedText;
            aiAnalysisByMsgId.set(cleanKey, visionResult.interpretedText);
            if (visionResult.suggestedQuery) {
              detectedImageQuery = visionResult.suggestedQuery;
            }
            broadcastEvent("message_updated", { sessionId: conv.sessionId, message: targetCustomerMsg });
            console.log(`\u2705 [Video Vision Analizado]: ${visionResult.interpretedText}`);
          }
        }
      } catch (e) {
        console.log("[Video Thumbnail Vision Info]:", e?.message || e);
      }
    }
    if (targetCustomerMsg.quotedMessage) {
      const qId = targetCustomerMsg.quotedMessage.id;
      const cleanQId = qId ? qId.replace(/^evo-/, "") : "";
      const isQuotedIdInChatHistory = qId ? conv.messages.some(
        (m) => m.id !== targetCustomerMsg.id && (m.evolutionMessageId === qId || m.evolutionMessageId === cleanQId || m.id === `evo-${cleanQId}`)
      ) : true;
      if (cleanQId && !targetCustomerMsg.quotedMessage.aiAnalysis) {
        const prevAnalysis = aiAnalysisByMsgId.get(cleanQId) || aiAnalysisByMsgId.get(qId || "") || conv.messages.find((m) => m.evolutionMessageId === cleanQId || m.id === `evo-${cleanQId}`)?.aiAnalysis;
        if (prevAnalysis) {
          targetCustomerMsg.quotedMessage.aiAnalysis = prevAnalysis;
        }
      }
      if (!targetCustomerMsg.quotedMessage.isStatusReply && !isQuotedIdInChatHistory && (targetCustomerMsg.quotedMessage.type === "image" || targetCustomerMsg.quotedMessage.type === "video")) {
        targetCustomerMsg.quotedMessage.isStatusReply = true;
        targetCustomerMsg.quotedMessage.author = "Estado de WhatsApp de Todo Lapto (Story)";
      }
      if (!targetCustomerMsg.quotedMessage.aiAnalysis && (targetCustomerMsg.quotedMessage.mediaBase64 || targetCustomerMsg.quotedMessage.isStatusReply || targetCustomerMsg.quotedMessage.type === "image" || targetCustomerMsg.quotedMessage.type === "video")) {
        try {
          let qBase64 = targetCustomerMsg.quotedMessage.mediaBase64 || (cleanQId ? videoThumbnailsByMsgId.get(cleanQId) : void 0);
          let qMime = targetCustomerMsg.quotedMessage.mediaMimeType || "image/jpeg";
          if (!qBase64 && qId && targetCustomerMsg.quotedMessage.type !== "video") {
            const fetchedQuoted = await fetchMediaBase64FromEvolution(
              qId,
              false,
              targetCustomerMsg.quotedMessage.isStatusReply ? "status@broadcast" : conv.sessionId
            );
            if (fetchedQuoted?.base64) {
              qBase64 = fetchedQuoted.base64;
              qMime = fetchedQuoted.mimetype || "image/jpeg";
            }
          }
          if (qBase64) {
            console.log(`\u{1F4F1} [Status/Quoted Vision]: Analizando imagen/portada citada con GPT-4o Vision...`);
            const statusVisionPrompt = `Analiza esta imagen (o portada de video/TikTok/Estado de WhatsApp) sobre la cual el cliente est\xE1 preguntando: "${targetCustomerMsg.transcription || targetCustomerMsg.content}".
Extrae con m\xE1xima precisi\xF3n:
1. Qu\xE9 producto, laptop, marca, color o promoci\xF3n (ej. "PAQUETE DE OFFICE", Dell Latitude, Lenovo ThinkPad, HP ProBook, etc.) aparece en la imagen.
2. Cualquier texto, precio en RD$, procesador (Core i3/i5/i7, Celeron, Ryzen), memoria RAM, disco SSD o promoci\xF3n escrita dentro de la imagen o video.
3. Si es una foto real sin texto, describe la marca, l\xEDnea, color y caracter\xEDsticas visibles del equipo.`;
            const qAnalysis = await analyzeImageWithOpenAI(qBase64, qMime, statusVisionPrompt);
            if (qAnalysis) {
              targetCustomerMsg.quotedMessage.aiAnalysis = qAnalysis;
              broadcastEvent("message_updated", { sessionId: conv.sessionId, message: targetCustomerMsg });
              console.log(`\u2705 [Status Vision Analizada]: ${qAnalysis.slice(0, 140)}...`);
            }
          }
        } catch (e) {
          console.log("[Quoted/Status Vision Info]:", e?.message || e);
        }
      }
    }
    const isStatusReply = Boolean(targetCustomerMsg.quotedMessage?.isStatusReply);
    const mentionsStatus = isWhatsAppStatusInquiry(
      targetCustomerMsg.transcription || targetCustomerMsg.content || "",
      isStatusReply
    );
    let baseCustomerText = "";
    if (targetCustomerMsg.type === "audio") {
      baseCustomerText = targetCustomerMsg.transcription ? targetCustomerMsg.transcription : targetCustomerMsg.quotedMessage?.text || targetCustomerMsg.quotedMessage?.aiAnalysis ? "El cliente envi\xF3 un audio sobre la consulta citada" : "Hola, buenas";
    } else if (targetCustomerMsg.type === "image") {
      const caption = targetCustomerMsg.content && targetCustomerMsg.content !== "\u{1F4F7} Foto" ? targetCustomerMsg.content : "";
      baseCustomerText = targetCustomerMsg.aiAnalysis ? caption ? `${caption}
${targetCustomerMsg.aiAnalysis}` : targetCustomerMsg.aiAnalysis : caption || "El cliente envi\xF3 una imagen adjunta";
    } else if (targetCustomerMsg.type === "video") {
      const caption = targetCustomerMsg.content && !targetCustomerMsg.content.includes("[El cliente envi\xF3 un VIDEO") ? targetCustomerMsg.content : "";
      baseCustomerText = targetCustomerMsg.aiAnalysis ? caption ? `${caption}
[Video/TikTok analizado visualmente]: ${targetCustomerMsg.aiAnalysis}` : `[Video/TikTok analizado visualmente]: ${targetCustomerMsg.aiAnalysis}` : caption || "El cliente envi\xF3 un video de producto o TikTok sin texto adicional";
    } else {
      baseCustomerText = targetCustomerMsg.content || "Hola, me gustar\xEDa recibir informaci\xF3n.";
    }
    const hasQuote = Boolean(
      targetCustomerMsg.quotedMessage?.text?.trim() || targetCustomerMsg.quotedMessage?.aiAnalysis?.trim()
    );
    const isSimpleMsg = !isStatusReply && !mentionsStatus && targetCustomerMsg.type !== "audio" && targetCustomerMsg.type !== "image" && isSimpleConversationalMessage(baseCustomerText, hasQuote);
    let quotedBlock = "";
    if (isStatusReply) {
      const statusText = targetCustomerMsg.quotedMessage?.text || "\u{1F4F7} [Foto / Oferta publicada en el Estado de WhatsApp de Todo Lapto]";
      const statusVisionDetail = targetCustomerMsg.quotedMessage?.aiAnalysis ? `
\u{1F50D} [Contenido visual detectado por IA en la imagen/flyer del Estado]:
${targetCustomerMsg.quotedMessage.aiAnalysis}
` : "";
      quotedBlock = `
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F4CC} [ATENCI\xD3N M\xC1XIMA \u2014 EL CLIENTE EST\xC1 PREGUNTANDO DIRECTAMENTE DESDE UN ESTADO DE WHATSAPP (STORY) DE TODO LAPTO]
El cliente vio un Estado de WhatsApp subido por Todo Lapto y escribi\xF3 su pregunta directamente desde ese estado (en vez de escribir sin contexto en el chat).

\u{1F4C4} Texto / pie de foto del Estado al que responde el cliente:
"""
${statusText}
"""${statusVisionDetail}
\u{1F4AC} Pregunta o mensaje del cliente sobre ESTE estado:
"${baseCustomerText}"

\u{1F3AF} INSTRUCCI\xD3N OBLIGATORIA PARA CONTESTAR EN BASE A LO QUE PREGUNTA EL CLIENTE DE ESE ESTADO:
1. Contesta DIRECTAMENTE a lo que el cliente est\xE1 preguntando ("${baseCustomerText}") sobre el equipo o promoci\xF3n de ese estado:
   - Si pregunta por el precio ("\xBFPrecio?", "\xBFCu\xE1nto cuesta?", "\xBFEn cu\xE1nto sale?", "Info"): ind\xEDcale el precio exacto en RD$, el modelo y las especificaciones clave del equipo del estado (cruz\xE1ndolo con el inventario en tiempo real o los estados activos).
   - Si pregunta si est\xE1 disponible ("\xBFTodav\xEDa la tienen?", "\xBFDisponible?"): conf\xEDrmale disponibilidad inmediata en stock de ese equipo del estado.
   - Si hace una pregunta espec\xEDfica sobre el equipo del estado ("\xBFCu\xE1nta RAM tiene?", "\xBFEs t\xE1ctil?", "\xBFTiene garant\xEDa?", "\xBFHacen env\xEDo?"): responde exactamente esa pregunta sobre el equipo del estado.
2. NO env\xEDes el cat\xE1logo completo de 38 laptops cuando el cliente est\xE1 preguntando por el equipo espec\xEDfico de un estado; enf\xF3cate en el producto del estado por el que pregunt\xF3.
3. Cierra de forma cordial ofreciendo retiro en nuestra tienda f\xEDsica de la Av. Charles de Gaulle #133 o env\xEDo a domicilio con pago contra entrega en Santo Domingo \u{1F69A}.
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
`;
    } else if (mentionsStatus) {
      quotedBlock = `
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F4F1} [ATENCI\xD3N \u2014 EL CLIENTE PREGUNTA POR UN ESTADO DE WHATSAPP / HISTORIA SUBIDA HOY]
El cliente menciona que vio un estado o publicaci\xF3n de Todo Lapto ("${baseCustomerText}").
Consulta la lista de ESTADOS DE WHATSAPP ACTIVOS inyectada en tu instrucci\xF3n del sistema:
- Si se refiere a uno de los modelos publicados en el estado de hoy, responde directamente a lo que pregunta sobre ese modelo con su precio y stock.
- Si no especific\xF3 cu\xE1l de las opciones vio, menci\xF3nale brevemente los modelos destacados del estado de hoy o p\xEDdele que te responda directamente desde el estado o env\xEDe captura \u{1F4F8}.
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
`;
    } else if (hasQuote) {
      const quotedVisionDetail = targetCustomerMsg.quotedMessage?.aiAnalysis ? `
\u{1F50D} [Contenido visual de la imagen citada]:
${targetCustomerMsg.quotedMessage.aiAnalysis}
` : "";
      quotedBlock = `
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F4CC} [ATENCI\xD3N M\xC1XIMA \u2014 EL CLIENTE EST\xC1 CITANDO UN MENSAJE ANTERIOR DE LA CONVERSACI\xD3N]
Autor del mensaje citado: ${targetCustomerMsg.quotedMessage.author || "Todo Lapto"}
Contenido del mensaje anterior que el cliente est\xE1 citando:
"""
${targetCustomerMsg.quotedMessage.text || "\u{1F4F7} [Imagen citada]"}
"""${quotedVisionDetail}
Mensaje actual del cliente sobre esta cita anterior:
"${baseCustomerText}"

\u26A0\uFE0F REGLAS OBLIGATORIAS PARA ESTA CITA:
1. Toma como referencia TANTO el mensaje citado como el mensaje nuevo del cliente (el motivo por el que lo cit\xF3: "${baseCustomerText}"). Responde combinando ambos de forma directa y natural.
2. SI EL MENSAJE CITADO ES UNA PREGUNTA OPERATIVA (ej. "\xBFEst\xE1n laborando?", "\xBFAbren hoy?", "\xBFCu\xE1l es el horario?", "\xBFD\xF3nde est\xE1n ubicados?", "\xBFHacen env\xEDos?", "\xBFTienen garant\xEDa?"): Responde DIRECTA y EXACTAMENTE a esa pregunta citada informando el estado de la tienda f\xEDsica en la Av. Charles de Gaulle #133. EST\xC1 TERMINANTEMENTE PROHIBIDO enviar cat\xE1logos o listas de productos cuando el cliente cita una pregunta operativa.
3. SI EL MENSAJE CITADO O EL NUEVO ES UNA NOTA DE VOZ O IMAGEN: Interpreta su contenido junto con la cita y responde directo al punto. Si la nota de voz fue corta o solo envi\xF3 "?" / ".", atiende directamente la consulta o pregunta citada.
4. SI CITA UN PRODUCTO O LAPTOP: Confirma precio, stock y specs de ese producto citado y responde al motivo de su mensaje. EST\xC1 ESTRICTAMENTE PROHIBIDO VOLVER A ENVIAR LA LISTA DE LAS 38 LAPTOPS O EL CAT\xC1LOGO COMPLETO AQU\xCD.
5. TONO 100% HUMANO Y NATURAL: Responde exactamente como una persona normal atendiendo por WhatsApp (c\xE1lido, directo y conciso). EST\xC1 TERMINANTEMENTE PROHIBIDO decir frases rob\xF3ticas o de sistema como "Reconozco tus mensajes y notas de voz citadas", "Reconozco tu mensaje citado", "Vi que citaste", "Seg\xFAn tu nota de voz citada" o mencionar que eres un bot que reconoce audios o citas.
6. ESTRICTAMENTE PROHIBIDO decir "Dame un momento para confirmar esa informaci\xF3n...", pedir que repitan lo dicho, o enviar mensajes evasivos. Tienes todo el contexto citado e inventario en tiempo real.
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
`;
    }
    const quotedContentStr = targetCustomerMsg.quotedMessage?.text || targetCustomerMsg.quotedMessage?.aiAnalysis || "";
    const quotedParticipantStr = targetCustomerMsg.quotedMessage?.author || "";
    const n8nContextBlock = hasQuote || isStatusReply ? `\u{1F4CB} [DATOS NORMALIZADOS DE LA ENTRADA (PARIDAD N8N)]:
- chat_input: "${baseCustomerText}"
- has_quoted_message: ${hasQuote || isStatusReply}
- quoted_message_content: "${quotedContentStr}"
- quoted_participant: "${quotedParticipantStr}"

` : "";
    const customerMessageText = quotedBlock ? `${n8nContextBlock}${quotedBlock}
Consulta del cliente: "${baseCustomerText}"` : `${n8nContextBlock}${baseCustomerText}`;
    const systemInstruction = buildMasterSalesSystemInstruction(conv, customerMessageText);
    const fullHistoryTurns = buildChatHistoryTurns(conv);
    if (fullHistoryTurns.length > 0 && fullHistoryTurns[fullHistoryTurns.length - 1].role === "user") {
      fullHistoryTurns.pop();
    }
    const historyTurns = isSimpleMsg ? fullHistoryTurns.slice(-4) : fullHistoryTurns;
    console.log(
      `\u{1F916} [Sales Bot Generating Reply (${triggerSource})]: Cliente="${conv.customerName}" | Citando="${hasQuote ? "S\xCD" : "NO"}" | Motor=OpenAI (${appConfig.aiProvider?.model || DEFAULT_OPENAI_MODEL}) | Corr=${effCorrelationId}`
    );
    const rdNow = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
    const liveTimePromptNotice = `[\u{1F552} HORA OFICIAL EN REP\xDABLICA DOMINICANA (AMERICA/SANTO_DOMINGO UTC-4)]:
- Fecha y hora actual en RD: ${rdNow.fullDateStr} \xB7 ${rdNow.time12} (${rdNow.time24} hrs)
- Estado operativo del negocio: ${rdNow.statusSummary} (${rdNow.statusDetail})
- Pr\xF3xima apertura comercial: ${rdNow.nextOpeningStr}
${rdNow.movedHolidayNotice ? `- Aviso de feriado hoy: ${rdNow.movedHolidayNotice}
` : ""}${rdNow.isOpen ? "\u{1F449} INSTRUCCI\xD3N DE HORARIO: La tienda f\xEDsica (Av. Charles de Gaulle #133) y el servicio de entregas est\xE1n ABIERTOS ahora mismo." : `\u{1F449} INSTRUCCI\xD3N DE HORARIO: Si el cliente SOLO est\xE1 saludando o preguntando por productos/precios, NO menciones que estamos cerrados; responde directo al grano. \xDANICAMENTE menciona que estamos cerrados (y que despachamos ${rdNow.nextOpeningStr}) si el cliente pregunta por el horario, si puede pasar por la tienda ahora mismo, o al momento de confirmar el despacho de un pedido.`}`;
    const isCatalogSectionPresent = systemInstruction.includes("=== \u{1F3AF} CAT\xC1LOGO COMPLETO OBLIGATORIO DE") || systemInstruction.includes("=== \u{1F3AF} FILTRO ESTRICTO ACTIVO");
    const hasPriorMessages = (conv.messages || []).filter((m) => m.id !== targetCustomerMsg.id).length > 0;
    const conversationStateNotice = isCatalogSectionPresent ? `
\u{1F6A8} INSTRUCCI\xD3N CR\xCDTICA DE CAT\xC1LOGO COMPLETO: El cliente est\xE1 consultando por productos o pidiendo ver cu\xE1les tenemos disponibles. EST\xC1 ESTRICTAMENTE PROHIBIDO responder en 1 o 2 l\xEDneas diciendo "S\xED tenemos disponibles, \xBFbuscas alg\xFAn modelo o presupuesto?". DEBES ENVIAR AHORA MISMO LA LISTA COMPLETA DE TODOS LOS PRODUCTOS INCLUIDOS EN LA SECCI\xD3N "=== \u{1F3AF} CAT\xC1LOGO COMPLETO OBLIGATORIO ===" O "=== \u{1F3AF} FILTRO ESTRICTO ACTIVO ===" DEL INVENTARIO (desde el *1.* hasta el \xFAltimo producto de la lista, sin omitir ninguno).` : hasPriorMessages ? `
\u26A0\uFE0F REGLA DE CONVERSACI\xD3N EN CURSO: El cliente ya est\xE1 en medio de una conversaci\xF3n previa contigo en este chat. No vuelvas a enviar saludos de bienvenida ("\xA1Hola [Nombre]!", "Bienvenido a Todo Lapto...") y responde directo a lo que acaba de consultar.` : "";
    const recentCustomerTextForFallback = (conv.messages || []).filter((m) => m.sender === "customer").slice(-6).reverse().map((m) => [m.transcription || m.content || "", m.aiAnalysis || ""].filter(Boolean).join(" ")).join("\n");
    const promptToSend = isSimpleMsg ? `${liveTimePromptNotice}

El cliente (${conv.customerName}) acaba de enviar un saludo o cortes\xEDa: "${baseCustomerText}".
Responde en m\xE1ximo 1 o 2 l\xEDneas cortas y cordiales salud\xE1ndole por su nombre y pregunt\xE1ndole en qu\xE9 equipo, laptop, impresora o accesorio le podemos colaborar hoy. EST\xC1 ESTRICTAMENTE PROHIBIDO enviar listas de productos, precios o cat\xE1logos en este mensaje.` : `${liveTimePromptNotice}${conversationStateNotice}

Mensaje actual del cliente (${conv.customerName}):
${customerMessageText}

Responde ahora como el Agente Oficial de Ventas de Todo Lapto${isCatalogSectionPresent ? " cumpliendo estrictamente las instrucciones de cat\xE1logo completo:" : ":"}${isAdvisorModeQuery(baseCustomerText) ? buildAdvisorDirectives(baseCustomerText, recentCustomerTextForFallback) : ""}`;
    let aiReply = "";
    let toolsExecuted = [];
    let providerUsed = "openai";
    let modelUsed = appConfig.aiProvider?.model || DEFAULT_OPENAI_MODEL;
    renewCrossProcessBotLock(contactKeys, effOwnerId, BOT_LOCK_TTL_MS);
    recordDiagnosticStage({
      correlationId: effCorrelationId,
      stage: "AI_REQUEST_STARTED",
      service: "AI Engine",
      module: "openai",
      customer: conv.customerName,
      conversationId: conv.sessionId,
      messageId: initialMsgId,
      details: `Generando respuesta para: "${baseCustomerText.slice(0, 100)}"`
    });
    const humanOrTechEscalation = resolveHumanOrTechnicianEscalation(
      conv,
      targetCustomerMsg,
      baseCustomerText
    );
    const directSelectionOrDiscount = humanOrTechEscalation ? null : resolveDirectProductSelectionOrDiscountReply(
      conv,
      targetCustomerMsg,
      baseCustomerText
    );
    const storeAnswer = humanOrTechEscalation ? null : resolveDirectStoreQuestion(baseCustomerText, conv, targetCustomerMsg.quotedMessage?.text);
    const directQuotedReply = !humanOrTechEscalation && hasQuote && !isRecommendationRequest(baseCustomerText) ? resolveQuotedMessageDirectReply(conv, targetCustomerMsg) : null;
    const genericFamily = humanOrTechEscalation ? null : detectGenericProductFamily(baseCustomerText);
    const catalogBlockMatch = systemInstruction.match(/<!-- \[CATALOG_BLOCK_START\] -->\s*([\s\S]*?)\s*<!-- \[CATALOG_BLOCK_END\] -->/) || (genericFamily || detectRequestedSpecs(baseCustomerText).length > 0 || Boolean(detectRequestedBrandOrLine(baseCustomerText)) ? getRelevantProductsHighlight(
      baseCustomerText,
      targetCustomerMsg.quotedMessage?.text || "",
      recentCustomerTextForFallback
    ).match(/<!-- \[CATALOG_BLOCK_START\] -->\s*([\s\S]*?)\s*<!-- \[CATALOG_BLOCK_END\] -->/) : null);
    const normalizedForIntent = (baseCustomerText || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const isRepairOrPickupQuery = isRepairOrWorkshopMessage(baseCustomerText) || /\b(reparacion|reparar|reparando|repararon|arreglar|arreglando|arreglaron|taller|lista para|listo para|ir a retirar|retirarla|retirarlo|recoger|recogerla|mi pc|mi laptop|mi equipo|que me dicen de|ya esta lista|ya esta listo)\b/i.test(
      normalizedForIntent
    );
    const isQuotationOrBuyQuery = isQuotationOrPurchaseIntent(baseCustomerText);
    const isUseCaseRecommendationQuery = isRecommendationRequest(baseCustomerText) || /\b(oficina|diseno|arquitectura|ingenier|programacion|gaming|juego|juegos|universidad|estudio|estudiantes|trabajo|contabilidad|algunos de los modelos|me funcionen|para mi|recomend|cual me recomiendas|cual es mejor|presupuesto|economica|barata|baratas)\b/i.test(
      normalizedForIntent
    );
    const isGenericCategoryInquiry = !storeAnswer && !hasQuote && !isStatusReply && !isRepairOrPickupQuery && !isQuotationOrBuyQuery && !isUseCaseRecommendationQuery && !directSelectionOrDiscount && !isCustomerSellingOrStoreBuyingQuery(baseCustomerText) && !isAdvisoryOrComparisonQuestion(baseCustomerText) && !isWarrantyOrPolicyOrFeatureQuestion(baseCustomerText) && !isDiscountInquiry(baseCustomerText) && !isPositionalOrNumberSelection(baseCustomerText) && !hasSpecificModelCodeInText(baseCustomerText) && (targetCustomerMsg.type !== "audio" || Boolean(targetCustomerMsg.transcription)) && targetCustomerMsg.type !== "image" && targetCustomerMsg.type !== "video" && (Boolean(genericFamily) || detectRequestedSpecs(baseCustomerText).length > 0 || Boolean(detectRequestedBrandOrLine(baseCustomerText)) || /\b(catalogo|lista de precios|lista de laptops|que laptops tienen|cuales laptops tienen|cual computadora tienes|cuales computadoras tienes|que computadora tienes|que computadoras tienen|cuales tienen|modelos disponibles|que tienen disponible)\b/i.test(
      normalizedForIntent
    ));
    const isGeneralOfferQuery = isGeneralStoreOfferOrCategoriesQuery(baseCustomerText);
    const isBareQuestionMark = /^\s*[?¿]+\s*$/.test(baseCustomerText) && !hasQuote;
    if (humanOrTechEscalation) {
      aiReply = humanOrTechEscalation.reply;
      providerUsed = "openai";
      modelUsed = "technician-escalation-engine";
      toolsExecuted = ["notificar_equipo"];
      notifyTechnicianAndTeam(humanOrTechEscalation.technicianAlertText).catch(() => {
      });
    } else if (isGeneralOfferQuery) {
      aiReply = buildGeneralStoreOfferSummary(conv, baseCustomerText);
      providerUsed = "openai";
      modelUsed = "store-categories-engine";
    } else if (isBareQuestionMark) {
      const cname = conv.customerName && !isGenericContactName(conv.customerName) ? `, ${conv.customerName}` : "";
      aiReply = `\xBFDime${cname}? \u{1F60A} \xBFEn qu\xE9 equipo, producto o servicio t\xE9cnico te podemos ayudar?`;
      providerUsed = "deterministic";
      modelUsed = "bare-question-clarifier";
    } else if (directSelectionOrDiscount) {
      aiReply = directSelectionOrDiscount.reply;
      providerUsed = "openai";
      modelUsed = directSelectionOrDiscount.advisorAlertText ? "discount-advisor-escalation" : "catalog-selection-engine";
      if (directSelectionOrDiscount.advisorAlertText) {
        toolsExecuted = ["notificar_equipo"];
        notifyTechnicianAndTeam(directSelectionOrDiscount.advisorAlertText).catch(() => {
        });
      }
    } else if (directQuotedReply) {
      aiReply = directQuotedReply;
      providerUsed = "openai";
      modelUsed = "quoted-context-engine";
    } else if (storeAnswer) {
      aiReply = storeAnswer;
    } else if (isSimpleMsg) {
      aiReply = buildInstantConversationalReply(conv, baseCustomerText);
    } else {
      const aiResult = await generateTextWithConfiguredAI({
        prompt: promptToSend,
        systemInstruction,
        chatMessages: historyTurns,
        allowFallback: false
      });
      const processed = await processAndExecuteCrmTools(aiResult.text || "", conv);
      let candidateReply = processed.cleanText.trim();
      if (isGenericCategoryInquiry && catalogBlockMatch && isCatalogSectionPresent && catalogBlockMatch[1].length > 250) {
        const expectedCount = (catalogBlockMatch[1].match(/\*\d{1,2}\.\*\s*\*/g) || []).length;
        const actualCount = (candidateReply.match(/(?:\*\d{1,2}\.\*|\b\d{1,2}\.)\s*\*/g) || []).length;
        const falselyClaimsOutOfStock = /\b(no\s+tenemos\s+(?:laptops?|equipos?|impresoras?|modelos?)\s+disponibles|no\s+contamos\s+con\s+(?:laptops?|equipos?))\b/i.test(
          candidateReply
        );
        if (isTruncatedCatalogIntro(candidateReply) || falselyClaimsOutOfStock || expectedCount >= 4 && actualCount < Math.ceil(expectedCount * 0.6)) {
          candidateReply = catalogBlockMatch[1].trim();
        }
      }
      candidateReply = await enforceRealInventoryOnAiReply(
        candidateReply,
        baseCustomerText,
        isUseCaseRecommendationQuery ? void 0 : catalogBlockMatch?.[1],
        async (correction) => {
          const retry = await generateTextWithConfiguredAI({
            prompt: `${promptToSend}

${correction}`,
            systemInstruction,
            chatMessages: historyTurns,
            allowFallback: false
          });
          return (retry.text || "").replace(/<crm_tools>[\s\S]*?<\/crm_tools>/gi, "").trim();
        },
        recentCustomerTextForFallback
      );
      const hasHallucinatedTemplateCatalog = /\*\(\.\.\.contin[uú]a enumerando/i.test(candidateReply) || /https:\/\/todolapto\.com\.do\/shop\/\.\.\./i.test(candidateReply) || /hp-15-dw1085nr/i.test(candidateReply);
      const isProductIntent = !isAdvisoryOrComparisonQuestion(baseCustomerText) && !isWarrantyOrPolicyOrFeatureQuestion(baseCustomerText) && (isGenericCategoryInquiry || isUseCaseRecommendationQuery || isGeneralOfferQuery || detectRequestedSpecs(baseCustomerText).length > 0 || Boolean(detectRequestedBrandOrLine(baseCustomerText)) || /\b(laptop|laptops|lapto|computadora|pc|producto|productos|impresora|monitor|tablet|accesorio|catalogo|catálogo|modelo|modelos|precio|precios)\b/i.test(
        normalizedForIntent
      ));
      if (hasHallucinatedTemplateCatalog || !isProductIntent && (/Cat[aá]logo completo de laptops/i.test(candidateReply) || (candidateReply.match(/\*\d{1,2}\.\*\s*\*/g) || []).length >= 10)) {
        const prefixBeforeCatalog = candidateReply.split(/🖥️\s*\*?Cat[aá]logo completo|📦\s*\*?Cat[aá]logo completo/i)[0].trim();
        if (prefixBeforeCatalog && prefixBeforeCatalog.length >= 25 && !hasHallucinatedTemplateCatalog) {
          candidateReply = prefixBeforeCatalog;
        } else {
          const fallbackQuote = resolveQuotedMessageDirectReply(conv, targetCustomerMsg);
          if (fallbackQuote) {
            candidateReply = fallbackQuote;
          } else {
            const resolvedCtx = resolveCatalogItemAndModelReference(
              conv,
              baseCustomerText,
              targetCustomerMsg.quotedMessage?.text || ""
            );
            if (resolvedCtx?.product) {
              const p = resolvedCtx.product;
              const posBadge = resolvedCtx.itemNumber ? ` (opci\xF3n *#${resolvedCtx.itemNumber}* de la lista)` : "";
              const condBadge = p.condition === "Nuevo" ? "\u2728 Nuevo de Caja (Garant\xEDa 1 a\xF1o)" : "\u267B\uFE0F Reacondicionado Clase A (Garant\xEDa 6 meses)";
              candidateReply = `\xA1Claro que s\xED${conv.customerName && !isGenericContactName(conv.customerName) ? `, ${conv.customerName}` : ""}! Te confirmo los detalles de la *${p.name}*${posBadge}:

\u{1F4BB} *${p.name}*
\u{1F4B0} *Precio:* RD$${p.list_price.toLocaleString()} _(Impuestos incluidos)_
\u{1F4E6} *Disponibilidad:* ${p.virtual_available} unidad(es) en stock real
\u{1F3F7}\uFE0F *Condici\xF3n:* ${condBadge}
\u2699\uFE0F *Especificaciones:* ${p.specsSummary || p.description_sale || "Excelente estado y rendimiento garantizado"}
${p.website_url ? `\u{1F517} https://todolapto.com.do${p.website_url}
` : ""}
\xBFDeseas pasar a verla a nuestra tienda en la *Av. Charles de Gaulle No. 133* o prefieres que te coordinemos el env\xEDo a domicilio? \u{1F69A}`;
            } else {
              const safeNamePart = conv.customerName && !isGenericContactName(conv.customerName) ? `, ${conv.customerName}` : "";
              if (hasPriorMessages) {
                if (/\b(gracias|esta bien|si no tienes|no tienes|baja gama)\b/i.test(normalizedForIntent)) {
                  candidateReply = `Entendido${safeNamePart}, disculpa si no te mostr\xE9 de entrada el nivel de equipo que buscabas. \u{1F60A} Si me indicas el procesador, marca o gama exacta que prefieres (por ejemplo *Core i5*, *Core i7*, *Dell*, *HP* o *Lenovo*), te filtro al instante solo esos modelos o le consulto a nuestro t\xE9cnico por ti. \u{1F4BB}`;
                } else {
                  candidateReply = `Con gusto te ayudo${safeNamePart}. \u{1F60A} Ind\xEDcame el procesador, marca o especificaciones exactas que buscas para pasarte directamente los modelos que s\xED cumplen con lo que necesitas. \u{1F4BB}`;
                }
              } else {
                candidateReply = `\xA1Hola${safeNamePart}! \u{1F60A} Cu\xE9ntame qu\xE9 equipo o servicio necesitas para ayudarte de inmediato.`;
              }
            }
          }
        }
      }
      aiReply = candidateReply;
      toolsExecuted = processed.toolsExecuted;
      providerUsed = aiResult.providerUsed;
      modelUsed = aiResult.modelUsed;
    }
    if (!aiReply) {
      throw new Error("No se pudo generar el texto de respuesta.");
    }
    if (humanOrTechEscalation || isRepairOrPickupQuery) {
      conv.intentStatus = "servicio_tecnico";
    } else if (toolsExecuted.includes("odoo_crear_cotizacion") || toolsExecuted.includes("registrar_pedido")) {
      conv.intentStatus = "pedido_confirmado";
    } else if (conv.intentStatus !== "pedido_confirmado" && conv.intentStatus !== "comprobante_enviado") {
      if (isQuotationOrBuyQuery || /\b(apartar|apartala|apartame|quiero\s+comprarl|la\s+quiero|lo\s+quiero|envio\s+a|delivery|transferencia|cuenta\s+de\s+banco|voy\s+a\s+pasar|pasar\s+hoy)\b/i.test(
        normalizedForIntent
      )) {
        conv.intentStatus = "esperando_pago";
      } else if (conv.intentStatus === "explorando" && (isGenericCategoryInquiry || isUseCaseRecommendationQuery || Boolean(directSelectionOrDiscount) || detectRequestedSpecs(baseCustomerText).length > 0 || Boolean(detectRequestedBrandOrLine(baseCustomerText)) || /RD\$\s*\d/i.test(aiReply))) {
        conv.intentStatus = "interesado";
      }
    }
    recordDiagnosticStage({
      correlationId: effCorrelationId,
      stage: "AI_REQUEST_COMPLETED",
      service: "AI Engine",
      module: "openai",
      customer: conv.customerName,
      conversationId: conv.sessionId,
      messageId: initialMsgId,
      details: `Respuesta IA generada (${aiReply.length} caracteres, modelo: ${modelUsed})`
    });
    recordDiagnosticStage({
      correlationId: effCorrelationId,
      stage: "RESPONSE_VALIDATED",
      service: "Backend",
      module: "validator",
      customer: conv.customerName,
      conversationId: conv.sessionId,
      messageId: initialMsgId,
      details: `Respuesta validada y sanitizada (${toolsExecuted.length} herramientas ejecutadas)`
    });
    renewCrossProcessBotLock(contactKeys, effOwnerId, BOT_LOCK_TTL_MS);
    if (triggerSource !== "manual_crm_trigger") {
      const elapsedSinceStart = Date.now() - startTime;
      if (elapsedSinceStart < 1100) {
        await sleepMs(1100 - elapsedSinceStart);
      }
      const evoPreCheck = await hasEvolutionAlreadyAnsweredSince(conv, targetCustomerMsg);
      if (evoPreCheck.answered) {
        if (initialMsgId) {
          markMessageIdProcessed(initialMsgId, contactKeys, {
            correlationId: effCorrelationId,
            conversationId: conv.sessionId,
            responseSent: true
          });
        }
        console.log(`\u{1F6E1}\uFE0F [Pre-Send Deduplication Guard]: Mensaje de ${conv.customerName} ya fue respondido en Evolution API. Evitando duplicado.`);
        return {
          success: true,
          skipped: true,
          reply: aiReply,
          providerUsed,
          modelUsed,
          toolsExecuted: [],
          sentToWhatsApp: false,
          correlationId: effCorrelationId
        };
      }
    }
    recordDiagnosticStage({
      correlationId: effCorrelationId,
      stage: "WHATSAPP_SEND_STARTED",
      service: "Evolution API",
      module: "evolution",
      customer: conv.customerName,
      conversationId: conv.sessionId,
      messageId: initialMsgId,
      details: `Enviando respuesta a WhatsApp (${conv.customerPhone || conv.sessionId})`
    });
    const desiredTotalMs = triggerSource === "manual_crm_trigger" ? 1200 : Math.min(5e3, Math.max(3e3, 2200 + Math.round(aiReply.length * 4)));
    const elapsedBeforeSend = Date.now() - startTime;
    if (elapsedBeforeSend < desiredTotalMs) {
      const remainingTypingMs = desiredTotalMs - elapsedBeforeSend;
      sendEvolutionTypingPresence(conv, remainingTypingMs + 1e3).catch(() => {
      });
      await sleepMs(remainingTypingMs);
    }
    let singleProductForPhoto = directSelectionOrDiscount?.selectedProduct;
    if (!singleProductForPhoto && !humanOrTechEscalation && !storeAnswer && !isSimpleMsg && !/\*2\.\*\s*\*/.test(aiReply) && aiReply.length <= 1050) {
      const shopUrlMatches = aiReply.match(/https?:\/\/(?:www\.)?todolapto\.com\.do(\/shop\/[^\s)\]*_"'<>]+)/gi) || [];
      const uniquePaths = Array.from(
        new Set(
          shopUrlMatches.map((u) => (u.match(/(\/shop\/[^\s)\]*_"'<>]+)/i)?.[1] || "").replace(/[.,;!?*_"'<>`]+$/, "").toLowerCase()).filter(Boolean)
        )
      );
      if (uniquePaths.length === 1) {
        singleProductForPhoto = products.find(
          (p) => p.virtual_available > 0 && String(p.website_url || "").trim().toLowerCase() === uniquePaths[0]
        );
      }
    }
    const targetDelayMs = triggerSource === "manual_crm_trigger" ? 600 : 1200;
    let sentAsImage = false;
    let sentImgDataUri;
    let sendRes;
    if (singleProductForPhoto) {
      const photoRes = await sendOdooProductPhotoWithCaptionToConversation(conv, singleProductForPhoto, aiReply);
      sendRes = { ok: photoRes.ok, messageId: photoRes.messageId };
      sentAsImage = photoRes.sentAsImage;
      sentImgDataUri = photoRes.imgDataUri;
    } else {
      sendRes = await sendEvolutionMessageToConversation(
        conv,
        aiReply,
        targetDelayMs,
        triggerSource === "manual_crm_trigger"
      );
    }
    const sentOk = sendRes.ok;
    const durationMs = Date.now() - startTime;
    if (!sentOk) {
      recordDiagnosticStage({
        correlationId: effCorrelationId,
        stage: "WHATSAPP_SEND_COMPLETED",
        service: "Evolution API",
        module: "evolution",
        customer: conv.customerName,
        conversationId: conv.sessionId,
        messageId: initialMsgId,
        success: false,
        severity: "HIGH",
        details: "No se pudo entregar a WhatsApp (Evolution API desconectado o socket cerrado)"
      });
      recordBotAuditLog({
        customerName: conv.customerName,
        customerPhone: conv.customerPhone,
        sessionId: conv.sessionId,
        triggerSource,
        incomingMessageId: initialLastMsg?.evolutionMessageId || initialLastMsg?.id || "",
        incomingText: baseCustomerText,
        decision: "error",
        reason: `No se pudo entregar a WhatsApp (Evolution API desconectado o n\xFAmero inv\xE1lido)`,
        replyText: aiReply,
        durationMs
      });
      return {
        success: false,
        reply: aiReply,
        providerUsed,
        modelUsed,
        toolsExecuted,
        sentToWhatsApp: false,
        correlationId: effCorrelationId,
        error: "No se pudo entregar a WhatsApp porque la sesi\xF3n de Evolution API est\xE1 desconectada. Por favor verifica o escanea el c\xF3digo QR."
      };
    }
    recordDiagnosticStage({
      correlationId: effCorrelationId,
      stage: "WHATSAPP_SEND_COMPLETED",
      service: "Evolution API",
      module: "evolution",
      customer: conv.customerName,
      conversationId: conv.sessionId,
      messageId: sendRes.messageId || initialMsgId,
      details: `Entregado exitosamente a WhatsApp en ${durationMs}ms${sentAsImage ? " (Foto Odoo + ficha)" : ""}`
    });
    const assistantMessage = {
      id: sendRes.messageId ? `evo-${sendRes.messageId}` : `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      evolutionMessageId: sendRes.messageId,
      sender: "assistant",
      type: sentAsImage ? "image" : "text",
      content: aiReply,
      mediaUrl: sentImgDataUri || (sentAsImage ? singleProductForPhoto?.image_url : void 0),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      status: "sent"
    };
    if (sendRes.messageId) {
      markMessageIdProcessed(sendRes.messageId, contactKeys, {
        correlationId: effCorrelationId,
        conversationId: conv.sessionId,
        responseSent: true
      });
    }
    if (initialMsgId) {
      markMessageIdProcessed(initialMsgId, contactKeys, {
        correlationId: effCorrelationId,
        conversationId: conv.sessionId,
        responseSent: true,
        orderOrQuoteCreated: toolsExecuted.some((t) => t === "odoo_crear_cotizacion" || t === "registrar_pedido")
      });
    }
    if (!isDuplicateChatMessage(conv.messages, assistantMessage)) {
      recordLocalMessage(conv.sessionId, assistantMessage, conv.customerPhone);
      conv.messages.push(assistantMessage);
    }
    conv.lastTimestamp = assistantMessage.timestamp;
    conv.lastMessagePreview = aiReply;
    conv.lastMessageType = "text";
    broadcastEvent("new_message", { sessionId: conv.sessionId, message: assistantMessage });
    broadcastEvent("conversations_update", { count: conversations.length });
    setTimeout(() => {
      loadEvolutionMessagesForChat(conv.sessionId).then(() => {
        broadcastEvent("conversations_update", { count: conversations.length });
      }).catch(() => {
      });
    }, 1800);
    recordBotReplyForConversation(
      conv,
      initialLastMsg?.evolutionMessageId || initialLastMsg?.id || "",
      baseCustomerText,
      aiReply
    );
    recordBotAuditLog({
      customerName: conv.customerName,
      customerPhone: conv.customerPhone,
      sessionId: conv.sessionId,
      triggerSource,
      incomingMessageId: initialLastMsg?.evolutionMessageId || initialLastMsg?.id || "",
      incomingText: baseCustomerText,
      decision: "sent",
      reason: `Respuesta entregada con \xE9xito a WhatsApp en ${durationMs}ms v\xEDa Evolution API (${providerUsed} / ${modelUsed})`,
      replyText: aiReply,
      durationMs
    });
    recordDiagnosticStage({
      correlationId: effCorrelationId,
      stage: "MESSAGE_COMPLETED",
      service: "Backend",
      module: "pipeline",
      customer: conv.customerName,
      conversationId: conv.sessionId,
      messageId: initialMsgId,
      details: `Flujo completo finalizado con \xE9xito en ${durationMs}ms`
    });
    return {
      success: true,
      reply: aiReply,
      providerUsed,
      modelUsed,
      toolsExecuted,
      sentToWhatsApp: sentOk,
      correlationId: effCorrelationId
    };
  } catch (err) {
    const durationMs = Date.now() - startTime;
    recordBotAuditLog({
      customerName: conv.customerName,
      customerPhone: conv.customerPhone,
      sessionId: conv.sessionId,
      triggerSource,
      incomingMessageId: initialLastMsg?.evolutionMessageId || initialLastMsg?.id || "",
      incomingText: initialLastMsg?.transcription || initialLastMsg?.content || "",
      decision: "error",
      reason: `Error al procesar/enviar respuesta (OpenAI): ${err.message}`,
      durationMs
    });
    console.log(`[Sales Bot Notice for ${conv.customerName}]:`, err.message);
    return { success: false, error: err.message, correlationId: effCorrelationId };
  } finally {
    activeCorrelationIdContext = previousCorrelationContext;
    releaseBotLock(conv, effOwnerId);
  }
}
var activeQueueConversations = /* @__PURE__ */ new Set();
async function executeSingleQueueJob(job) {
  const convKey = job.conversationId || job.customerPhone || job.id;
  if (activeQueueConversations.has(convKey)) {
    return;
  }
  if (isSyntheticTestArtifact(job.messageId) || isSyntheticTestArtifact(job.conversationId) || isSyntheticTestArtifact(job.customer)) {
    persistentJobQueue = persistentJobQueue.filter((j) => j.id !== job.id);
    savePersistentJobQueue();
    return;
  }
  let conv = findConversationByAnyId(job.conversationId) || (job.customerPhone ? findConversationByAnyId(job.customerPhone) : void 0);
  if (!conv && job.conversationId && job.conversationId.includes("@")) {
    const cleanPhone = (job.customerPhone || job.conversationId.replace(/@.*$/, "")).replace(/\D/g, "");
    conv = {
      sessionId: job.conversationId,
      customerPhone: cleanPhone,
      customerName: job.customer || `Cliente +${cleanPhone}`,
      aiEnabled: true,
      unreadCount: 1,
      lastTimestamp: job.receivedAt || (/* @__PURE__ */ new Date()).toISOString(),
      lastMessagePreview: "Mensaje recibido por WhatsApp",
      lastMessageType: job.contentType || "text",
      intentStatus: "explorando",
      detectedProducts: [],
      messages: [],
      messagesLoaded: false,
      isLiveEvolution: true
    };
    conversations.unshift(conv);
    await loadEvolutionMessagesForChat(conv.sessionId).catch(() => {
    });
  }
  if (!conv) {
    job.status = "FAILED";
    job.lastError = `Conversaci\xF3n no encontrada en memoria (${job.conversationId})`;
    savePersistentJobQueue();
    return;
  }
  const contactKeys = getConversationContactKeys(conv);
  if (conv.aiEnabled === false || !appConfig.globalAiActive || contactKeys.some((k) => aiEnabledBySession.get(k) === false)) {
    job.status = "COMPLETED";
    job.lastError = "IA pausada manualmente en este chat para permitir atenci\xF3n humana";
    savePersistentJobQueue();
    return;
  }
  if (contactKeys.some((k) => isBotLockActive(k))) {
    return;
  }
  activeQueueConversations.add(convKey);
  job.status = "PROCESSING";
  job.attempts = (job.attempts || 0) + 1;
  savePersistentJobQueue();
  let timeoutHandle = null;
  try {
    if (job.attempts > 1) {
      unmarkMessageIdProcessedForRetry(job.messageId, contactKeys);
    }
    const timeoutPromise = new Promise((resolve) => {
      timeoutHandle = setTimeout(() => {
        resolve({
          success: false,
          error: `Tiempo m\xE1ximo de ejecuci\xF3n excedido (${JOB_MAX_EXECUTION_MS / 1e3}s timeout)`
        });
      }, JOB_MAX_EXECUTION_MS);
    });
    const result = await Promise.race([
      triggerSalesBotReplyForConversation(conv, "persistent_queue_worker", job.correlationId, job.id),
      timeoutPromise
    ]);
    if (result.success || result.skipped) {
      job.status = "COMPLETED";
      job.completedAt = (/* @__PURE__ */ new Date()).toISOString();
      job.lastError = void 0;
      job.nextRetryAt = void 0;
      savePersistentJobQueue();
      return;
    }
    unmarkMessageIdProcessedForRetry(job.messageId, contactKeys);
    const errMsg = result.error || "Error desconocido al procesar tarea de cola";
    job.lastError = errMsg;
    if (job.attempts < (job.maxAttempts || JOB_DEFAULT_MAX_ATTEMPTS)) {
      const backoffScheduleMs = [5e3, 15e3, 45e3];
      const delayMs = backoffScheduleMs[Math.min(job.attempts - 1, backoffScheduleMs.length - 1)] || 15e3;
      job.status = "RETRY";
      job.nextRetryAt = new Date(Date.now() + delayMs).toISOString();
      recordSystemApiLog({
        service: "Backend",
        action: `Cola Persistente \u2014 Reintento Programado (${job.attempts}/${job.maxAttempts})`,
        method: "QUEUE",
        statusCode: 429,
        success: false,
        durationMs: 0,
        correlationId: job.correlationId,
        severity: "MEDIUM",
        module: "queue",
        customer: job.customer,
        conversationId: job.conversationId,
        messageId: job.messageId,
        requestPreview: `Reintento en ${delayMs / 1e3}s para mensaje ${job.messageId}`,
        error: errMsg
      });
    } else {
      job.status = "DEAD_LETTER";
      job.nextRetryAt = void 0;
      recordSystemApiLog({
        service: "Backend",
        action: `Cola Persistente \u2014 Tarea en DEAD_LETTER (${job.attempts}/${job.maxAttempts})`,
        method: "QUEUE",
        statusCode: 500,
        success: false,
        durationMs: 0,
        correlationId: job.correlationId,
        severity: "CRITICAL",
        module: "queue",
        customer: job.customer,
        conversationId: job.conversationId,
        messageId: job.messageId,
        requestPreview: `Agotados los ${job.maxAttempts} intentos para mensaje ${job.messageId}`,
        error: errMsg
      });
    }
    savePersistentJobQueue();
  } catch (err) {
    unmarkMessageIdProcessedForRetry(job.messageId, contactKeys);
    job.lastError = err?.message || String(err);
    if (job.attempts < (job.maxAttempts || JOB_DEFAULT_MAX_ATTEMPTS)) {
      const delayMs = job.attempts === 1 ? 5e3 : job.attempts === 2 ? 15e3 : 45e3;
      job.status = "RETRY";
      job.nextRetryAt = new Date(Date.now() + delayMs).toISOString();
    } else {
      job.status = "DEAD_LETTER";
    }
    savePersistentJobQueue();
  } finally {
    if (timeoutHandle) clearTimeout(timeoutHandle);
    activeQueueConversations.delete(convKey);
  }
}
async function processPersistentQueueTick() {
  if (isServerShuttingDown || isQueueWorkerRunning) return;
  if (!appConfig.globalAiActive) return;
  isQueueWorkerRunning = true;
  try {
    const now = Date.now();
    const readyJobs = [...persistentJobQueue].reverse().filter((job) => {
      if (job.status === "PENDING" || job.status === "RECEIVED") return true;
      if (job.status === "RETRY") {
        if (!job.nextRetryAt) return true;
        return new Date(job.nextRetryAt).getTime() <= now;
      }
      return false;
    });
    if (readyJobs.length === 0) return;
    const jobsToLaunch = [];
    const seenConvs = /* @__PURE__ */ new Set();
    for (const job of readyJobs) {
      const cKey = job.conversationId || job.customerPhone || job.id;
      if (seenConvs.has(cKey) || activeQueueConversations.has(cKey)) continue;
      seenConvs.add(cKey);
      jobsToLaunch.push(job);
      if (jobsToLaunch.length >= 5) break;
    }
    await Promise.all(jobsToLaunch.map((j) => executeSingleQueueJob(j)));
  } finally {
    isQueueWorkerRunning = false;
  }
}
app.post("/api/ai/generate-reply", async (req, res) => {
  const { sessionId, userMessage, quotedStatusText, isStatusReply: reqIsStatusReply } = req.body;
  const conv = conversations.find((c) => c.sessionId === sessionId);
  if (products.length === 0) {
    await syncOdooInventory();
  }
  if (conv && !conv.messagesLoaded) {
    await loadEvolutionMessagesForChat(conv.sessionId);
  }
  const lastMsg = conv?.messages ? [...conv.messages].reverse().find((m) => m.sender === "customer") || conv.messages[conv.messages.length - 1] : void 0;
  const baseText = userMessage || lastMsg?.transcription || lastMsg?.content || conv?.lastMessagePreview || "Hola";
  const effectiveQuotedText = quotedStatusText || req.body.quotedText || lastMsg?.quotedMessage?.text || "";
  const isStatusReply = Boolean(reqIsStatusReply || req.body.isStatusReply || quotedStatusText || lastMsg?.quotedMessage?.isStatusReply);
  const hasQuote = Boolean(effectiveQuotedText.trim());
  let quotedBlock = "";
  if (isStatusReply) {
    quotedBlock = `
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F4CC} [ATENCI\xD3N M\xC1XIMA \u2014 EL CLIENTE EST\xC1 PREGUNTANDO DIRECTAMENTE DESDE UN ESTADO DE WHATSAPP (STORY) DE TODO LAPTO]
El cliente vio un Estado de WhatsApp subido por Todo Lapto y escribi\xF3 su pregunta directamente desde ese estado (en vez de escribir sin contexto en el chat).

\u{1F4C4} Contenido del Estado de WhatsApp al que responde el cliente:
"""
${effectiveQuotedText || "\u{1F4F7} [Foto / Oferta publicada en el Estado de WhatsApp de Todo Lapto]"}
"""

\u{1F4AC} Pregunta o mensaje del cliente sobre ESTE estado:
"${baseText}"

\u{1F3AF} INSTRUCCI\xD3N OBLIGATORIA PARA CONTESTAR EN BASE A LO QUE PREGUNTA EL CLIENTE DE ESE ESTADO:
1. Contesta DIRECTAMENTE a lo que el cliente est\xE1 preguntando ("${baseText}") sobre el equipo o promoci\xF3n de ese estado:
   - Si pregunta por el precio ("\xBFPrecio?", "\xBFCu\xE1nto cuesta?", "\xBFEn cu\xE1nto sale?", "Info"): ind\xEDcale el precio exacto en RD$, el modelo y las especificaciones clave del equipo del estado.
   - Si pregunta si est\xE1 disponible ("\xBFTodav\xEDa la tienen?", "\xBFDisponible?"): conf\xEDrmale disponibilidad inmediata en stock de ese equipo del estado.
   - Si hace una pregunta espec\xEDfica sobre el equipo del estado ("\xBFCu\xE1nta RAM tiene?", "\xBFEs t\xE1ctil?", "\xBFTiene garant\xEDa?", "\xBFHacen env\xEDo?"): responde exactamente esa pregunta sobre el equipo del estado.
2. NO env\xEDes el cat\xE1logo completo de 38 laptops cuando el cliente est\xE1 preguntando por el equipo espec\xEDfico de un estado; enf\xF3cate en el producto del estado por el que pregunt\xF3.
3. Cierra de forma cordial ofreciendo retiro en nuestra tienda f\xEDsica de la Av. Charles de Gaulle #133 o env\xEDo a domicilio con pago contra entrega en Santo Domingo \u{1F69A}.
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
`;
  } else if (hasQuote) {
    quotedBlock = `
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
\u{1F4CC} [ATENCI\xD3N M\xC1XIMA \u2014 EL CLIENTE EST\xC1 CITANDO UN MENSAJE ANTERIOR DE LA CONVERSACI\xD3N]
Autor del mensaje citado: ${lastMsg?.quotedMessage?.author || "Todo Lapto"}
Contenido del mensaje anterior que el cliente est\xE1 citando:
"""
${effectiveQuotedText}
"""
Mensaje actual del cliente sobre la cita: "${baseText}"

\u26A0\uFE0F REGLAS OBLIGATORIAS:
1. Toma como referencia TANTO el mensaje citado como el mensaje nuevo ("${baseText}") para responder el motivo exacto por el que lo cit\xF3.
2. EST\xC1 ESTRICTAMENTE PROHIBIDO VOLVER A ENVIAR LA LISTA DE LAS 38 LAPTOPS O EL CAT\xC1LOGO COMPLETO AQU\xCD.
3. Responde como un asesor humano normal por WhatsApp (c\xE1lido y conciso). NUNCA digas "Reconozco tus mensajes citados", "Vi que citaste", "Sobre tu nota de voz citada" ni hables de que reconoces citas o audios.
4. ESTRICTAMENTE PROHIBIDO decir "Dame un momento para confirmar esa informaci\xF3n...", pedir que repitan lo dicho, o enviar mensajes evasivos.
\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501
`;
  }
  const queryText = quotedBlock ? `${quotedBlock}
Consulta del cliente: "${baseText}"` : baseText;
  const searchQueryText = effectiveQuotedText ? `${effectiveQuotedText}
${baseText}` : baseText;
  const systemInstruction = buildMasterSalesSystemInstruction(conv, searchQueryText);
  const fullHistoryTurns = buildChatHistoryTurns(conv);
  if (fullHistoryTurns.length > 0 && fullHistoryTurns[fullHistoryTurns.length - 1].role === "user") {
    fullHistoryTurns.pop();
  }
  const historyTurns = fullHistoryTurns;
  const effectiveLastMsg = conv && (lastMsg || hasQuote) ? {
    ...lastMsg || {},
    id: lastMsg?.id || `draft-${Date.now()}`,
    sender: "customer",
    type: lastMsg?.type || "text",
    content: baseText,
    timestamp: lastMsg?.timestamp || (/* @__PURE__ */ new Date()).toISOString(),
    quotedMessage: lastMsg?.quotedMessage?.text ? lastMsg.quotedMessage : hasQuote ? {
      id: "",
      text: effectiveQuotedText,
      author: "Todo Lapto",
      type: "text",
      isStatusReply
    } : void 0
  } : void 0;
  try {
    if (conv && effectiveLastMsg) {
      const humanOrTechEscalation = resolveHumanOrTechnicianEscalation(
        conv,
        effectiveLastMsg,
        baseText
      );
      if (humanOrTechEscalation) {
        return res.json({
          success: true,
          reply: humanOrTechEscalation.reply,
          toolsExecuted: ["notificar_equipo"],
          providerUsed: "openai",
          modelUsed: "technician-escalation-engine"
        });
      }
      const directSelectionOrDiscount = resolveDirectProductSelectionOrDiscountReply(
        conv,
        effectiveLastMsg,
        baseText
      );
      if (directSelectionOrDiscount) {
        return res.json({
          success: true,
          reply: directSelectionOrDiscount.reply,
          toolsExecuted: directSelectionOrDiscount.advisorAlertText ? ["notificar_equipo"] : [],
          providerUsed: "openai",
          modelUsed: directSelectionOrDiscount.advisorAlertText ? "discount-advisor-escalation" : "catalog-selection-engine"
        });
      }
      if (hasQuote && !isRecommendationRequest(baseText)) {
        const directQuotedReply = resolveQuotedMessageDirectReply(conv, effectiveLastMsg);
        if (directQuotedReply) {
          return res.json({
            success: true,
            reply: directQuotedReply,
            toolsExecuted: [],
            providerUsed: "openai",
            modelUsed: "quoted-context-engine"
          });
        }
      }
    }
    const storeAnswer = resolveDirectStoreQuestion(baseText, conv, effectiveQuotedText);
    if (storeAnswer) {
      return res.json({
        success: true,
        reply: storeAnswer,
        toolsExecuted: [],
        providerUsed: "deterministic",
        modelUsed: "store-direct"
      });
    }
    const directCatalogAnswer = resolveDirectCatalogReply(baseText, conv, hasQuote);
    if (isSimpleConversationalMessage(baseText, hasQuote)) {
      return res.json({
        success: true,
        reply: buildInstantConversationalReply(conv, baseText),
        toolsExecuted: [],
        providerUsed: "deterministic",
        modelUsed: "instant-greeting"
      });
    }
    const rdNow = getDominicanTimeContext(getEffectiveCurrentDate(), appConfig.holidayOverrides || []);
    const liveTimePromptNotice = `[\u{1F552} HORA OFICIAL EN REP\xDABLICA DOMINICANA (AMERICA/SANTO_DOMINGO UTC-4)]:
- Fecha y hora actual en RD: ${rdNow.fullDateStr} \xB7 ${rdNow.time12} (${rdNow.time24} hrs)
- Estado operativo del negocio: ${rdNow.statusSummary} (${rdNow.statusDetail})
- Pr\xF3xima apertura comercial: ${rdNow.nextOpeningStr}
${rdNow.movedHolidayNotice ? `- Aviso de feriado hoy: ${rdNow.movedHolidayNotice}
` : ""}${rdNow.isOpen ? "\u{1F449} INSTRUCCI\xD3N DE HORARIO: La tienda f\xEDsica y el servicio de entregas est\xE1n ABIERTOS ahora mismo." : `\u{1F449} INSTRUCCI\xD3N DE HORARIO: Si el cliente SOLO est\xE1 saludando o preguntando por productos/precios, NO menciones que estamos cerrados; responde directo al grano. \xDANICAMENTE menciona que estamos cerrados (y que despachamos ${rdNow.nextOpeningStr}) si el cliente pregunta por el horario, si puede pasar por la tienda ahora mismo, o al momento de confirmar el despacho de un pedido.`}`;
    const promptToSend = `${liveTimePromptNotice}

Mensaje actual del cliente:
${queryText}

Responde siguiendo las reglas del Agente Oficial de Ventas de Todo Lapto de forma clara, precisa y directa al grano:${isAdvisorModeQuery(baseText) ? buildAdvisorDirectives(baseText) : ""}`;
    const result = await generateTextWithConfiguredAI({
      prompt: promptToSend,
      systemInstruction,
      chatMessages: historyTurns,
      allowFallback: false
    });
    const processedDraft = await processAndExecuteCrmTools(result.text, conv);
    let cleanText = directCatalogAnswer && isTruncatedCatalogIntro(processedDraft.cleanText) && directCatalogAnswer.length > 350 ? directCatalogAnswer : processedDraft.cleanText;
    cleanText = await enforceRealInventoryOnAiReply(cleanText, baseText, directCatalogAnswer || void 0, async (correction) => {
      const retry = await generateTextWithConfiguredAI({
        prompt: `${promptToSend}

${correction}`,
        systemInstruction,
        chatMessages: historyTurns,
        allowFallback: false
      });
      return (retry.text || "").replace(/<crm_tools>[\s\S]*?<\/crm_tools>/gi, "").trim();
    });
    const toolsExecuted = processedDraft.toolsExecuted;
    res.json({
      success: true,
      reply: cleanText,
      toolsExecuted,
      providerUsed: result.providerUsed,
      modelUsed: result.modelUsed
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err?.message || "Error al generar respuesta con OpenAI" });
  }
});
app.post("/api/conversations/:sessionId/auto-reply", async (req, res) => {
  const { sessionId } = req.params;
  const conv = findConversationByAnyId(sessionId);
  if (!conv) {
    return res.status(404).json({ success: false, message: "Conversaci\xF3n no encontrada" });
  }
  const result = await triggerSalesBotReplyForConversation(conv, "manual_crm_trigger");
  if (!result.success) {
    return res.status(200).json({ success: false, message: result.error || "Error al generar respuesta", reply: result.reply });
  }
  res.json(result);
});
app.post("/api/ai/verify-receipt", async (req, res) => {
  const { imageBase64, mimeType } = req.body;
  if (!imageBase64) {
    return res.status(400).json({ success: false, message: "Imagen requerida" });
  }
  try {
    const prompt = `Analiza esta imagen y determina si es un comprobante de pago bancario en Rep\xFAblica Dominicana (Banreservas, Banco Popular, BHD, Banco Santa Cruz, Qik, etc.).
Extrae los siguientes datos en formato JSON:
{
  "isPaymentReceipt": true | false,
  "bankName": "nombre del banco detectado",
  "amountRD": n\xFAmero flotante del monto transferido,
  "referenceNumber": "n\xFAmero de confirmaci\xF3n / autorizaci\xF3n / referencia",
  "date": "fecha y hora del comprobante si es visible",
  "destinationAccount": "cuenta o beneficiario destino",
  "senderName": "nombre de quien envi\xF3 la transferencia si aparece",
  "confidenceScore": n\xFAmero del 0 al 100,
  "summary": "resumen en una frase del comprobante"
}
Responde \xDANICAMENTE con el objeto JSON.`;
    const jsonText = await analyzeImageWithOpenAI(imageBase64, mimeType || "image/jpeg", prompt, true);
    const parsed = JSON.parse(jsonText || "{}");
    res.json({ success: true, verification: parsed });
  } catch (err) {
    res.status(500).json({ success: false, message: err?.message || "Error al verificar comprobante con OpenAI" });
  }
});
var immediateSyncTimer = null;
function scheduleImmediateChatSync() {
  if (immediateSyncTimer) return;
  immediateSyncTimer = setTimeout(() => {
    immediateSyncTimer = null;
    lastEvolutionChatsSync = 0;
    syncEvolutionChats().catch(() => {
    });
  }, 1200);
}
var seenWebhookDeliveryIds = /* @__PURE__ */ new Map();
function getWebhookSecret() {
  return crypto.createHmac("sha256", appConfig.evolution.apiKey || SESSION_SECRET).update("vendema-webhook-v1").digest("hex");
}
function safeEqual(a, b) {
  if (typeof a !== "string" || !a || !b) return false;
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}
var handleEvolutionWebhook = async (req, res) => {
  const incomingInstance = String(req.body?.instance || "").trim().toLowerCase();
  const configuredInstance = String(appConfig.evolution.instance || "todolaptop").trim().toLowerCase();
  const hasValidWebhookAuth = safeEqual(req.headers["x-vendema-webhook-secret"], getWebhookSecret()) || safeEqual(req.body?.apikey, appConfig.evolution.apiKey) || safeEqual(req.body?.apikey, process.env.EVOLUTION_API_KEY || "") || safeEqual(req.body?.apikey, process.env.EVOLUTION_GLOBAL_API_KEY || "429683C4C977415CAAFCCE10F7D57E11") || safeEqual(req.body?.apikey, "11DC615C7BBB-4A08-8ABA-F56313527967") || Boolean(incomingInstance) && (incomingInstance === configuredInstance || incomingInstance.startsWith("todolapto"));
  if (!hasValidWebhookAuth) {
    return res.status(401).json({ received: false });
  }
  res.status(200).json({ received: true });
  const body = req.body || {};
  const rawEvent = (body?.event || body?.type || "").toString().trim().toLowerCase().replace(/[-_]/g, ".");
  if (rawEvent === "qrcode.updated") {
    const qrBase64 = body?.data?.qrcode?.base64 || body?.data?.base64 || body?.qrcode?.base64 || null;
    const pairingCode = body?.data?.qrcode?.pairingCode || body?.data?.pairingCode || null;
    if (qrBase64) {
      evolutionQrCache.qrBase64 = qrBase64;
      evolutionQrCache.pairingCode = pairingCode;
      evolutionQrCache.generatedAt = Date.now();
      broadcastEvent("evolution_qr", {
        qrBase64,
        pairingCode,
        state: "connecting",
        connected: false
      });
    }
    return;
  }
  if (rawEvent === "connection.update") {
    const newState = (body?.data?.state || body?.data?.connection || body?.data?.status || body?.state || body?.connection || "").toString().toLowerCase();
    if (newState === "open" || newState === "connected") {
      consecutiveEvoDisconnects = 0;
      if (evolutionLastKnownState !== "open") {
        evolutionLastKnownState = "open";
        appConfig.evolution.connected = true;
        evolutionQrCache.qrBase64 = null;
        evolutionQrCache.pairingCode = null;
        broadcastEvent("evolution_status", { connected: true, state: "open" });
      }
    } else if (newState === "close" || newState === "closed" || newState === "logged_out") {
      const unlinked = newState === "logged_out" || Number(body?.data?.statusReason) === 401;
      clearAllChatsOnWhatsAppDisconnect(newState, unlinked);
    }
    return;
  }
  if (rawEvent === "messages.update") {
    const updates = Array.isArray(body?.data) ? body.data : [body?.data];
    const rank = { sending: 0, failed: 0, sent: 1, delivered: 2, read: 3 };
    const statusMap = {
      SERVER_ACK: "sent",
      DELIVERY_ACK: "delivered",
      READ: "read",
      PLAYED: "read"
    };
    for (const u of updates) {
      const id = u?.keyId || u?.key?.id;
      const status = statusMap[String(u?.status || u?.update?.status || "")];
      if (!id || !status) continue;
      for (const conv of conversations) {
        const msg = conv.messages.find((m) => m.evolutionMessageId === id);
        if (!msg) continue;
        if (msg.sender !== "customer" && rank[status] > rank[msg.status || "sending"]) {
          msg.status = status;
          broadcastEvent("message_updated", { sessionId: conv.sessionId, message: msg });
        }
        break;
      }
    }
    return;
  }
  const isMessageUpsert = rawEvent === "messages.upsert" || rawEvent === "messages_upsert" || rawEvent === "message" || rawEvent.endsWith(".upsert") && !rawEvent.includes("update");
  if (!isMessageUpsert) {
    return;
  }
  if (body?.data?.type === "append" || body?.type === "append") {
    return;
  }
  lastWebhookReceivedAt = (/* @__PURE__ */ new Date()).toISOString();
  const rawBatchList = Array.isArray(body?.data) ? body.data : Array.isArray(body?.data?.messages) ? body.data.messages : Array.isArray(body?.messages) ? body.messages : [body?.data || body?.message || body];
  const instanceName = body?.instance || appConfig.evolution?.instance || "todolapto";
  let enqueuedAny = false;
  for (const messageData of rawBatchList) {
    const key = messageData?.key;
    if (!key) continue;
    if (key.fromMe) {
      scheduleImmediateChatSync();
      continue;
    }
    const messageId = normalizeMsgIdKey(key.id);
    if (isSyntheticTestArtifact(messageId) || isSyntheticTestArtifact(key.remoteJid)) {
      continue;
    }
    const rawMsgTs = Number(messageData?.messageTimestamp || 0);
    const effectiveNowMs = getEffectiveCurrentDate().getTime();
    const msgTimeMs = rawMsgTs > 0 ? rawMsgTs < 1e12 ? rawMsgTs * 1e3 : rawMsgTs : effectiveNowMs;
    if (effectiveNowMs - msgTimeMs > 15 * 60 * 1e3) {
      markMessageIdProcessed(messageId, [key.remoteJid || ""]);
      scheduleImmediateChatSync();
      continue;
    }
    const now = Date.now();
    const correlationId = generateCorrelationId(messageId);
    recordDiagnosticStage({
      correlationId,
      stage: "WEBHOOK_RECEIVED",
      service: "Evolution API",
      module: "webhook",
      messageId,
      details: `Evento ${rawEvent} recibido desde instancia ${instanceName}`
    });
    if (messageId) {
      const prevWebhookTs = seenWebhookDeliveryIds.get(messageId);
      if (prevWebhookTs && now - prevWebhookTs < 12e4) {
        recordDiagnosticStage({
          correlationId,
          stage: "WEBHOOK_VALIDATED",
          service: "Evolution API",
          module: "webhook",
          messageId,
          details: `Webhook duplicado ignorado por idempotencia HTTP (${messageId})`
        });
        continue;
      }
      seenWebhookDeliveryIds.set(messageId, now);
      if (seenWebhookDeliveryIds.size > 1e3) {
        const oldestKey = seenWebhookDeliveryIds.keys().next().value;
        if (oldestKey) seenWebhookDeliveryIds.delete(oldestKey);
      }
    }
    if (isMessageIdAlreadyProcessed(messageId)) {
      recordDiagnosticStage({
        correlationId,
        stage: "WEBHOOK_VALIDATED",
        service: "Evolution API",
        module: "webhook",
        messageId,
        details: `Mensaje ${messageId} ya registrado como procesado en registro de idempotencia`
      });
      continue;
    }
    const remoteJid = key.remoteJid || "";
    const rawAlt = key.remoteJidAlt || "";
    const participant = key.participant || "";
    if (isWhatsAppGroup(remoteJid) || isWhatsAppGroup(rawAlt) || isWhatsAppGroup(participant)) {
      continue;
    }
    recordDiagnosticStage({
      correlationId,
      stage: "WEBHOOK_VALIDATED",
      service: "Evolution API",
      module: "webhook",
      messageId,
      details: `Webhook validado para JID ${remoteJid}`
    });
    if (remoteJid.endsWith("@lid") && rawAlt.endsWith("@s.whatsapp.net")) {
      const altPhone = rawAlt.replace(/@.*$/, "").replace(/\D/g, "");
      if (altPhone) {
        lidToPhoneMap.set(remoteJid, altPhone);
        lidToPhoneMap.set(remoteJid.replace(/@.*$/, ""), altPhone);
      }
    }
    const senderNumber = (rawAlt.endsWith("@s.whatsapp.net") ? rawAlt : remoteJid.endsWith("@lid") && lidToPhoneMap.get(remoteJid) ? lidToPhoneMap.get(remoteJid) : remoteJid).replace(/@.*$/, "").replace(/\D/g, "");
    const pushName = messageData.pushName || "Cliente WhatsApp";
    const parsedIncoming = parseSingleEvolutionMessage(messageData, pushName);
    if (!parsedIncoming) continue;
    recordDiagnosticStage({
      correlationId,
      stage: "MESSAGE_NORMALIZED",
      service: "Backend",
      module: "normalizer",
      customer: pushName,
      conversationId: remoteJid,
      messageId,
      details: `Mensaje normalizado (tipo: ${parsedIncoming.type}, texto: "${(parsedIncoming.content || "").slice(0, 80)}")`
    });
    let conv = conversations.find(
      (c) => c.sessionId === remoteJid || rawAlt && c.sessionId === rawAlt || senderNumber && senderNumber.length <= 12 && c.customerPhone === senderNumber || relatedJidsBySession.get(c.sessionId)?.has(remoteJid)
    );
    const canonicalNewJid = senderNumber && senderNumber.length >= 10 && senderNumber.length <= 12 ? `${senderNumber}@s.whatsapp.net` : remoteJid;
    if (!conv) {
      conv = {
        sessionId: canonicalNewJid,
        customerPhone: senderNumber,
        customerName: pushName,
        aiEnabled: ![canonicalNewJid, remoteJid, senderNumber].some((k) => k && aiEnabledBySession.get(k) === false),
        unreadCount: 1,
        lastTimestamp: parsedIncoming.timestamp,
        lastMessagePreview: parsedIncoming.content,
        lastMessageType: parsedIncoming.type,
        intentStatus: "explorando",
        detectedProducts: [],
        messages: [parsedIncoming],
        messagesLoaded: false,
        isLiveEvolution: true
      };
      const jSet = relatedJidsBySession.get(conv.sessionId) || /* @__PURE__ */ new Set([conv.sessionId]);
      if (remoteJid) jSet.add(remoteJid);
      if (rawAlt) jSet.add(rawAlt);
      relatedJidsBySession.set(conv.sessionId, jSet);
      if (remoteJid.endsWith("@lid")) {
        lastInboundLidBySession.set(conv.sessionId, remoteJid);
      }
      conversations.unshift(conv);
    } else {
      const jSet = relatedJidsBySession.get(conv.sessionId) || /* @__PURE__ */ new Set([conv.sessionId]);
      if (remoteJid) jSet.add(remoteJid);
      if (rawAlt) jSet.add(rawAlt);
      relatedJidsBySession.set(conv.sessionId, jSet);
      if (remoteJid.endsWith("@lid")) {
        lastInboundLidBySession.set(conv.sessionId, remoteJid);
      }
      conv.lastTimestamp = parsedIncoming.timestamp;
      conv.lastMessagePreview = parsedIncoming.content;
      conv.lastMessageType = parsedIncoming.type;
      if (!isDuplicateChatMessage(conv.messages, parsedIncoming)) {
        hydrateQuotedMessageById(parsedIncoming, conv.messages, conv.customerName || pushName);
        conv.messages.push(parsedIncoming);
        conv.unreadCount = (conv.unreadCount || 0) + 1;
      }
    }
    recordLocalMessage(conv.sessionId, parsedIncoming, conv.customerPhone);
    broadcastEvent("new_message", { sessionId: conv.sessionId, message: parsedIncoming });
    broadcastEvent("conversations_update", { count: conversations.length });
    if (appConfig.supabase?.autoSync !== false) {
      autoSyncMessageToSupabase(conv, parsedIncoming).catch(() => {
      });
    }
    recordDiagnosticStage({
      correlationId,
      stage: "MESSAGE_PERSISTED",
      service: "Backend",
      module: "storage",
      customer: conv.customerName,
      conversationId: conv.sessionId,
      messageId,
      details: `Mensaje persistido en conversaci\xF3n ${conv.sessionId} antes de invocar IA`
    });
    if (appConfig.globalAiActive && conv.aiEnabled) {
      const skipCheck = shouldSkipBotReply(conv, parsedIncoming, "evolution_webhook");
      if (skipCheck.skip) {
        console.log(`\u{1F6E1}\uFE0F [Webhook Skip]: ${skipCheck.reason} (${conv.customerName})`);
        continue;
      }
      enqueueInboundMessageJob({
        messageId: messageId || parsedIncoming.id,
        conversationId: conv.sessionId,
        customer: conv.customerName,
        customerPhone: conv.customerPhone,
        instance: instanceName,
        contentType: parsedIncoming.type,
        correlationId
      });
      enqueuedAny = true;
    }
  }
  if (enqueuedAny) {
    processPersistentQueueTick().catch((err) => {
      console.log("[Persistent Queue Tick Info]:", err?.message || err);
    });
  }
};
app.post("/api/webhook/evolution", handleEvolutionWebhook);
app.post("/api/webhook", handleEvolutionWebhook);
app.post("/webhook/evolution", handleEvolutionWebhook);
app.post("/webhook", handleEvolutionWebhook);
app.get(["/api/webhook/evolution", "/api/webhook", "/webhook/evolution", "/webhook"], (_req, res) => {
  res.json({
    status: "online",
    service: "Todo Lapto WhatsApp Evolution Webhook",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.post("/api/evolution/register-webhook", async (req, res) => {
  try {
    const rawUrl = (req.body?.webhookUrl || "").trim();
    const bodyServerUrl = typeof req.body?.serverUrl === "string" ? req.body.serverUrl.trim() : "";
    const bodyInstance = typeof req.body?.instance === "string" ? req.body.instance.trim() : "";
    const bodyApiKey = typeof req.body?.apiKey === "string" ? req.body.apiKey.trim() : "";
    const candidateServerUrl = (bodyServerUrl || appConfig.evolution.serverUrl || "").replace(/\/$/, "");
    const candidateInstance = bodyInstance || appConfig.evolution.instance || "";
    const candidateApiKey = bodyApiKey && !isMaskedSecret2(bodyApiKey) ? bodyApiKey : appConfig.evolution.apiKey || "";
    if (!candidateServerUrl || !candidateInstance || !candidateApiKey) {
      return res.status(400).json({
        success: false,
        message: "Faltan credenciales de Evolution API (Servidor, Instancia o API Key)."
      });
    }
    if (/\.supabase\.co/i.test(candidateServerUrl)) {
      return res.status(400).json({
        success: false,
        message: 'El "Servidor Evolution API" apunta actualmente a Supabase en lugar de tu servidor Evolution API. Corr\xEDgelo (ej. https://evolution-evolution-api.blrfh6.easypanel.host) y guarda antes de vincular el webhook.'
      });
    }
    appConfig.evolution.serverUrl = candidateServerUrl;
    appConfig.evolution.instance = candidateInstance;
    appConfig.evolution.apiKey = candidateApiKey;
    if (bodyServerUrl || bodyInstance || bodyApiKey && !isMaskedSecret2(bodyApiKey)) {
      savePersistedConfig();
    }
    const baseUrl = appConfig.evolution.serverUrl.replace(/\/$/, "");
    const instance = appConfig.evolution.instance;
    const hostHeader = req.get("x-forwarded-host") || req.get("host") || "todolapto.com";
    const proto = req.get("x-forwarded-proto") || req.protocol || "https";
    const defaultUrl = `${proto}://${hostHeader}/api/webhook/evolution`;
    const targetWebhookUrl = rawUrl || defaultUrl;
    const setRes = await fetch(`${baseUrl}/webhook/set/${instance}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: appConfig.evolution.apiKey
      },
      body: JSON.stringify({
        webhook: {
          enabled: true,
          url: targetWebhookUrl,
          headers: { "x-vendema-webhook-secret": getWebhookSecret() },
          byEvents: false,
          base64: false,
          events: [
            "MESSAGES_UPSERT",
            "CONNECTION_UPDATE",
            "QRCODE_UPDATED",
            "MESSAGES_UPDATE",
            "SEND_MESSAGE"
          ]
        }
      }),
      signal: AbortSignal.timeout(6e3)
    });
    if (!setRes.ok) {
      const errText = await setRes.text().catch(() => "");
      return res.status(setRes.status).json({
        success: false,
        message: `Evolution API devolvi\xF3 estado ${setRes.status}: ${errText.slice(0, 200)}`
      });
    }
    const data = await setRes.json().catch(() => ({}));
    return res.json({
      success: true,
      message: `Webhook registrado exitosamente en Evolution API apuntando a ${targetWebhookUrl}`,
      data
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});
async function ensureEvolutionWebhookRegistered(preferredUrl) {
  try {
    if (process.env.DISABLE_WEBHOOK_REGISTRATION === "true") return;
    if (!appConfig.evolution.serverUrl || !appConfig.evolution.apiKey) return;
    const baseUrl = appConfig.evolution.serverUrl.replace(/\/$/, "");
    const instance = appConfig.evolution.instance;
    const findRes = await fetch(`${baseUrl}/webhook/find/${instance}`, {
      headers: { apikey: appConfig.evolution.apiKey },
      signal: AbortSignal.timeout(5e3)
    }).catch(() => null);
    let isEnabled = false;
    let hasSecret = false;
    let registeredUrl = "";
    let registeredEvents = [];
    if (findRes && findRes.ok) {
      const data = await findRes.json().catch(() => null);
      isEnabled = Boolean(data?.enabled);
      registeredUrl = data?.url || "";
      hasSecret = data?.headers?.["x-vendema-webhook-secret"] === getWebhookSecret();
      registeredEvents = Array.isArray(data?.events) ? data.events : [];
    }
    const requiredEvents = [
      "MESSAGES_UPSERT",
      "CONNECTION_UPDATE",
      "QRCODE_UPDATED",
      "MESSAGES_UPDATE",
      "SEND_MESSAGE"
    ];
    const hasAllEvents = requiredEvents.every((ev) => registeredEvents.includes(ev));
    const configuredWebhook = (preferredUrl || process.env.EVOLUTION_WEBHOOK_URL || appConfig.evolution.webhookUrl || "https://vendema.site/api/webhook/evolution").trim();
    const targetUrl = configuredWebhook;
    if (isEnabled && registeredUrl === targetUrl && hasAllEvents && hasSecret) {
      console.log(`[Webhook]: Webhook ya registrado y activo en Evolution API (${targetUrl})`);
      return;
    }
    const setRes = await fetch(`${baseUrl}/webhook/set/${instance}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: appConfig.evolution.apiKey
      },
      body: JSON.stringify({
        webhook: {
          enabled: true,
          url: targetUrl,
          headers: { "x-vendema-webhook-secret": getWebhookSecret() },
          byEvents: false,
          base64: false,
          events: requiredEvents
        }
      }),
      signal: AbortSignal.timeout(6e3)
    });
    if (setRes.ok) {
      console.log(`\u2705 [Webhook]: Webhook registrado exitosamente en Evolution API apuntando a ${targetUrl}`);
    }
  } catch (err) {
    console.log("[Webhook]: Auto-registro de webhook diferido:", err.message);
  }
}
var PROXY_IMAGE_HOSTS = ["whatsapp.net", "fbcdn.net", "cdninstagram.com", "todolapto.com.do", "todolapto.com"];
function isAllowedProxyImageUrl(raw) {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && !u.port && PROXY_IMAGE_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith("." + h));
  } catch {
    return false;
  }
}
app.get("/api/proxy-image", async (req, res) => {
  const targetUrl = req.query.url;
  if (typeof targetUrl !== "string" || !isAllowedProxyImageUrl(targetUrl)) {
    return res.status(400).send("URL requerida");
  }
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4e3);
    const upstream = await fetch(targetUrl, {
      redirect: "error",
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8"
      }
    });
    clearTimeout(timeout);
    if (!upstream.ok) {
      return res.status(upstream.status === 403 || upstream.status === 404 ? 204 : upstream.status).end();
    }
    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    if (!/^image\/(jpeg|png|webp|gif|avif)/i.test(contentType)) return res.status(204).end();
    const buffer = await upstream.arrayBuffer();
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(Buffer.from(buffer));
  } catch {
    return res.status(204).end();
  }
});
async function startServer() {
  const isProduction = process.env.NODE_ENV === "production";
  const candidateDist = [
    path.join(process.cwd(), "dist"),
    path.join(__dirname, "dist"),
    path.join(process.cwd(), "public_html"),
    path.join(__dirname, "public_html")
  ].find((dir) => fs.existsSync(path.join(dir, "index.html")));
  const shouldUseVite = !isProduction || !candidateDist;
  let viteMounted = false;
  let viteServer = null;
  if (shouldUseVite) {
    try {
      console.log("[Server]: Running Vite development middleware for AI Studio live preview");
      const { createServer } = await import("vite");
      viteServer = await createServer({
        server: { middlewareMode: true },
        appType: "spa"
      });
      app.use(viteServer.middlewares);
      viteMounted = true;
      console.log("[Server]: Vite middleware mounted successfully!");
    } catch (viteErr) {
      console.warn("[Server]: Could not mount Vite middleware, falling back to static:", viteErr.message);
    }
  }
  if (viteMounted && viteServer) {
    app.get("*", async (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/webhook")) {
        return next();
      }
      try {
        const url = req.originalUrl;
        const indexPath = path.join(process.cwd(), "index.html");
        if (fs.existsSync(indexPath)) {
          let template = fs.readFileSync(indexPath, "utf-8");
          template = await viteServer.transformIndexHtml(url, template);
          return res.status(200).setHeader("Content-Type", "text/html; charset=utf-8").send(template);
        }
        next();
      } catch (e) {
        viteServer.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = candidateDist || path.join(process.cwd(), "dist");
    const publicPath = path.join(process.cwd(), "public");
    console.log(`[Server]: Production mode - serving static files via direct buffer from ${distPath}`);
    const MIME_TYPES = {
      ".html": "text/html; charset=utf-8",
      ".js": "application/javascript; charset=utf-8",
      ".mjs": "application/javascript; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".json": "application/json; charset=utf-8",
      ".svg": "image/svg+xml",
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".webp": "image/webp",
      ".gif": "image/gif",
      ".ico": "image/x-icon",
      ".woff": "font/woff",
      ".woff2": "font/woff2",
      ".ttf": "font/ttf",
      ".txt": "text/plain; charset=utf-8",
      ".webmanifest": "application/manifest+json"
    };
    const staticMemoryCache = /* @__PURE__ */ new Map();
    const readStaticAsset = (relPath) => {
      const cleanRel = relPath.replace(/^\/+/, "");
      if (!cleanRel || cleanRel.includes("..")) return null;
      if (staticMemoryCache.has(cleanRel)) {
        return staticMemoryCache.get(cleanRel);
      }
      const searchRoots = [distPath, path.join(__dirname, "dist"), publicPath, path.join(__dirname, "public")];
      for (const rootDir of searchRoots) {
        const fullPath = path.join(rootDir, cleanRel);
        try {
          if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
            const ext = path.extname(fullPath).toLowerCase();
            const mime = MIME_TYPES[ext] || "application/octet-stream";
            const buffer = fs.readFileSync(fullPath);
            if (buffer.length < 5 * 1024 * 1024) {
              staticMemoryCache.set(cleanRel, { buffer, mime });
            }
            return { buffer, mime };
          }
        } catch {
        }
      }
      return null;
    };
    app.get(["/favicon.ico", "/favicon.svg"], (_req, res) => {
      const asset = readStaticAsset("favicon.svg") || readStaticAsset("favicon.ico");
      if (asset) {
        res.setHeader("Content-Type", asset.mime);
        res.setHeader("Cache-Control", "public, max-age=86400");
        return res.status(200).send(asset.buffer);
      }
      return res.status(204).end();
    });
    app.get("*", (req, res) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/webhook")) {
        return res.status(404).json({ error: "Endpoint no encontrado" });
      }
      const reqPath = decodeURIComponent(req.path || "/");
      if (reqPath !== "/" && reqPath !== "/index.html") {
        const asset = readStaticAsset(reqPath);
        if (asset) {
          res.setHeader("Content-Type", asset.mime);
          if (reqPath.startsWith("/assets/")) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          } else {
            res.setHeader("Cache-Control", "public, max-age=3600");
          }
          return res.status(200).send(asset.buffer);
        }
        const ext = path.extname(reqPath).toLowerCase();
        if (ext && ext !== ".html") {
          return res.status(404).send("Asset not found");
        }
      }
      const indexAsset = readStaticAsset("index.html");
      if (indexAsset) {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache");
        return res.status(200).send(indexAsset.buffer);
      }
      return res.status(200).setHeader("Content-Type", "text/html; charset=utf-8").send(
        '<!DOCTYPE html><html><head><title>Vendem\xE1 CRM</title></head><body style="background:#090d12;color:#fff;font-family:sans-serif;padding:40px;text-align:center;"><h2>Vendem\xE1 CRM & Ventas</h2><p>Servidor activo. Por favor ejecuta <code>npm run build</code> para generar los archivos de la interfaz.</p></body></html>'
      );
    });
  }
  const server = http.createServer(app);
  server.keepAliveTimeout = 65e3;
  server.headersTimeout = 66e3;
  let isServerListening = false;
  app.listen = ((...args) => {
    if (isServerListening) {
      const cb = args.find((a) => typeof a === "function");
      if (cb) process.nextTick(cb);
      return server;
    }
    isServerListening = true;
    return server.listen(...args);
  });
  const onListening = () => {
    const addr = server.address();
    const addrStr = typeof addr === "string" ? `socket ${addr}` : addr ? `${addr.address}:${addr.port} (${addr.family})` : `puerto ${PORT}`;
    console.log(
      `\u{1F680} Vendem\xE1 CRM Server listening on ${addrStr} | env.PORT=${process.env.PORT || "default(3000)"} (PID: ${process.pid})`
    );
    setTimeout(async () => {
      await syncAuthoritativeDominicanTime().catch(() => {
      });
      botStartupCutoffMs = getEffectiveCurrentDate().getTime() - 1e4;
      syncEvolutionChats().then(() => ensureEvolutionWebhookRegistered()).catch((e) => console.log("Initial Evolution sync info:", e?.message || e));
      syncOdooInventory().then(() => syncOdooCustomers()).catch((e) => console.log("Initial Odoo sync info:", e?.message || e));
      hydrateAndSyncUsersWithSupabase().then(() => hydrateAndSyncFullConfigWithSupabase()).then(() => hydrateAndSyncAiConfigWithSupabase()).then(() => hydrateAndSyncHolidaysWithSupabase()).then(() => autoSyncConfigToSupabase(appConfig)).then(async () => {
        const pausedKeys = await loadPausedAiContactsFromSupabase(
          appConfig.supabase?.url,
          appConfig.supabase?.anonKey
        );
        if (pausedKeys.length > 0) {
          for (const key of pausedKeys) {
            aiEnabledBySession.set(key, false);
          }
          let updated = false;
          for (const conv of conversations) {
            const phoneDigits = String(conv.customerPhone || "").replace(/\D/g, "");
            if (pausedKeys.includes(conv.sessionId) || phoneDigits && pausedKeys.includes(phoneDigits)) {
              conv.aiEnabled = false;
              updated = true;
            }
          }
          if (updated) savePersistedConversations();
          console.log(`[Supabase AI Sync] ${pausedKeys.length} clave(s) con IA pausada cargadas al iniciar.`);
        }
      }).catch((e) => console.log("Initial Supabase sync info:", e?.message || e));
      processPersistentQueueTick().catch(() => {
      });
    }, 600);
    syncAuthoritativeDominicanTime().catch(() => {
    });
    registerBackgroundInterval(() => {
      syncAuthoritativeDominicanTime().catch(() => {
      });
    }, 6e4);
    registerBackgroundInterval(() => {
      processPersistentQueueTick().catch(() => {
      });
    }, 2500);
    registerBackgroundInterval(() => {
      syncEvolutionChats().catch(() => {
      });
    }, 3e3);
    registerBackgroundInterval(() => {
      ensureEvolutionWebhookRegistered().catch(() => {
      });
    }, 1e3 * 60 * 10);
    registerBackgroundInterval(() => {
      syncOdooInventory().catch(() => {
      });
    }, 1e3 * 60 * 30);
    registerBackgroundInterval(() => {
      syncOdooCustomers().catch(() => {
      });
    }, 1e3 * 60 * 30);
    registerBackgroundInterval(() => {
      hydrateAndSyncFullConfigWithSupabase().catch(() => {
      });
    }, 3e4);
    registerBackgroundInterval(() => {
      processWarmLeadAutoFollowUps().catch(() => {
      });
    }, 1e3 * 60 * 15);
  };
  server.on("error", (err) => {
    console.log(`[Server Listen Notice on ${PORT}]:`, err.message);
  });
  if (!isServerListening) {
    isServerListening = true;
    server.listen(PORT, onListening);
  }
  const shutdown = (signal) => {
    if (isServerShuttingDown) return;
    isServerShuttingDown = true;
    console.log(`[Server] Received ${signal}. Starting controlled graceful shutdown...`);
    for (const timer of backgroundIntervals) {
      clearInterval(timer);
    }
    backgroundIntervals.length = 0;
    try {
      for (const job of persistentJobQueue) {
        if (job.status === "PROCESSING" || job.status === "RECEIVED") {
          job.status = "RETRY";
          job.nextRetryAt = (/* @__PURE__ */ new Date()).toISOString();
          job.lastError = `Interrumpido por apagado controlado (${signal}); reanudar\xE1 al iniciar`;
        }
      }
      savePersistentJobQueue();
      savePersistedConfig(false);
    } catch (e) {
      console.warn("[Server Shutdown Persistence Warning]:", e?.message || e);
    }
    for (const client of sseClients) {
      try {
        client.end();
      } catch {
      }
    }
    sseClients.clear();
    server.close(() => {
      console.log("[Server] HTTP server and persistent state closed cleanly.");
      process.exit(0);
    });
    setTimeout(() => {
      console.error("[Server] Forcing shutdown after timeout.");
      process.exit(1);
    }, 4500).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}
startServer();
var server_default = app;
export {
  app,
  server_default as default,
  isMaskedSecret2 as isMaskedSecret,
  maskSecretValue,
  sanitizeSecretsInText,
  startServer
};
