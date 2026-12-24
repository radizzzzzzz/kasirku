import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { THEME } from '../constants/theme';
import { ENV } from '../config/env';

const APP_ICON = require('../../assets/icon.jpg');

export default function AboutScreen({ storeInfo }) {
  const expoConfig = Constants.expoConfig || {};
  const appName = expoConfig.name || 'KasirKu';
  const appVersion = expoConfig.version || '1.0.0';
  const applicationId =
    Platform.OS === 'ios'
      ? expoConfig.ios?.bundleIdentifier || 'com.kasirku.app'
      : expoConfig.android?.package || 'com.kasirku.app';
  const buildNumber =
    Platform.OS === 'ios'
      ? expoConfig.ios?.buildNumber || '1'
      : String(expoConfig.android?.versionCode || 1);

  const deviceModel =
    Device.modelName ||
    Device.deviceName ||
    (Platform.OS === 'web' ? 'Web Browser' : 'Perangkat Mobile');
  const deviceBrand =
    Device.brand || Device.manufacturer || Platform.OS.toUpperCase();
  const deviceOS = `${Device.osName || Platform.OS} ${Device.osVersion || ''}`.trim();
  const deviceType =
    Platform.OS === 'web'
      ? 'Browser / Desktop'
      : Device.isDevice
      ? 'Perangkat Fisik'
      : 'Emulator / Simulator';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero Identitas Aplikasi */}
      <View style={styles.heroCard}>
        <Image source={APP_ICON} style={styles.appLogo} resizeMode="cover" />
        <Text style={styles.appName}>{appName} POS</Text>
        <Text style={styles.appTagline}>
          Point of Sales, Shift & Presensi Karyawan
        </Text>
        <View style={styles.versionPill}>
          <Ionicons name="shield-checkmark" size={14} color={THEME.colors.primary} />
          <Text style={styles.versionPillText}>
            Versi {appVersion} • Build {buildNumber}
          </Text>
        </View>
      </View>

      {/* Kartu Identitas Aplikasi & Metadata Release */}
      <View style={styles.infoCard}>
        <View style={styles.cardHeader}>
          <View style={styles.iconBox}>
            <Ionicons name="apps" size={20} color={THEME.colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Identitas Aplikasi</Text>
            <Text style={styles.cardSubtitle}>
              Metadata release dan konfigurasi aplikasi KasirKu
            </Text>
          </View>
        </View>

        <View style={styles.detailBox}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Nama Aplikasi</Text>
            <Text style={styles.detailValue}>{appName}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Application ID</Text>
            <Text style={styles.detailValue}>{applicationId}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>App Version</Text>
            <Text style={styles.detailValue}>{appVersion}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Build Number</Text>
            <Text style={styles.detailValue}>{buildNumber}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Environment</Text>
            <Text style={styles.detailValue}>
              {ENV.isProd ? 'Production' : 'Development'}
            </Text>
          </View>
          <View style={[styles.detailRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <Text style={styles.detailLabel}>Outlet Aktif</Text>
            <Text style={styles.detailValue} numberOfLines={1}>
              {storeInfo?.name || 'KasirKu Outlet'}
            </Text>
          </View>
        </View>
      </View>

      {/* Kartu Informasi Perangkat (Device Access - expo-device) */}
      <View style={styles.infoCard}>
        <View style={styles.cardHeader}>
          <View style={styles.iconBox}>
            <Ionicons name="phone-portrait-outline" size={20} color={THEME.colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Informasi Perangkat (Device Access)</Text>
            <Text style={styles.cardSubtitle}>
              Perangkat yang sedang digunakan untuk membuka KasirKu
            </Text>
          </View>
        </View>

        <View style={styles.detailBox}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Perangkat / Model</Text>
            <Text style={styles.detailValue}>{deviceModel}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Merek / Manufaktur</Text>
            <Text style={styles.detailValue}>{deviceBrand}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Sistem Operasi</Text>
            <Text style={styles.detailValue}>{deviceOS}</Text>
          </View>
          <View style={[styles.detailRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <Text style={styles.detailLabel}>Tipe Akses</Text>
            <Text style={styles.detailValue}>{deviceType}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.sm,
  },
  appLogo: {
    width: 78,
    height: 78,
    borderRadius: 18,
    marginBottom: 12,
  },
  appName: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.colors.text,
  },
  appTagline: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  versionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: THEME.colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },
  versionPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.primaryDark,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: THEME.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: THEME.colors.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    marginTop: 2,
  },
  detailBox: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: THEME.colors.border,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 12,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.colors.textMuted,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '800',
    color: THEME.colors.text,
    textAlign: 'right',
    flexShrink: 1,
  },
});
