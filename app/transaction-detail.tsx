import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../src/constants/theme';
import { StorageService } from '../src/services/storage';

export default function TransactionDetailRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    total?: string;
    method?: string;
    cashier?: string;
    date?: string;
    time?: string;
  }>();

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="receipt" size={32} color={THEME.colors.primary} />
        </View>
        <Text style={styles.title}>{params.id || 'Detail Transaksi'}</Text>
        <Text style={styles.amount}>
          {StorageService.formatIDR(Number(params.total || 0))}
        </Text>

        <View style={styles.infoBox}>
          <View style={styles.row}>
            <Text style={styles.label}>Metode Bayar</Text>
            <Text style={styles.value}>{params.method || 'TUNAI'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Kasir</Text>
            <Text style={styles.value}>{params.cashier || 'Kasir'}</Text>
          </View>
          <View style={[styles.row, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <Text style={styles.label}>Waktu</Text>
            <Text style={styles.value}>
              {params.date || '-'} • {params.time || '-'}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
            <Text style={styles.backBtnText}>Kembali</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeBtn}
            onPress={() => router.replace('/')}
            activeOpacity={0.8}
          >
            <Ionicons name="home-outline" size={18} color={THEME.colors.primary} />
            <Text style={styles.homeBtnText}>Ke Beranda</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.md,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: THEME.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.colors.text,
  },
  amount: {
    fontSize: 24,
    fontWeight: '900',
    color: THEME.colors.primary,
    marginTop: 6,
    marginBottom: 18,
  },
  infoBox: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    gap: 10,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  label: {
    fontSize: 13,
    color: THEME.colors.textMuted,
    fontWeight: '600',
  },
  value: {
    fontSize: 13,
    color: THEME.colors.text,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  backBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: THEME.colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  homeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: THEME.colors.primaryLight,
    paddingVertical: 12,
    borderRadius: 12,
  },
  homeBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: THEME.colors.primaryDark,
  },
});
