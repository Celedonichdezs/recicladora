import React from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 30, fontSize: 10, fontFamily: 'Helvetica' },
  header: { marginBottom: 20, textAlign: 'center' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#334155' },
  section: { marginBottom: 10, padding: 10, borderBottom: 1, borderColor: '#e2e8f0' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  bold: { fontWeight: 'bold' },
  footer: { 
    position: 'absolute', 
    bottom: 30, 
    left: 30, 
    right: 30, 
    textAlign: 'center', 
    borderTop: 1, 
    borderColor: '#e2e8f0',
    paddingTop: 10
  },
  footerLine: { 
    fontSize: 8, 
    color: '#64748b', 
    marginBottom: 3 
  },
  footerBold: { 
    fontSize: 9, 
    fontWeight: 'bold', 
    color: '#10b981', 
    marginBottom: 3 
  }
});

export const TransactionPDF = ({ cart, totals, folio, client }: any) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.title}>E-WASTE RECYCLING ACME</Text>
        <Text>Ticket de Transacción: {folio}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.bold}>DATOS DEL CLIENTE:</Text>
        <Text>Nombre: {client.nombre}</Text>
        <Text>RFC: {client.rfc}</Text>
        <Text>Contacto: {client.contacto}</Text>
        <Text>WhatsApp: {client.whatsapp}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.bold}>MATERIALES RECIBIDOS:</Text>
        {cart.map((item: any, index: number) => (
          <View key={index} style={styles.row}>
            <Text>{item.nombre} ({item.peso.toFixed(2)} kg × ${item.precioUnitario.toFixed(2)})</Text>
            <Text>${item.subtotal.toFixed(2)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={styles.bold}>PESO TOTAL:</Text>
          <Text>{totals.peso.toFixed(2)} KG</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.bold}>TOTAL A PAGAR:</Text>
          <Text style={{ fontSize: 14, color: '#4f46e5', fontWeight: 'bold' }}>
            ${totals.dinero.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </Text>
        </View>
      </View>

      {/* FOOTER CORREGIDO */}
      <View style={styles.footer}>
        <Text style={{ fontSize: 9, color: '#334155', marginBottom: 4 }}>
          Copyright 2026. Tecnología Inteligente para tu Negocio
        </Text>
        <Text style={{ fontSize: 9, color: '#334155', fontWeight: 'bold' }}>
          Contacto WhatsApp: 7225468979
        </Text>
      </View>
    </Page>
  </Document>
);