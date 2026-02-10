package com.mywallet.app

/**
 * Clase modelo que representa un registro de cotización de Bitcoin.
 * Almacena la fecha y el valor en dólares obtenidos desde la API de mindicador.cl.
 *
 * @property fecha Fecha de la cotización en formato ISO 8601
 * @property valor Valor del Bitcoin en dólares estadounidenses (USD)
 */
data class BitcoinItem(
    val fecha: String,
    val valor: Double
)
