package com.mywallet.app

import android.content.Context
import android.util.Log
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.BaseAdapter
import android.widget.TextView
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone

/**
 * Adaptador personalizado para mostrar la lista de cotizaciones de Bitcoin en un ListView.
 * Extiende BaseAdapter para personalizar la forma en que cada ítem se muestra.
 *
 * @property context Contexto de la Activity para inflar layouts
 * @property items Lista de BitcoinItem a mostrar
 */
class BitcoinAdapter(
    private val context: Context,
    private val items: List<BitcoinItem>
) : BaseAdapter() {

    companion object {
        private const val TAG = "BitcoinAdapter"
    }

    // Formato de entrada (ISO 8601 de la API)
    private val inputDateFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).apply {
        timeZone = TimeZone.getTimeZone("UTC")
    }

    // Formato de salida para mostrar en la lista
    private val outputDateFormat = SimpleDateFormat("dd/MM/yyyy", Locale("es", "CL"))

    // Formato de números para valores monetarios
    private val currencyFormat = NumberFormat.getNumberInstance(Locale.US).apply {
        minimumFractionDigits = 2
        maximumFractionDigits = 2
    }

    init {
        Log.d(TAG, "Adaptador inicializado con ${items.size} elementos")
    }

    override fun getCount(): Int = items.size

    override fun getItem(position: Int): BitcoinItem = items[position]

    override fun getItemId(position: Int): Long = position.toLong()

    /**
     * Crea o reutiliza la vista para cada ítem de la lista.
     * Utiliza el patrón ViewHolder para optimizar el rendimiento del scroll.
     */
    override fun getView(position: Int, convertView: View?, parent: ViewGroup?): View {
        val view: View
        val holder: ViewHolder

        if (convertView == null) {
            view = LayoutInflater.from(context).inflate(R.layout.item_bitcoin, parent, false)
            holder = ViewHolder(
                tvDate = view.findViewById(R.id.tvItemDate),
                tvValue = view.findViewById(R.id.tvItemValue)
            )
            view.tag = holder
            Log.d(TAG, "getView: Nueva vista creada para posición $position")
        } else {
            view = convertView
            holder = view.tag as ViewHolder
        }

        val item = items[position]

        // Formatear fecha
        val formattedDate = try {
            val date = inputDateFormat.parse(item.fecha)
            if (date != null) outputDateFormat.format(date) else item.fecha
        } catch (e: Exception) {
            Log.e(TAG, "Error al formatear fecha: ${item.fecha}", e)
            item.fecha
        }

        // Formatear valor
        val formattedValue = "USD ${currencyFormat.format(item.valor)}"

        holder.tvDate.text = context.getString(R.string.item_date, formattedDate)
        holder.tvValue.text = formattedValue

        Log.d(TAG, "getView: Posición $position -> fecha=$formattedDate, valor=$formattedValue")

        return view
    }

    /**
     * ViewHolder para optimizar el rendimiento del ListView.
     * Almacena referencias a las vistas para evitar llamadas repetidas a findViewById.
     */
    private data class ViewHolder(
        val tvDate: TextView,
        val tvValue: TextView
    )
}
