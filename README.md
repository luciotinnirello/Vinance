# Vinance

Juego entre amigos con monedas de mentira: LeingaCoin, ChingaCoin, CheryCoin, KevoCoin, TotoCoin, PittCoin, ChinchuCoin, PachorraCoin, FedeCoin, NegroCoin y FofeCoin. Cada acción buena o mala de una persona mueve el precio de su moneda. También muestra BTC, ETH y BNB en vivo.

No es Binance ni tiene relación con Binance. No hay plata real.

## Publicar la página

En el repositorio: **Settings > Pages > Branch: `main`, carpeta `/ (root)` > Save**. En un par de minutos queda en https://luciotinnirello.github.io/Vinance/

Para instalarla, abrila en el celular y tocá **Instalar**. En iPhone: Compartir > Agregar a inicio.

## Compartir las acciones entre todos

Sin este paso, cada uno ve solo las acciones que anotó en su dispositivo.

1. Entrá a https://console.firebase.google.com y creá un proyecto.
2. Abrí **Realtime Database** y creá la base en modo bloqueado.
3. En la pestaña **Reglas**, reemplazá todo por el contenido de `database.rules.json` y publicá.
4. En la pestaña **Datos**, agregá `privado` y, adentro, `clave` con la clave del grupo como texto, con al menos una letra. Inventá una nueva: no uses una contraseña tuya.
5. Copiá la URL de la base y pegala en `config.js`.

Cualquiera con el link puede ver las acciones. Para anotar o borrar hace falta la clave del grupo. No la escribas en este repositorio, que es público.
